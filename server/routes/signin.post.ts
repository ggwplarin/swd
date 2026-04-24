import {
  createError,
  defineEventHandler,
  readBody,
  sendRedirect,
  setResponseStatus,
} from 'h3'
import { checkCsrf } from '../utils/csrf'
import { validateRegister } from '../utils/validation'
import {
  createUser,
  getUserByEmail,
  hashPassword,
} from '../utils/auth'
import { setFlash } from '../utils/flash'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) as Record<string, string>

  if (!checkCsrf(event, body._csrf)) {
    throw createError({ statusCode: 419, statusMessage: 'Invalid CSRF token' })
  }

  const errors = validateRegister(body)
  if (Object.keys(errors).length > 0) {
    setResponseStatus(event, 422)
    setFlash(event, 'Проверьте данные регистрации')
    return sendRedirect(event, '/signin')
  }

  const email = body.email!.trim().toLowerCase()
  const existing = getUserByEmail(email)
  if (existing) {
    setResponseStatus(event, 422)
    setFlash(event, 'Пользователь с таким email уже существует')
    return sendRedirect(event, '/signin')
  }

  const passwordHash = await hashPassword(body.password ?? '')
  createUser({ name: body.name ?? '', email, password_hash: passwordHash })

  setFlash(event, 'Регистрация успешна, войдите в систему')
  return sendRedirect(event, '/login')
})
