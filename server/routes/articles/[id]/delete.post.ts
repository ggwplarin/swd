import {
  defineEventHandler,
  getRouterParam,
  readBody,
  createError,
  sendRedirect,
} from 'h3'
import { checkCsrf } from '../../../utils/csrf'
import { deleteArticle, getArticle } from '../../../utils/articles.repo'
import { setFlash } from '../../../utils/flash'
import { requireRole } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  requireRole(event, 'moderator')
  const body = (await readBody(event)) as Record<string, string>

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }

  if (!getArticle(id)) {
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }

  if (!checkCsrf(event, body._csrf)) {
    throw createError({ statusCode: 419, statusMessage: 'Invalid CSRF token' })
  }

  deleteArticle(id)
  setFlash(event, 'Статья удалена')
  return sendRedirect(event, '/articles')
})
