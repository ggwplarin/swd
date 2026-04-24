import { createError, defineEventHandler, readBody, sendRedirect } from 'h3'
import { checkCsrf } from '../utils/csrf'
import { clearCookie, destroySession, rotateCsrf, getContextUser } from '../utils/auth'
import { getCookie } from 'h3'
import { setFlash } from '../utils/flash'

export default defineEventHandler(async (event) => {
  const user = getContextUser(event)
  const sid = getCookie(event, 'sid')
  const body = (await readBody(event)) as Record<string, string>

  if (!checkCsrf(event, body._csrf)) {
    throw createError({ statusCode: 419, statusMessage: 'Invalid CSRF token' })
  }

  if (user && sid) {
    destroySession(sid)
  }

  clearCookie(event, 'sid')
  rotateCsrf(event)
  setFlash(event, 'Вы вышли')

  return sendRedirect(event, '/')
})
