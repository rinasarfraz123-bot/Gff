import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  AuthenticatedRequest,
  createSessionForAdmin,
  extractBearerToken,
  getAdminCount,
  getAdminFromToken,
  hashPassword,
  hasEnvAdminCredentials,
  requireAuth,
  requireSuperAdmin,
  revokeSessionToken,
  verifyEnvAdminLogin,
  verifyPassword,
} from './src/server/auth.ts';
import {
  db,
  getAllServices,
  getSiteContentMap,
  getTestimonials,
  mapEnquiryRow,
  mapPropertyRow,
  UPLOADS_DIR,
} from './src/server/db.ts';
import { AreaUnit, SiteContent } from './src/types.ts';
import { convertToSqft } from './src/utils/format.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Simple in-memory rate limiting for public lead submissions
const rateLimitBucket = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string, maxRequests = 15, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateLimitBucket.get(ip);
  if (!entry || entry.resetAt < now) {
    rateLimitBucket.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

function detectImageExtension(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return 'png';
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function saveValidatedBase64Images(
  files: Array<{ dataUrl?: string }>
): { urls: string[]; error?: string } {
  if (!Array.isArray(files) || files.length === 0) {
    return { urls: [], error: 'No image files provided.' };
  }
  if (files.length > 8) {
    return { urls: [], error: 'Maximum 8 images per upload batch.' };
  }

  const urls: string[] = [];
  for (const item of files) {
    const raw = String(item?.dataUrl || '');
    const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/i.exec(raw);
    if (!match) {
      return { urls: [], error: 'Only JPEG, PNG, and WebP images are accepted.' };
    }
    const buf = Buffer.from(match[2], 'base64');
    if (buf.length > 5 * 1024 * 1024) {
      return { urls: [], error: 'Each image must be under 5 MB.' };
    }
    const ext = detectImageExtension(buf);
    if (!ext) {
      return { urls: [], error: 'Uploaded file failed image signature verification.' };
    }
    const filename = `${crypto.randomUUID()}.${ext}`;
    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      return { urls: [], error: 'Invalid upload destination.' };
    }
    fs.writeFileSync(resolved, buf);
    urls.push(`/uploads/${filename}`);
  }
  return { urls };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '20mb' }));

  // Serve uploaded property photographs securely
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      fallthrough: true,
      maxAge: '7d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // ==================== SEO ROUTES ====================
  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      (process.env.APP_URL || '').replace(/\/$/, '') ||
      `${req.protocol}://${req.get('host')}`;
    res.type('text/plain');
    res.send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl =
      (process.env.APP_URL || '').replace(/\/$/, '') ||
      `${req.protocol}://${req.get('host')}`;
    const staticPaths = [
      '/',
      '/properties',
      '/buy',
      '/rent',
      '/sell',
      '/about',
      '/services',
      '/contact',
      '/privacy-policy',
      '/terms',
    ];
    const publishedRows = db
      .prepare('SELECT id, updated_at FROM properties WHERE is_published = 1 ORDER BY id DESC')
      .all() as Array<{ id: number; updated_at: string }>;

    const urlsXml = [
      ...staticPaths.map(
        (p) =>
          `  <url>\n    <loc>${baseUrl}${p}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${p === '/' ? '1.0' : '0.8'}</priority>\n  </url>`
      ),
      ...publishedRows.map(
        (r) =>
          `  <url>\n    <loc>${baseUrl}/properties/${r.id}</loc>\n    <lastmod>${r.updated_at.slice(0, 10)}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`
      ),
    ].join('\n');

    res.type('application/xml');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>`
    );
  });

  // ==================== PUBLIC API ====================
  app.get('/api/bootstrap', (_req, res) => {
    const siteContent = getSiteContentMap();
    const services = getAllServices();
    const testimonials = getTestimonials(true);
    const featuredRows = db
      .prepare(
        'SELECT * FROM properties WHERE is_published = 1 AND is_featured = 1 ORDER BY created_at DESC LIMIT 6'
      )
      .all() as Array<Record<string, unknown>>;
    const latestRows = db
      .prepare('SELECT * FROM properties WHERE is_published = 1 ORDER BY created_at DESC LIMIT 6')
      .all() as Array<Record<string, unknown>>;
    const residentialRows = db
      .prepare(
        "SELECT * FROM properties WHERE is_published = 1 AND category_group = 'Residential' ORDER BY created_at DESC LIMIT 4"
      )
      .all() as Array<Record<string, unknown>>;
    const commercialRows = db
      .prepare(
        "SELECT * FROM properties WHERE is_published = 1 AND category_group = 'Commercial' ORDER BY created_at DESC LIMIT 4"
      )
      .all() as Array<Record<string, unknown>>;

    res.json({
      siteContent,
      services,
      testimonials,
      featuredProperties: featuredRows.map(mapPropertyRow),
      latestProperties: latestRows.map(mapPropertyRow),
      residentialProperties: residentialRows.map(mapPropertyRow),
      commercialProperties: commercialRows.map(mapPropertyRow),
    });
  });

  app.get('/api/properties', (req, res) => {
    const conditions: string[] = ['is_published = 1'];
    const params: Array<string | number> = [];

    const purpose = String(req.query.purpose || '').trim();
    if (purpose === 'For Sale' || purpose === 'For Rent') {
      conditions.push('purpose = ?');
      params.push(purpose);
    }

    const categoryGroup = String(req.query.categoryGroup || '').trim();
    if (categoryGroup === 'Residential' || categoryGroup === 'Commercial') {
      conditions.push('category_group = ?');
      params.push(categoryGroup);
    }

    const propertyType = String(req.query.propertyType || '').trim();
    if (propertyType) {
      conditions.push('property_type = ?');
      params.push(propertyType);
    }

    const location = String(req.query.location || '').trim();
    if (location) {
      conditions.push('LOWER(location) LIKE ?');
      params.push(`%${location.toLowerCase()}%`);
    }

    const minPrice = Number(req.query.minPrice);
    if (Number.isFinite(minPrice) && minPrice > 0) {
      conditions.push('price >= ?');
      params.push(minPrice);
    }

    const maxPrice = Number(req.query.maxPrice);
    if (Number.isFinite(maxPrice) && maxPrice > 0) {
      conditions.push('price <= ?');
      params.push(maxPrice);
    }

    const bedrooms = Number(req.query.bedrooms);
    if (Number.isFinite(bedrooms) && bedrooms > 0) {
      conditions.push('bedrooms >= ?');
      params.push(bedrooms);
    }

    const bathrooms = Number(req.query.bathrooms);
    if (Number.isFinite(bathrooms) && bathrooms > 0) {
      conditions.push('bathrooms >= ?');
      params.push(bathrooms);
    }

    const minAreaSqft = Number(req.query.minAreaSqft);
    if (Number.isFinite(minAreaSqft) && minAreaSqft > 0) {
      conditions.push('area_sqft >= ?');
      params.push(minAreaSqft);
    }

    const maxAreaSqft = Number(req.query.maxAreaSqft);
    if (Number.isFinite(maxAreaSqft) && maxAreaSqft > 0) {
      conditions.push('area_sqft <= ?');
      params.push(maxAreaSqft);
    }

    const furnishedStatus = String(req.query.furnishedStatus || '').trim();
    if (furnishedStatus) {
      conditions.push('furnished_status = ?');
      params.push(furnishedStatus);
    }

    const search = String(req.query.search || '').trim();
    if (search) {
      conditions.push(
        '(LOWER(title) LIKE ? OR LOWER(location) LIKE ? OR LOWER(ref_code) LIKE ? OR LOWER(description) LIKE ?)'
      );
      const q = `%${search.toLowerCase()}%`;
      params.push(q, q, q, q);
    }

    const sort = String(req.query.sort || 'latest');
    let orderBy = 'is_featured DESC, created_at DESC, id DESC';
    if (sort === 'price_asc') orderBy = 'price ASC, id DESC';
    else if (sort === 'price_desc') orderBy = 'price DESC, id DESC';
    else if (sort === 'area_desc') orderBy = 'area_sqft DESC, id DESC';

    const sql = `SELECT * FROM properties WHERE ${conditions.join(' AND ')} ORDER BY ${orderBy}`;
    const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
    res.json({ properties: rows.map(mapPropertyRow) });
  });

  app.get('/api/properties/:id', (req, res) => {
    const idParam = Number(req.params.id);
    if (!Number.isInteger(idParam) || idParam <= 0) {
      res.status(400).json({ error: 'Invalid property ID.' });
      return;
    }
    const row = db
      .prepare('SELECT * FROM properties WHERE id = ? AND is_published = 1')
      .get(idParam) as Record<string, unknown> | undefined;

    if (!row) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }

    const property = mapPropertyRow(row);
    const similarRows = db
      .prepare(
        `SELECT * FROM properties
         WHERE is_published = 1 AND id != ? AND (category_group = ? OR purpose = ?)
         ORDER BY is_featured DESC, created_at DESC LIMIT 3`
      )
      .all(property.id, property.categoryGroup, property.purpose) as Array<Record<string, unknown>>;

    res.json({
      property,
      similarProperties: similarRows.map(mapPropertyRow),
    });
  });

  app.post('/api/uploads/public', (req, res) => {
    if (!checkRateLimit(`upload:${req.ip}`, 10, 60_000)) {
      res.status(429).json({ error: 'Too many upload requests. Please wait a moment.' });
      return;
    }
    const result = saveValidatedBase64Images(req.body?.files);
    if (result.error) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({ urls: result.urls });
  });

  app.post('/api/enquiries', (req, res) => {
    if (!checkRateLimit(`enquiry:${req.ip}`, 15, 60_000)) {
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      return;
    }
    // Honeypot check
    if (req.body?.website) {
      res.status(200).json({ success: true, message: 'Enquiry received.' });
      return;
    }

    const customerName = String(req.body?.customerName || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const email = String(req.body?.email || '').trim();
    const message = String(req.body?.message || '').trim();
    const propertyId = req.body?.propertyId ? Number(req.body.propertyId) : null;
    const enquiryType = req.body?.enquiryType === 'property' ? 'property' : 'general';

    if (customerName.length < 2 || customerName.length > 120) {
      res.status(400).json({ error: 'Please enter a valid full name.' });
      return;
    }
    if (phone.length < 7 || phone.length > 30) {
      res.status(400).json({ error: 'Please enter a valid phone or WhatsApp number.' });
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 5 || message.length > 2500) {
      res.status(400).json({ error: 'Please enter a brief message (5 to 2500 characters).' });
      return;
    }

    let propertyRef = String(req.body?.propertyRef || '').trim();
    let propertyTitle = String(req.body?.propertyTitle || '').trim();
    let verifiedPropertyId: number | null = null;

    if (propertyId && Number.isInteger(propertyId)) {
      const propRow = db
        .prepare('SELECT id, ref_code, title FROM properties WHERE id = ?')
        .get(propertyId) as { id: number; ref_code: string; title: string } | undefined;
      if (propRow) {
        verifiedPropertyId = propRow.id;
        propertyRef = propRow.ref_code;
        propertyTitle = propRow.title;
      }
    }

    const now = new Date().toISOString();
    const insertRes = db
      .prepare(
        `INSERT INTO enquiries (
          enquiry_type, customer_name, phone, email, property_id, property_ref,
          property_title, message, submission_details, status, internal_notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, '{}', 'New', '', ?)`
      )
      .run(
        enquiryType,
        customerName,
        phone,
        email,
        verifiedPropertyId,
        propertyRef,
        propertyTitle,
        message,
        now
      );

    res.status(201).json({
      success: true,
      enquiryId: Number(insertRes.lastInsertRowid),
      message: 'Thank you. Your enquiry has been received by MOHSIN ESTATE.',
    });
  });

  app.post('/api/sell-property', (req, res) => {
    if (!checkRateLimit(`sell:${req.ip}`, 10, 60_000)) {
      res.status(429).json({ error: 'Too many submissions. Please wait a moment.' });
      return;
    }
    if (req.body?.website) {
      res.status(200).json({ success: true });
      return;
    }

    const ownerName = String(req.body?.ownerName || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const email = String(req.body?.email || '').trim();
    const propertyTitle = String(req.body?.propertyTitle || '').trim();
    const propertyType = String(req.body?.propertyType || '').trim();
    const purpose = String(req.body?.purpose || '').trim();
    const location = String(req.body?.location || '').trim();
    const askingPrice = String(req.body?.askingPrice || '').trim();
    const propertySize = String(req.body?.propertySize || '').trim();
    const bedrooms = String(req.body?.bedrooms || '').trim();
    const bathrooms = String(req.body?.bathrooms || '').trim();
    const description = String(req.body?.description || '').trim();
    const additionalInfo = String(req.body?.additionalInfo || '').trim();
    const images = Array.isArray(req.body?.images)
      ? req.body.images.filter((u: unknown) => typeof u === 'string' && u.startsWith('/uploads/')).slice(0, 8)
      : [];

    if (ownerName.length < 2) {
      res.status(400).json({ error: 'Owner name is required.' });
      return;
    }
    if (phone.length < 7) {
      res.status(400).json({ error: 'Valid phone or WhatsApp number is required.' });
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!propertyTitle || !propertyType || !purpose || !location || !askingPrice || !propertySize) {
      res.status(400).json({ error: 'Please complete all required property fields.' });
      return;
    }

    const summaryMessage = `Property Submission: ${propertyTitle} (${propertyType} · ${purpose}) in ${location}. Asking Price: ${askingPrice}. Size: ${propertySize}. ${description}`;
    const details = {
      propertyType,
      purpose,
      location,
      askingPrice,
      propertySize,
      bedrooms,
      bathrooms,
      description,
      additionalInfo,
      images,
    };

    const now = new Date().toISOString();
    const insertRes = db
      .prepare(
        `INSERT INTO enquiries (
          enquiry_type, customer_name, phone, email, property_id, property_ref,
          property_title, message, submission_details, status, internal_notes, created_at
        ) VALUES ('sell_submission', ?, ?, ?, NULL, 'OWNER-SUBMISSION', ?, ?, ?, 'New', '', ?)`
      )
      .run(
        ownerName,
        phone,
        email,
        propertyTitle,
        summaryMessage,
        JSON.stringify(details),
        now
      );

    res.status(201).json({
      success: true,
      submissionId: Number(insertRes.lastInsertRowid),
      message:
        'Your property details have been securely submitted to MOHSIN ESTATE. Our team will review and reach out shortly.',
    });
  });

  // ==================== ADMIN AUTH API ====================
  app.get('/api/admin/auth/status', (req, res) => {
    const token = extractBearerToken(req);
    const user = token ? getAdminFromToken(token) : null;
    const adminCount = getAdminCount();
    const envConfigured = hasEnvAdminCredentials();
    res.json({
      authenticated: Boolean(user),
      user,
      needsSetup: adminCount === 0 && !envConfigured,
      envConfigured,
    });
  });

  app.post('/api/admin/auth/setup', (req, res) => {
    if (hasEnvAdminCredentials() || getAdminCount() > 0) {
      res.status(403).json({ error: 'Administrator account is already configured.' });
      return;
    }
    const email = String(req.body?.email || '').trim().toLowerCase();
    const name = String(req.body?.name || '').trim() || 'Principal Administrator';
    const password = String(req.body?.password || '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid administrator email.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Administrator password must be at least 8 characters.' });
      return;
    }

    const now = new Date().toISOString();
    const insertRes = db
      .prepare(
        'INSERT INTO administrators (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
      )
      .run(email, name, hashPassword(password), 'super_admin', now);

    const adminId = Number(insertRes.lastInsertRowid);
    const token = createSessionForAdmin(adminId);

    res.status(201).json({
      token,
      user: {
        id: adminId,
        email,
        name,
        role: 'super_admin',
      },
    });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    if (!checkRateLimit(`login:${req.ip}`, 20, 60_000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a minute.' });
      return;
    }
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    // Check environment-configured credentials first
    const envAdmin = verifyEnvAdminLogin(email, password);
    if (envAdmin) {
      const token = createSessionForAdmin(envAdmin.id);
      res.json({ token, user: envAdmin });
      return;
    }

    const row = db
      .prepare('SELECT id, email, name, password_hash, role FROM administrators WHERE email = ?')
      .get(email) as
      | { id: number; email: string; name: string; password_hash: string; role: 'super_admin' | 'editor' }
      | undefined;

    if (!row || !verifyPassword(password, row.password_hash)) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const token = createSessionForAdmin(row.id);
    res.json({
      token,
      user: {
        id: row.id,
        email: row.email,
        name: row.name,
        role: row.role,
      },
    });
  });

  app.post('/api/admin/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) revokeSessionToken(token);
    res.json({ success: true });
  });

  // ==================== PROTECTED ADMIN API ====================
  app.get('/api/admin/overview', requireAuth, (_req, res) => {
    const props = db
      .prepare('SELECT * FROM properties ORDER BY created_at DESC, id DESC')
      .all() as Array<Record<string, unknown>>;
    const enqs = db
      .prepare('SELECT * FROM enquiries ORDER BY created_at DESC, id DESC')
      .all() as Array<Record<string, unknown>>;

    const mappedProps = props.map(mapPropertyRow);
    const mappedEnqs = enqs.map(mapEnquiryRow);

    res.json({
      metrics: {
        totalProperties: mappedProps.length,
        forSaleCount: mappedProps.filter((p) => p.purpose === 'For Sale').length,
        forRentCount: mappedProps.filter((p) => p.purpose === 'For Rent').length,
        featuredCount: mappedProps.filter((p) => p.isFeatured).length,
        publishedCount: mappedProps.filter((p) => p.isPublished).length,
        totalEnquiries: mappedEnqs.length,
        newEnquiries: mappedEnqs.filter((e) => e.status === 'New').length,
      },
      recentListings: mappedProps.slice(0, 6),
      recentEnquiries: mappedEnqs.slice(0, 6),
    });
  });

  app.post('/api/admin/upload', requireAuth, (req, res) => {
    const result = saveValidatedBase64Images(req.body?.files);
    if (result.error) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({ urls: result.urls });
  });

  app.get('/api/admin/properties', requireAuth, (_req, res) => {
    const rows = db
      .prepare('SELECT * FROM properties ORDER BY updated_at DESC, id DESC')
      .all() as Array<Record<string, unknown>>;
    res.json({ properties: rows.map(mapPropertyRow) });
  });

  app.post('/api/admin/properties', requireAuth, (req, res) => {
    const b = req.body || {};
    const title = String(b.title || '').trim();
    const description = String(b.description || '').trim();
    const price = Number(b.price);
    const location = String(b.location || '').trim();
    const propertyType = String(b.propertyType || '').trim();
    const categoryGroup =
      b.categoryGroup === 'Commercial' ||
      ['Shop', 'Office', 'Commercial Building', 'Warehouse', 'Commercial Plot'].includes(propertyType)
        ? 'Commercial'
        : 'Residential';
    const purpose = b.purpose === 'For Rent' ? 'For Rent' : 'For Sale';
    const bedrooms = Math.max(0, Number(b.bedrooms) || 0);
    const bathrooms = Math.max(0, Number(b.bathrooms) || 0);
    const areaValue = Number(b.areaValue) || 0;
    const areaUnit = (String(b.areaUnit || 'Sq. Yards') as AreaUnit) || 'Sq. Yards';
    const areaSqft = convertToSqft(areaValue, areaUnit);

    if (!title || !description || !Number.isFinite(price) || price <= 0 || !location || !propertyType || areaValue <= 0) {
      res.status(400).json({ error: 'Please complete all required property fields with valid values.' });
      return;
    }

    const refCode =
      String(b.refCode || '').trim() ||
      `ME-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();

    const amenities = Array.isArray(b.amenities)
      ? b.amenities.map((a: unknown) => String(a).trim()).filter(Boolean)
      : String(b.amenities || '')
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean);

    const images = Array.isArray(b.images)
      ? b.images.map((u: unknown) => String(u).trim()).filter(Boolean)
      : [];

    try {
      const insertRes = db
        .prepare(
          `INSERT INTO properties (
            ref_code, title, description, price, location, property_type, category_group,
            purpose, bedrooms, bathrooms, area_value, area_unit, area_sqft, plot_size,
            floor_info, parking_info, furnished_status, amenities, images, is_featured,
            is_published, is_demo, availability_status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          refCode,
          title,
          description,
          Math.round(price),
          location,
          propertyType,
          categoryGroup,
          purpose,
          bedrooms,
          bathrooms,
          areaValue,
          areaUnit,
          areaSqft,
          String(b.plotSize || '').trim(),
          String(b.floorInfo || '').trim(),
          String(b.parkingInfo || '').trim(),
          String(b.furnishedStatus || 'Not Applicable'),
          JSON.stringify(amenities),
          JSON.stringify(images),
          b.isFeatured ? 1 : 0,
          b.isPublished === false ? 0 : 1,
          b.isDemo ? 1 : 0,
          String(b.availabilityStatus || 'Available'),
          now,
          now
        );

      const created = db
        .prepare('SELECT * FROM properties WHERE id = ?')
        .get(Number(insertRes.lastInsertRowid)) as Record<string, unknown>;
      res.status(201).json({ property: mapPropertyRow(created) });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to save property.';
      res.status(400).json({ error: msg.includes('UNIQUE') ? 'Reference ID already exists.' : msg });
    }
  });

  app.put('/api/admin/properties/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid property ID.' });
      return;
    }
    const existing = db.prepare('SELECT * FROM properties WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }

    const b = req.body || {};
    const title = String(b.title ?? existing.title).trim();
    const description = String(b.description ?? existing.description).trim();
    const price = Number(b.price ?? existing.price);
    const location = String(b.location ?? existing.location).trim();
    const propertyType = String(b.propertyType ?? existing.property_type).trim();
    const categoryGroup =
      b.categoryGroup === 'Commercial' ||
      ['Shop', 'Office', 'Commercial Building', 'Warehouse', 'Commercial Plot'].includes(propertyType)
        ? 'Commercial'
        : 'Residential';
    const purpose = b.purpose === 'For Rent' ? 'For Rent' : 'For Sale';
    const bedrooms = Math.max(0, Number(b.bedrooms ?? existing.bedrooms) || 0);
    const bathrooms = Math.max(0, Number(b.bathrooms ?? existing.bathrooms) || 0);
    const areaValue = Number(b.areaValue ?? existing.area_value) || 0;
    const areaUnit = String(b.areaUnit ?? existing.area_unit) as AreaUnit;
    const areaSqft = convertToSqft(areaValue, areaUnit);

    const amenities = Array.isArray(b.amenities)
      ? b.amenities.map((a: unknown) => String(a).trim()).filter(Boolean)
      : JSON.parse(String(existing.amenities || '[]'));

    const images = Array.isArray(b.images)
      ? b.images.map((u: unknown) => String(u).trim()).filter(Boolean)
      : JSON.parse(String(existing.images || '[]'));

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE properties SET
        ref_code = ?, title = ?, description = ?, price = ?, location = ?,
        property_type = ?, category_group = ?, purpose = ?, bedrooms = ?, bathrooms = ?,
        area_value = ?, area_unit = ?, area_sqft = ?, plot_size = ?, floor_info = ?,
        parking_info = ?, furnished_status = ?, amenities = ?, images = ?,
        is_featured = ?, is_published = ?, is_demo = ?, availability_status = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      String(b.refCode ?? existing.ref_code).trim(),
      title,
      description,
      Math.round(price),
      location,
      propertyType,
      categoryGroup,
      purpose,
      bedrooms,
      bathrooms,
      areaValue,
      areaUnit,
      areaSqft,
      String(b.plotSize ?? existing.plot_size).trim(),
      String(b.floorInfo ?? existing.floor_info).trim(),
      String(b.parkingInfo ?? existing.parking_info).trim(),
      String(b.furnishedStatus ?? existing.furnished_status),
      JSON.stringify(amenities),
      JSON.stringify(images),
      b.isFeatured !== undefined ? (b.isFeatured ? 1 : 0) : Number(existing.is_featured),
      b.isPublished !== undefined ? (b.isPublished ? 1 : 0) : Number(existing.is_published),
      b.isDemo !== undefined ? (b.isDemo ? 1 : 0) : Number(existing.is_demo),
      String(b.availabilityStatus ?? existing.availability_status),
      now,
      id
    );

    const updated = db.prepare('SELECT * FROM properties WHERE id = ?').get(id) as Record<
      string,
      unknown
    >;
    res.json({ property: mapPropertyRow(updated) });
  });

  app.delete('/api/admin/properties/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid property ID.' });
      return;
    }
    db.prepare('DELETE FROM properties WHERE id = ?').run(id);
    res.json({ success: true });
  });

  app.get('/api/admin/enquiries', requireAuth, (_req, res) => {
    const rows = db
      .prepare('SELECT * FROM enquiries ORDER BY created_at DESC, id DESC')
      .all() as Array<Record<string, unknown>>;
    res.json({ enquiries: rows.map(mapEnquiryRow) });
  });

  app.patch('/api/admin/enquiries/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    const status = ['New', 'Contacted', 'Closed'].includes(String(req.body?.status))
      ? String(req.body.status)
      : String(existing.status);
    const internalNotes =
      req.body?.internalNotes !== undefined
        ? String(req.body.internalNotes)
        : String(existing.internal_notes || '');

    db.prepare('UPDATE enquiries SET status = ?, internal_notes = ? WHERE id = ?').run(
      status,
      internalNotes,
      id
    );
    const updated = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id) as Record<
      string,
      unknown
    >;
    res.json({ enquiry: mapEnquiryRow(updated) });
  });

  app.delete('/api/admin/enquiries/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    db.prepare('DELETE FROM enquiries WHERE id = ?').run(id);
    res.json({ success: true });
  });

  app.get('/api/admin/content', requireAuth, (_req, res) => {
    res.json({
      siteContent: getSiteContentMap(),
      services: getAllServices(),
      testimonials: getTestimonials(false),
    });
  });

  app.put('/api/admin/content', requireAuth, (req, res) => {
    const updates = (req.body || {}) as Partial<SiteContent>;
    const allowedKeys: Array<keyof SiteContent> = [
      'heroHeadline',
      'heroSubtext',
      'aboutHeadline',
      'aboutIntro',
      'aboutMission',
      'aboutVision',
      'aboutValues',
      'businessAddress',
      'businessPhone',
      'whatsappNumber',
      'closingTime',
      'socialFacebook',
      'socialInstagram',
      'socialLinkedin',
    ];
    const now = new Date().toISOString();
    const upsert = db.prepare(
      'INSERT INTO site_content (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
    );
    for (const k of allowedKeys) {
      if (updates[k] !== undefined) {
        upsert.run(k, String(updates[k]).trim(), now);
      }
    }
    res.json({ siteContent: getSiteContentMap() });
  });

  app.post('/api/admin/services', requireAuth, (req, res) => {
    const title = String(req.body?.title || '').trim();
    const description = String(req.body?.description || '').trim();
    const iconName = String(req.body?.iconName || 'Compass').trim();
    const sortOrder = Number(req.body?.sortOrder) || 99;
    if (!title || !description) {
      res.status(400).json({ error: 'Service title and description are required.' });
      return;
    }
    db.prepare(
      'INSERT INTO services (title, description, icon_name, sort_order) VALUES (?, ?, ?, ?)'
    ).run(title, description, iconName, sortOrder);
    res.status(201).json({ services: getAllServices() });
  });

  app.put('/api/admin/services/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    const title = String(req.body?.title || '').trim();
    const description = String(req.body?.description || '').trim();
    const iconName = String(req.body?.iconName || 'Compass').trim();
    if (!title || !description) {
      res.status(400).json({ error: 'Service title and description are required.' });
      return;
    }
    db.prepare('UPDATE services SET title = ?, description = ?, icon_name = ? WHERE id = ?').run(
      title,
      description,
      iconName,
      id
    );
    res.json({ services: getAllServices() });
  });

  app.delete('/api/admin/services/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    db.prepare('DELETE FROM services WHERE id = ?').run(id);
    res.json({ services: getAllServices() });
  });

  app.post('/api/admin/testimonials', requireAuth, (req, res) => {
    const quote = String(req.body?.quote || '').trim();
    const authorLabel = String(req.body?.authorLabel || '').trim();
    const contextLabel = String(req.body?.contextLabel || '').trim();
    const isPlaceholder = req.body?.isPlaceholder ? 1 : 0;
    const isPublished = req.body?.isPublished === false ? 0 : 1;
    if (!quote || !authorLabel) {
      res.status(400).json({ error: 'Testimonial quote and author label are required.' });
      return;
    }
    db.prepare(
      'INSERT INTO testimonials (quote, author_label, context_label, is_placeholder, is_published, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(quote, authorLabel, contextLabel, isPlaceholder, isPublished, new Date().toISOString());
    res.status(201).json({ testimonials: getTestimonials(false) });
  });

  app.put('/api/admin/testimonials/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Testimonial not found.' });
      return;
    }
    db.prepare(
      'UPDATE testimonials SET quote = ?, author_label = ?, context_label = ?, is_placeholder = ?, is_published = ? WHERE id = ?'
    ).run(
      String(req.body?.quote ?? existing.quote).trim(),
      String(req.body?.authorLabel ?? existing.author_label).trim(),
      String(req.body?.contextLabel ?? existing.context_label).trim(),
      req.body?.isPlaceholder !== undefined ? (req.body.isPlaceholder ? 1 : 0) : Number(existing.is_placeholder),
      req.body?.isPublished !== undefined ? (req.body.isPublished ? 1 : 0) : Number(existing.is_published),
      id
    );
    res.json({ testimonials: getTestimonials(false) });
  });

  app.delete('/api/admin/testimonials/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    db.prepare('DELETE FROM testimonials WHERE id = ?').run(id);
    res.json({ testimonials: getTestimonials(false) });
  });

  // Role-based Admin User Management (super_admin only)
  app.get('/api/admin/users', requireAuth, requireSuperAdmin, (_req, res) => {
    const rows = db
      .prepare('SELECT id, email, name, role, created_at FROM administrators ORDER BY id ASC')
      .all() as Array<Record<string, unknown>>;
    res.json({
      users: rows.map((r) => ({
        id: Number(r.id),
        email: String(r.email),
        name: String(r.name),
        role: String(r.role),
        createdAt: String(r.created_at),
      })),
    });
  });

  app.post('/api/admin/users', requireAuth, requireSuperAdmin, (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const name = String(req.body?.name || '').trim();
    const password = String(req.body?.password || '');
    const role = req.body?.role === 'super_admin' ? 'super_admin' : 'editor';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || password.length < 8) {
      res.status(400).json({ error: 'Valid email, name, and password (8+ chars) required.' });
      return;
    }

    try {
      db.prepare(
        'INSERT INTO administrators (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
      ).run(email, name, hashPassword(password), role, new Date().toISOString());
      const rows = db
        .prepare('SELECT id, email, name, role, created_at FROM administrators ORDER BY id ASC')
        .all() as Array<Record<string, unknown>>;
      res.status(201).json({
        users: rows.map((r) => ({
          id: Number(r.id),
          email: String(r.email),
          name: String(r.name),
          role: String(r.role),
          createdAt: String(r.created_at),
        })),
      });
    } catch {
      res.status(400).json({ error: 'An administrator with this email already exists.' });
    }
  });

  app.delete('/api/admin/users/:id', requireAuth, requireSuperAdmin, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (req.adminUser?.id === id) {
      res.status(400).json({ error: 'You cannot delete your own active administrator account.' });
      return;
    }
    db.prepare('DELETE FROM administrators WHERE id = ?').run(id);
    res.json({ success: true });
  });

  // ==================== VITE / STATIC SERVING ====================
  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MOHSIN ESTATE server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
