import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  AreaUnit,
  AvailabilityStatus,
  CategoryGroup,
  Enquiry,
  EnquiryStatus,
  EnquiryType,
  FurnishedStatus,
  ListingPurpose,
  Property,
  PropertyType,
  ServiceItem,
  SiteContent,
  TestimonialItem,
} from '../types.ts';
import { convertToSqft } from '../utils/format.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'mohsin_estate.db');
export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS administrators (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'super_admin',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (admin_id) REFERENCES administrators(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS properties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref_code TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price INTEGER NOT NULL,
    location TEXT NOT NULL,
    property_type TEXT NOT NULL,
    category_group TEXT NOT NULL,
    purpose TEXT NOT NULL,
    bedrooms INTEGER NOT NULL DEFAULT 0,
    bathrooms INTEGER NOT NULL DEFAULT 0,
    area_value REAL NOT NULL,
    area_unit TEXT NOT NULL DEFAULT 'Sq. Yards',
    area_sqft REAL NOT NULL,
    plot_size TEXT NOT NULL DEFAULT '',
    floor_info TEXT NOT NULL DEFAULT '',
    parking_info TEXT NOT NULL DEFAULT '',
    furnished_status TEXT NOT NULL DEFAULT 'Not Applicable',
    amenities TEXT NOT NULL DEFAULT '[]',
    images TEXT NOT NULL DEFAULT '[]',
    is_featured INTEGER NOT NULL DEFAULT 0,
    is_published INTEGER NOT NULL DEFAULT 1,
    is_demo INTEGER NOT NULL DEFAULT 1,
    availability_status TEXT NOT NULL DEFAULT 'Available',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    enquiry_type TEXT NOT NULL DEFAULT 'general',
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    property_id INTEGER,
    property_ref TEXT NOT NULL DEFAULT '',
    property_title TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    submission_details TEXT NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'New',
    internal_notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS site_content (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    icon_name TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quote TEXT NOT NULL,
    author_label TEXT NOT NULL,
    context_label TEXT NOT NULL,
    is_placeholder INTEGER NOT NULL DEFAULT 1,
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );
`);

function seedInitialData() {
  const now = new Date().toISOString();

  // Seed Site Content if empty
  const contentCount = db.prepare('SELECT COUNT(*) as count FROM site_content').get() as { count: number };
  if (contentCount.count === 0) {
    const initialContent: Record<keyof SiteContent, string> = {
      heroHeadline: 'A Legacy of Luxury. A Future of Possibilities.',
      heroSubtext:
        'Discover exceptional properties and explore remarkable real estate opportunities with MOHSIN ESTATE. Your trusted partner in finding the right property in Karachi.',
      aboutHeadline: 'Building Trust. Creating Opportunities.',
      aboutIntro:
        'MOHSIN ESTATE is a real estate agency based in Korangi, Karachi, dedicated to guiding residential homebuyers, property owners, landlords, tenants, and commercial investors through every stage of the Karachi property market with clarity and discretion.',
      aboutMission:
        'To provide attentive, transparent, and well-researched property consultation that empowers buyers, sellers, and investors across Karachi to make confident real estate decisions.',
      aboutVision:
        'To stand as a respected and enduring name in Karachi real estate, recognized for integrity, thoughtful client stewardship, and an elevated standard of residential and commercial representation.',
      aboutValues:
        'Client-first diligence, honest market communication, respect for every client timeline, and disciplined attention to residential and commercial property fundamentals.',
      businessAddress:
        'R4H6+8P7, KDA Employees Road, Allahwala Town - Sector 31B, Allah Wala Town Sector 31 C2, Korangi, Karachi, Pakistan.',
      businessPhone: '+92 336 2842584',
      whatsappNumber: '+923362842584',
      closingTime: 'Open until 9:30 PM',
      socialFacebook: '',
      socialInstagram: '',
      socialLinkedin: '',
    };

    const insertContent = db.prepare(
      'INSERT INTO site_content (key, value, updated_at) VALUES (?, ?, ?)'
    );
    for (const [k, v] of Object.entries(initialContent)) {
      insertContent.run(k, v, now);
    }
  }

  // Seed 8 Services if empty
  const servicesCount = db.prepare('SELECT COUNT(*) as count FROM services').get() as { count: number };
  if (servicesCount.count === 0) {
    const defaultServices = [
      {
        title: 'Property Buying Assistance',
        description:
          'Structured property shortlisting, neighbourhood comparisons, private viewing coordination, and guided negotiation for homebuyers across Karachi.',
        iconName: 'Home',
        sortOrder: 1,
      },
      {
        title: 'Property Selling Assistance',
        description:
          'Dedicated listing positioning, buyer qualification, viewing management, and structured sale support tailored to residential and commercial owners.',
        iconName: 'BadgeDollarSign',
        sortOrder: 2,
      },
      {
        title: 'Rental Property Assistance',
        description:
          'Matching qualified tenants and corporate lessees with residential homes, apartments, offices, and retail spaces for rent in Karachi.',
        iconName: 'KeyRound',
        sortOrder: 3,
      },
      {
        title: 'Commercial Property Consultation',
        description:
          'Focused advisory for shops, offices, commercial buildings, warehouses, and commercial plots positioned along Karachi business corridors.',
        iconName: 'Building2',
        sortOrder: 4,
      },
      {
        title: 'Residential Property Consultation',
        description:
          'Personalized guidance for families seeking houses, villas, apartments, flats, and residential plots aligned with lifestyle and budget.',
        iconName: 'Landmark',
        sortOrder: 5,
      },
      {
        title: 'Property Investment Guidance',
        description:
          'Local market insights on Karachi residential and commercial growth corridors to help investors evaluate medium- and long-term opportunities.',
        iconName: 'TrendingUp',
        sortOrder: 6,
      },
      {
        title: 'Property Listing and Marketing',
        description:
          'Curated presentation of your property with clear specifications, high-resolution imagery, and direct buyer outreach through MOHSIN ESTATE.',
        iconName: 'Megaphone',
        sortOrder: 7,
      },
      {
        title: 'Property Consultation',
        description:
          'One-on-one advisory sessions at our Korangi office or via WhatsApp to discuss buying, selling, leasing, and Karachi neighbourhood options.',
        iconName: 'Compass',
        sortOrder: 8,
      },
    ];

    const insertService = db.prepare(
      'INSERT INTO services (title, description, icon_name, sort_order) VALUES (?, ?, ?, ?)'
    );
    for (const s of defaultServices) {
      insertService.run(s.title, s.description, s.iconName, s.sortOrder);
    }
  }

  // Seed Placeholder Testimonials if empty (explicitly marked as placeholders)
  const testimonialsCount = db
    .prepare('SELECT COUNT(*) as count FROM testimonials')
    .get() as { count: number };
  if (testimonialsCount.count === 0) {
    const placeholders = [
      {
        quote:
          'Placeholder Testimonial Slot: Genuine client feedback regarding residential home buying assistance with MOHSIN ESTATE will be published here once supplied by the business.',
        authorLabel: 'Client Feedback Placeholder 01',
        contextLabel: 'Residential Buyer Consultation — Karachi',
      },
      {
        quote:
          'Placeholder Testimonial Slot: Genuine client feedback regarding commercial property leasing and advisory with MOHSIN ESTATE will be published here once supplied by the business.',
        authorLabel: 'Client Feedback Placeholder 02',
        contextLabel: 'Commercial Advisory — Karachi',
      },
      {
        quote:
          'Placeholder Testimonial Slot: Genuine client feedback regarding property listing and selling support with MOHSIN ESTATE will be published here once supplied by the business.',
        authorLabel: 'Client Feedback Placeholder 03',
        contextLabel: 'Property Owner Representation — Karachi',
      },
    ];

    const insertTestimonial = db.prepare(
      'INSERT INTO testimonials (quote, author_label, context_label, is_placeholder, is_published, created_at) VALUES (?, ?, ?, 1, 1, ?)'
    );
    for (const t of placeholders) {
      insertTestimonial.run(t.quote, t.authorLabel, t.contextLabel, now);
    }
  }

  // Seed Demonstration Listings if properties table is empty
  const propCount = db.prepare('SELECT COUNT(*) as count FROM properties').get() as { count: number };
  if (propCount.count === 0) {
    const demoListings: Array<{
      refCode: string;
      title: string;
      description: string;
      price: number;
      location: string;
      propertyType: PropertyType;
      categoryGroup: CategoryGroup;
      purpose: ListingPurpose;
      bedrooms: number;
      bathrooms: number;
      areaValue: number;
      areaUnit: AreaUnit;
      plotSize: string;
      floorInfo: string;
      parkingInfo: string;
      furnishedStatus: FurnishedStatus;
      amenities: string[];
      images: string[];
      isFeatured: number;
    }> = [
      {
        refCode: 'ME-DEMO-101',
        title: 'Modern Architectural Residence — Demonstration Listing',
        description:
          'Demonstration Listing: An illustrative showcase of a contemporary two-level family residence featuring warm stone cladding, double-height reception lounge, teak louvers, and landscaped courtyard. Replace or edit this demonstration entry inside the Admin Dashboard once live inventory is ready.',
        price: 115000000,
        location: 'DHA Karachi',
        propertyType: 'House',
        categoryGroup: 'Residential',
        purpose: 'For Sale',
        bedrooms: 5,
        bathrooms: 6,
        areaValue: 500,
        areaUnit: 'Sq. Yards',
        plotSize: '500 Sq. Yards',
        floorInfo: 'Ground + First Floor + Basement',
        parkingInfo: 'Covered parking for 3 vehicles',
        furnishedStatus: 'Unfurnished',
        amenities: ['Courtyard Garden', 'Drawing & Dining', 'Servant Quarter', 'Solar Ready', 'Security Gate'],
        images: [
          '/src/assets/images/property_modern_bungalow_1796204487616.jpg',
          '/src/assets/images/hero_luxury_villa_karachi_1796204486849.jpg',
        ],
        isFeatured: 1,
      },
      {
        refCode: 'ME-DEMO-102',
        title: 'Coastal Skyline Penthouse Suite — Demonstration Listing',
        description:
          'Demonstration Listing: Illustrative coastal apartment layout displaying open-plan living quarters, travertine marble flooring, walnut built-in cabinetry, and full-height glazing. Administrators can publish real Clifton apartment inventory directly from the dashboard.',
        price: 68000000,
        location: 'Clifton',
        propertyType: 'Apartment',
        categoryGroup: 'Residential',
        purpose: 'For Sale',
        bedrooms: 4,
        bathrooms: 4,
        areaValue: 3200,
        areaUnit: 'Sq. Ft.',
        plotSize: 'High-Rise Tower Unit',
        floorInfo: '14th Floor (Sea-Facing Orientation)',
        parkingInfo: '2 Reserved Basement Bays',
        furnishedStatus: 'Semi-Furnished',
        amenities: ['24/7 Reception', 'High-Speed Elevators', 'Standby Power', 'Balcony Terrace', 'Reserved Parking'],
        images: [
          '/src/assets/images/property_luxury_apartment_1796204488521.jpg',
          '/src/assets/images/about_architectural_studio_1796204488599.jpg',
        ],
        isFeatured: 1,
      },
      {
        refCode: 'ME-DEMO-103',
        title: 'Bronze & Glass Corporate Floor — Demonstration Listing',
        description:
          'Demonstration Listing: Illustrative corporate office floor along a major Karachi commercial avenue, suited for executive headquarters, financial consultancies, or flagship retail operations. Managed and updated through the MOHSIN ESTATE Admin Console.',
        price: 850000,
        location: 'Shahrah-e-Faisal',
        propertyType: 'Office',
        categoryGroup: 'Commercial',
        purpose: 'For Rent',
        bedrooms: 0,
        bathrooms: 3,
        areaValue: 4500,
        areaUnit: 'Sq. Ft.',
        plotSize: 'Commercial Tower Floorplate',
        floorInfo: '6th Floor',
        parkingInfo: 'Dedicated visitor & executive parking',
        furnishedStatus: 'Semi-Furnished',
        amenities: ['Central HVAC', 'Dual Elevators', 'Backup Generator', 'Conference Wing', 'Main Boulevard Access'],
        images: [
          '/src/assets/images/property_commercial_tower_1796204487777.jpg',
          '/src/assets/images/about_architectural_studio_1796204488599.jpg',
        ],
        isFeatured: 1,
      },
      {
        refCode: 'ME-DEMO-104',
        title: 'Executive Courtyard Villa — Demonstration Listing',
        description:
          'Demonstration Listing: Illustrative rental villa configuration showcasing serene architectural proportions, private outdoor patio, and spacious family entertaining zones. Edit or replace with active rental listings via the Administrator Portal.',
        price: 520000,
        location: 'PECHS',
        propertyType: 'Villa',
        categoryGroup: 'Residential',
        purpose: 'For Rent',
        bedrooms: 5,
        bathrooms: 5,
        areaValue: 400,
        areaUnit: 'Sq. Yards',
        plotSize: '400 Sq. Yards',
        floorInfo: 'Ground + First Floor',
        parkingInfo: '2 Car Porch',
        furnishedStatus: 'Furnished',
        amenities: ['Private Lawn', 'Modern Kitchen', 'Staff Room', 'Gated Street'],
        images: [
          '/src/assets/images/hero_luxury_villa_karachi_1796204486849.jpg',
          '/src/assets/images/property_modern_bungalow_1796204487616.jpg',
        ],
        isFeatured: 1,
      },
      {
        refCode: 'ME-DEMO-105',
        title: 'Corner Boulevard Residential Plot — Demonstration Listing',
        description:
          'Demonstration Listing: Illustrative residential land parcel positioned on a wide paved boulevard within a master-planned residential sector. Intended as a preview card until real plot inventory is added by MOHSIN ESTATE administrators.',
        price: 34000000,
        location: 'Bahria Town Karachi',
        propertyType: 'Residential Plot',
        categoryGroup: 'Residential',
        purpose: 'For Sale',
        bedrooms: 0,
        bathrooms: 0,
        areaValue: 500,
        areaUnit: 'Sq. Yards',
        plotSize: '500 Sq. Yards Corner Plot',
        floorInfo: 'Vacant Residential Land',
        parkingInfo: 'Wide Boulevard Frontage',
        furnishedStatus: 'Not Applicable',
        amenities: ['Corner Position', 'Paved Road Access', 'Underground Utilities', 'Park Proximity'],
        images: ['/src/assets/images/property_residential_plot_1796204487453.jpg'],
        isFeatured: 0,
      },
      {
        refCode: 'ME-DEMO-106',
        title: 'Korangi Sector Commercial Showroom & Plot — Demonstration Listing',
        description:
          'Demonstration Listing: Illustrative commercial property format in the Korangi / Allahwala Town business belt, suitable for retail showrooms, banking branches, or corporate warehousing. Ready to be replaced with active local listings.',
        price: 92000000,
        location: 'Korangi / Allahwala Town',
        propertyType: 'Commercial Building',
        categoryGroup: 'Commercial',
        purpose: 'For Sale',
        bedrooms: 0,
        bathrooms: 4,
        areaValue: 300,
        areaUnit: 'Sq. Yards',
        plotSize: '300 Sq. Yards',
        floorInfo: 'Ground Showroom + 2 Upper Levels',
        parkingInfo: 'Front Service Lane Parking',
        furnishedStatus: 'Unfurnished',
        amenities: ['Main Road Frontage', 'Three-Phase Power', 'Loading Access', 'High Visibility'],
        images: ['/src/assets/images/property_commercial_tower_1796204487777.jpg'],
        isFeatured: 1,
      },
      {
        refCode: 'ME-DEMO-107',
        title: 'Contemporary Family Flat — Demonstration Listing',
        description:
          'Demonstration Listing: Illustrative residential flat layout designed for convenient city living in Gulshan-e-Iqbal. Displays bedroom, bathroom, and floor specifications cleanly for prospective tenants.',
        price: 125000,
        location: 'Gulshan-e-Iqbal',
        propertyType: 'Flat',
        categoryGroup: 'Residential',
        purpose: 'For Rent',
        bedrooms: 3,
        bathrooms: 3,
        areaValue: 1850,
        areaUnit: 'Sq. Ft.',
        plotSize: 'Multi-Unit Apartment Building',
        floorInfo: '3rd Floor',
        parkingInfo: '1 Covered Car Slot',
        furnishedStatus: 'Unfurnished',
        amenities: ['Lift Access', 'Standby Generator', 'CCTV Entry', 'Balcony'],
        images: ['/src/assets/images/property_luxury_apartment_1796204488521.jpg'],
        isFeatured: 0,
      },
      {
        refCode: 'ME-DEMO-108',
        title: 'Retail Flagship Shop — Demonstration Listing',
        description:
          'Demonstration Listing: Illustrative ground-level retail shop unit suited for boutique showrooms, pharmacies, or service offices in Bahadurabad.',
        price: 260000,
        location: 'Bahadurabad',
        propertyType: 'Shop',
        categoryGroup: 'Commercial',
        purpose: 'For Rent',
        bedrooms: 0,
        bathrooms: 1,
        areaValue: 950,
        areaUnit: 'Sq. Ft.',
        plotSize: 'Ground Floor Retail Bay',
        floorInfo: 'Ground Floor',
        parkingInfo: 'Customer Forecourt',
        furnishedStatus: 'Unfurnished',
        amenities: ['Glass Storefront', 'Mezzanine Storage', 'High Footfall Corridor'],
        images: ['/src/assets/images/property_commercial_tower_1796204487777.jpg'],
        isFeatured: 0,
      },
    ];

    const insertProp = db.prepare(`
      INSERT INTO properties (
        ref_code, title, description, price, location, property_type, category_group,
        purpose, bedrooms, bathrooms, area_value, area_unit, area_sqft, plot_size,
        floor_info, parking_info, furnished_status, amenities, images, is_featured,
        is_published, is_demo, availability_status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 'Available', ?, ?)
    `);

    for (const p of demoListings) {
      const sqft = convertToSqft(p.areaValue, p.areaUnit);
      insertProp.run(
        p.refCode,
        p.title,
        p.description,
        p.price,
        p.location,
        p.propertyType,
        p.categoryGroup,
        p.purpose,
        p.bedrooms,
        p.bathrooms,
        p.areaValue,
        p.areaUnit,
        sqft,
        p.plotSize,
        p.floorInfo,
        p.parkingInfo,
        p.furnishedStatus,
        JSON.stringify(p.amenities),
        JSON.stringify(p.images),
        p.isFeatured,
        now,
        now
      );
    }
  }
}

seedInitialData();

export function mapPropertyRow(row: Record<string, unknown>): Property {
  let amenities: string[] = [];
  let images: string[] = [];
  try {
    amenities = JSON.parse(String(row.amenities || '[]'));
  } catch {
    amenities = [];
  }
  try {
    images = JSON.parse(String(row.images || '[]'));
  } catch {
    images = [];
  }
  return {
    id: Number(row.id),
    refCode: String(row.ref_code),
    title: String(row.title),
    description: String(row.description),
    price: Number(row.price),
    location: String(row.location),
    propertyType: String(row.property_type) as PropertyType,
    categoryGroup: String(row.category_group) as CategoryGroup,
    purpose: String(row.purpose) as ListingPurpose,
    bedrooms: Number(row.bedrooms),
    bathrooms: Number(row.bathrooms),
    areaValue: Number(row.area_value),
    areaUnit: String(row.area_unit) as AreaUnit,
    areaSqft: Number(row.area_sqft),
    plotSize: String(row.plot_size || ''),
    floorInfo: String(row.floor_info || ''),
    parkingInfo: String(row.parking_info || ''),
    furnishedStatus: String(row.furnished_status || 'Not Applicable') as FurnishedStatus,
    amenities: Array.isArray(amenities) ? amenities : [],
    images: Array.isArray(images) ? images : [],
    isFeatured: Boolean(row.is_featured),
    isPublished: Boolean(row.is_published),
    isDemo: Boolean(row.is_demo),
    availabilityStatus: String(row.availability_status || 'Available') as AvailabilityStatus,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapEnquiryRow(row: Record<string, unknown>): Enquiry {
  let submissionDetails: Record<string, unknown> = {};
  try {
    submissionDetails = JSON.parse(String(row.submission_details || '{}'));
  } catch {
    submissionDetails = {};
  }
  return {
    id: Number(row.id),
    enquiryType: String(row.enquiry_type) as EnquiryType,
    customerName: String(row.customer_name),
    phone: String(row.phone),
    email: String(row.email || ''),
    propertyId: row.property_id === null || row.property_id === undefined ? null : Number(row.property_id),
    propertyRef: String(row.property_ref || ''),
    propertyTitle: String(row.property_title || ''),
    message: String(row.message),
    submissionDetails,
    status: String(row.status) as EnquiryStatus,
    internalNotes: String(row.internal_notes || ''),
    createdAt: String(row.created_at),
  };
}

export function getSiteContentMap(): SiteContent {
  const rows = db.prepare('SELECT key, value FROM site_content').all() as Array<{ key: string; value: string }>;
  const map: Record<string, string> = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return {
    heroHeadline: map.heroHeadline || 'A Legacy of Luxury. A Future of Possibilities.',
    heroSubtext: map.heroSubtext || '',
    aboutHeadline: map.aboutHeadline || 'Building Trust. Creating Opportunities.',
    aboutIntro: map.aboutIntro || '',
    aboutMission: map.aboutMission || '',
    aboutVision: map.aboutVision || '',
    aboutValues: map.aboutValues || '',
    businessAddress:
      map.businessAddress ||
      'R4H6+8P7, KDA Employees Road, Allahwala Town - Sector 31B, Allah Wala Town Sector 31 C2, Korangi, Karachi, Pakistan.',
    businessPhone: map.businessPhone || '+92 336 2842584',
    whatsappNumber: map.whatsappNumber || '+923362842584',
    closingTime: map.closingTime || 'Open until 9:30 PM',
    socialFacebook: map.socialFacebook || '',
    socialInstagram: map.socialInstagram || '',
    socialLinkedin: map.socialLinkedin || '',
  };
}

export function getAllServices(): ServiceItem[] {
  const rows = db
    .prepare('SELECT id, title, description, icon_name, sort_order FROM services ORDER BY sort_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    description: String(r.description),
    iconName: String(r.icon_name),
    sortOrder: Number(r.sort_order),
  }));
}

export function getTestimonials(onlyPublished = true): TestimonialItem[] {
  const sql = onlyPublished
    ? 'SELECT * FROM testimonials WHERE is_published = 1 ORDER BY id ASC'
    : 'SELECT * FROM testimonials ORDER BY id ASC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    quote: String(r.quote),
    authorLabel: String(r.author_label),
    contextLabel: String(r.context_label),
    isPlaceholder: Boolean(r.is_placeholder),
    isPublished: Boolean(r.is_published),
    createdAt: String(r.created_at),
  }));
}
