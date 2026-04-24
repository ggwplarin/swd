import bcrypt from 'bcrypt'
import { createError, getCookie, setCookie } from 'h3'
import { randomUUID } from 'node:crypto'
import type { H3Event } from 'h3'
import { getDb } from './db'

export type AuthUser = {
  id: number
  name: string
  email: string
  role?: string | null
}

export function getContextUser(event: H3Event): AuthUser | null {
  return (event.context?.user as AuthUser | undefined) ?? null
}

export function issueFlashSessionCookie(event: H3Event, value: string) {
  setCookie(event, 'app_user', value, {
    path: '/',
    sameSite: 'lax',
    httpOnly: false,
    maxAge: 60 * 60 * 24 * 7,
  })
}

export function clearSessionCookie(event: H3Event) {
  setCookie(event, 'sid', '', {
    path: '/',
    maxAge: 0,
  })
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
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email)
}

export function createUser(input: { name: string; email: string; password_hash: string }) {
  const db = getDb()
  const info = db
    .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run(input.name, input.email, input.password_hash)
  return Number(info.lastInsertRowid)
}

export function getSessionBySid(sid: string) {
  const db = getDb()
  const session = db
    .prepare(
      `SELECT s.id as sid, s.user_id, s.csrf_token, s.expires_at, u.id as user_id2, u.name, u.email
       FROM sessions s
       JOIN users u ON u.id = s.user_id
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
    },
  }
}

export function destroySession(sid: string) {
  const db = getDb()
  db.prepare('DELETE FROM sessions WHERE id = ?').run(sid)
}

export function sessionCookieName() {
  return 'sid'
}

export function attachUserCookie(event: H3Event, sid: string) {
  setCookie(event, 'sid', sid, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 24 * 7,
  })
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
