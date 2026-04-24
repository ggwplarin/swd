import {
  createError,
  defineEventHandler,
  readBody,
  sendRedirect,
  setResponseStatus,
  setCookie,
} from 'h3'
import { checkCsrf } from '../utils/csrf'
import {
  createSession,
  getUserByEmail,
  hashPassword,
  rotateCsrf,
  updatePasswordHash,
  verifyPassword,
} from '../utils/auth'
import { setFlash } from '../utils/flash'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) as Record<string, string>
  const csrf = body._csrf

  if (!checkCsrf(event, csrf)) {
    throw createError({ statusCode: 419, statusMessage: 'Invalid CSRF token' })
  }

  const email = (body.email ?? '').trim().toLowerCase()
  const password = body.password ?? ''

  if (!email || !password) {
    setResponseStatus(event, 422)
    setFlash(event, 'Введите email и пароль')
    return sendRedirect(event, '/login')
  }

  const user = getUserByEmail(email)
  if (!user) {
    setResponseStatus(event, 422)
    setFlash(event, 'Неверный логин или пароль')
    return sendRedirect(event, '/login')
  }

  let ok = await verifyPassword(password, user.password_hash)

  if (
    !ok &&
    typeof user.password_hash === 'string' &&
    user.password_hash.length > 0 &&
    user.password_hash !== password &&
    !user.password_hash.startsWith('$2')
  ) {
    setResponseStatus(event, 422)
    setFlash(event, 'Неверный логин или пароль')
    return sendRedirect(event, '/login')
  }

  if (!ok && typeof user.password_hash === 'string' && user.password_hash === password) {
    const newHash = await hashPassword(password)
    updatePasswordHash((user as { id: number }).id, newHash)
    ok = true
  }

  if (!ok) {
    setResponseStatus(event, 422)
    setFlash(event, 'Неверный логин или пароль')
    return sendRedirect(event, '/login')
  }

  const csrfToken = rotateCsrf(event)
  const sid = createSession((user as { id: number }).id, csrfToken)

  setCookie(event, 'sid', sid, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
  })

  setFlash(event, `Добро пожаловать, ${user.name}`)
  return sendRedirect(event, '/')
})
