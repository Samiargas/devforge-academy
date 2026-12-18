import crypto from 'node:crypto';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from './prisma.js';

export const SESSION_COOKIE_NAME = 'devforge_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId: string, reply: FastifyReply): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.session.create({
    data: { userId, tokenHash, expiresAt },
  });

  reply.setCookie(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });

  return rawToken;
}

export async function getAuthenticatedUser(request: FastifyRequest) {
  const token = request.cookies?.[SESSION_COOKIE_NAME];
  if (!token) return null;
  const tokenHash = hashSessionToken(token);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true },
  });
  if (!session || session.expiresAt.getTime() < Date.now()) {
    return null;
  }
  return session.user;
}

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    reply.code(401).send({ error: 'UNAUTHORIZED', message: 'Debes iniciar sesión para esta acción.' });
    return null;
  }
  return user;
}

export async function requireRole(
  request: FastifyRequest,
  reply: FastifyReply,
  allowed: Array<'STUDENT' | 'INSTRUCTOR' | 'ADMIN'>,
) {
  const user = await requireAuth(request, reply);
  if (!user) return null;
  if (!allowed.includes(user.role as 'STUDENT' | 'INSTRUCTOR' | 'ADMIN')) {
    reply.code(403).send({ error: 'FORBIDDEN', message: 'Permisos insuficientes para este recurso.' });
    return null;
  }
  return user;
}
