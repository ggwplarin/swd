import { createError, defineEventHandler, getRouterParam, readBody, sendRedirect } from 'h3'
import { checkCsrf } from '../../../../utils/csrf'
import { authorize } from '../../../../utils/auth'
import { setFlash } from '../../../../utils/flash'
import { setStatus } from '../../../../utils/comments.repo'

export default defineEventHandler(async (event) => {
  authorize(event, 'comments.moderate')
  const id = Number(getRouterParam(event, 'id'))

  const body = (await readBody(event)) as Record<string, string>
  if (!checkCsrf(event, body._csrf)) {
    throw createError({ statusCode: 419, statusMessage: 'Invalid CSRF token' })
  }

  if (!Number.isInteger(id) || id <= 0) {
    return sendRedirect(event, '/moderation/comments')
  }

  setStatus(id, 'rejected')
  setFlash(event, 'Комментарий отклонен')
  return sendRedirect(event, '/moderation/comments')
})
