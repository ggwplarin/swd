import {
  createError,
  defineEventHandler,
  getRouterParam,
  readBody,
  sendRedirect,
  setResponseStatus,
} from 'h3'
import { checkCsrf } from '../../../utils/csrf'
import { validateComment } from '../../../utils/validation'
import { authorize } from '../../../utils/auth'
import { createComment } from '../../../utils/comments.repo'
import { getArticle } from '../../../utils/articles.repo'
import { setFlash } from '../../../utils/flash'

export default defineEventHandler(async (event) => {
  const user = authorize(event, 'comments.create')
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    setResponseStatus(event, 404)
    return sendRedirect(event, '/articles')
  }

  const body = (await readBody(event)) as Record<string, string>
  if (!checkCsrf(event, body._csrf)) {
    throw createError({ statusCode: 419, statusMessage: 'Invalid CSRF token' })
  }

  const article = getArticle(id)
  if (!article) {
    setResponseStatus(event, 404)
    return sendRedirect(event, '/articles')
  }

  const errors = validateComment({ body: body.body })
  if (Object.keys(errors).length > 0) {
    setResponseStatus(event, 422)
    setFlash(event, 'Комментарий слишком короткий')
    return sendRedirect(event, `/articles/${id}`)
  }

  createComment({
    articleId: id,
    userId: user.id,
    body: body.body ?? '',
  })

  setFlash(event, 'Комментарий ожидает модерации')
  return sendRedirect(event, `/articles/${id}`)
})
