import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { AdminRole, AdminUser } from '../types.ts';
import { db } from './db.ts';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function hasEnvAdminCredentials(): boolean {
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  return envPass.length >= 6;
}

export function getAdminCount(): number {
  const row = db.prepare('SELECT COUNT(*) as count FROM administrators').get() as { count: number };
  return row.count;
}

export function createSessionForAdmin(adminId: number): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 12 * 60 * 60 * 1000).toISOString();
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now.toISOString());
  db.prepare(
    'INSERT INTO sessions (token_hash, admin_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).run(tokenHash, adminId, expiresAt, now.toISOString());
  return rawToken;
}

export function revokeSessionToken(rawToken: string): void {
  const tokenHash = hashToken(rawToken);
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
}

export function getAdminFromToken(rawToken: string): AdminUser | null {
  if (!rawToken) return null;
  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `SELECT a.id, a.email, a.name, a.role, s.expires_at
       FROM sessions s
       JOIN administrators a ON a.id = s.admin_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as
    | { id: number; email: string; name: string; role: AdminRole; expires_at: string }
    | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    return null;
  }
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
  };
}

export function verifyEnvAdminLogin(email: string, password: string): AdminUser | null {
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  if (!envPass) return null;
  const envEmail = (process.env.ADMIN_EMAIL || 'admin@mohsinestate.pk').trim().toLowerCase();
  const inputEmail = email.trim().toLowerCase();

  const emailMatches = inputEmail === envEmail;
  const passBuf = Buffer.from(password);
  const expectedBuf = Buffer.from(envPass);
  const passMatches =
    passBuf.length === expectedBuf.length && crypto.timingSafeEqual(passBuf, expectedBuf);

  if (!emailMatches || !passMatches) return null;

  // Ensure an administrator row exists for session foreign-key binding
  let row = db
    .prepare('SELECT id, email, name, role FROM administrators WHERE email = ?')
    .get(envEmail) as { id: number; email: string; name: string; role: AdminRole } | undefined;

  if (!row) {
    const now = new Date().toISOString();
    const res = db
      .prepare(
        'INSERT INTO administrators (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
      )
      .run(envEmail, 'Principal Administrator', hashPassword(envPass), 'super_admin', now);
    row = {
      id: Number(res.lastInsertRowid),
      email: envEmail,
      name: 'Principal Administrator',
      role: 'super_admin',
    };
  }
  return row;
}

export interface AuthenticatedRequest extends Request {
  adminUser?: AdminUser;
  authToken?: string;
}

export function extractBearerToken(req: Request): string {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const admin = getAdminFromToken(token);
  if (!admin) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.adminUser = admin;
  req.authToken = token;
  next();
}

export function requireSuperAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.adminUser || req.adminUser.role !== 'super_admin') {
    res.status(403).json({ error: 'Super Administrator role required for this action.' });
    return;
  }
  next();
}
