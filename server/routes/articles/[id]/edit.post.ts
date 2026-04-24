import {
  defineEventHandler,
  getRouterParam,
  readBody,
  createError,
  sendRedirect,
  setResponseStatus,
} from 'h3'
import { checkCsrf } from '../../../utils/csrf'
import { validateArticle } from '../../../utils/validation'
import { updateArticle, getArticle } from '../../../utils/articles.repo'
import { setFlash } from '../../../utils/flash'
import { requireRole } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  requireRole(event, 'moderator')
  const body = (await readBody(event)) as Record<string, string>

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 404, statusMessage: 'Article not found' })
  }

  if (!getArticle(id)) {
    throw createError({ statusCode: 404, statusMessage: 'Article not found' })
  }

  if (!checkCsrf(event, body._csrf)) {
    throw createError({ statusCode: 419, statusMessage: 'Invalid CSRF token' })
  }

  const errors = validateArticle(body)
  if (Object.keys(errors).length > 0) {
    setResponseStatus(event, 422)
    setFlash(event, 'Проверьте поля формы')
    return sendRedirect(event, `/articles/${id}/edit`)
  }

  updateArticle(id, {
    title: body.title ?? '',
    short_desc: body.short_desc ?? '',
    content: body.content ?? '',
    preview_image: body.preview_image ?? '',
    full_image: body.full_image ?? '',
  })

  setFlash(event, 'Статья обновлена')
  return sendRedirect(event, `/articles/${id}`)
})
