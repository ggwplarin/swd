import bcrypt from 'bcrypt'
import { createError, setCookie } from 'h3'
import { randomUUID } from 'node:crypto'
import type { H3Event } from 'h3'
import { getDb } from './db'

export type AuthUser = {
  id: number
  name: string
  email: string
  role?: string | null
}

type Ability = 'comments.create' | 'comments.moderate'

export function getContextUser(event: H3Event): AuthUser | null {
  return (event.context?.user as AuthUser | undefined) ?? null
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}

export function rotateCsrf(event: H3Event) {
  const token = `${randomUUID()}${randomUUID()}`
  setCookie(event, 'csrf', token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
  })
  return token
}

export function createSession(userId: number, csrfToken: string) {
  const sid = `${randomUUID()}${randomUUID()}`
  const db = getDb()
  db.prepare(
    `INSERT INTO sessions (id, user_id, csrf_token, expires_at)
     VALUES (?, ?, ?, datetime('now', '+7 days'))`,
  ).run(sid, userId, csrfToken)
  return sid
}

export function getUserByEmail(email: string) {
  const db = getDb()
  return db
    .prepare(
      `SELECT u.id, u.name, u.email, u.password_hash, r.name as role
       FROM users u
       LEFT JOIN roles r ON r.id = u.role_id
       WHERE trim(lower(u.email)) = trim(lower(?))`,
    )
    .get(email)
}

export function createUser(input: { name: string; email: string; password_hash: string }) {
  const db = getDb()
  const defaultRole = db
    .prepare('SELECT id FROM roles WHERE name = ? LIMIT 1')
    .get('reader') as { id: number } | undefined

  const info = db
    .prepare('INSERT INTO users (name, email, password_hash, role_id) VALUES (?, ?, ?, ?)')
    .run(input.name, input.email, input.password_hash, defaultRole?.id ?? null)

  return Number(info.lastInsertRowid)
}

export function updatePasswordHash(userId: number, passwordHash: string) {
  const db = getDb()
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, userId)
}

export function getSessionBySid(sid: string) {
  const db = getDb()
  const session = db
    .prepare(
      `SELECT s.id as sid, s.user_id, s.csrf_token, s.expires_at, u.id as user_id2, u.name, u.email, r.name as role
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN roles r ON r.id = u.role_id
       WHERE s.id = ?
       LIMIT 1`,
    )
    .get(sid)

  if (!session) {
    return null
  }

  const expiresAt = new Date((session as { expires_at: string }).expires_at).getTime()
  if (Number.isNaN(expiresAt) || expiresAt < Date.now()) {
    destroySession(sid)
    return null
  }

  return {
    sid: session.sid,
    user: {
      id: (session as { user_id2: number }).user_id2,
      name: session.name as string,
      email: session.email as string,
      role: (session as { role: string | null }).role,
    },
  }
}

export function destroySession(sid: string) {
  const db = getDb()
  db.prepare('DELETE FROM sessions WHERE id = ?').run(sid)
}

export function clearCookie(event: H3Event, name: string) {
  setCookie(event, name, '', {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 0,
  })
}

export function requireAuth(event: H3Event) {
  const user = getContextUser(event)
  if (!user) {
    throw createError({
      statusCode: 302,
      headers: {
        Location: '/login',
      },
    })
  }

  return user
}

export function requireRole(event: H3Event, role: string) {
  const user = requireAuth(event)
  if (!user.role || user.role !== role) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }

  return user
}

export function authorize(event: H3Event, ability: Ability) {
  const user = getContextUser(event)

  if (ability === 'comments.create') {
    return requireAuth(event)
  }

  if (ability === 'comments.moderate') {
    return requireRole(event, 'moderator')
  }

  return requireAuth(event)
}

export function isModerator(user: AuthUser | null) {
  return Boolean(user?.role === 'moderator')
}
