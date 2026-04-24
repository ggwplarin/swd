import {
  defineEventHandler,
  readBody,
  createError,
  sendRedirect,
  setResponseStatus,
} from 'h3'
import { checkCsrf } from '../../utils/csrf'
import { createArticle, getArticle } from '../../utils/articles.repo'
import { validateArticle } from '../../utils/validation'
import { setFlash } from '../../utils/flash'
import { requireRole } from '../../utils/auth'
import { sendArticleCreatedEmail } from '../../utils/mail'

export default defineEventHandler(async (event) => {
  requireRole(event, 'moderator')
  const body = (await readBody(event)) as Record<string, string>

  if (!checkCsrf(event, body._csrf)) {
    throw createError({ statusCode: 419, statusMessage: 'Invalid CSRF token' })
  }

  const errors = validateArticle(body)
  if (Object.keys(errors).length > 0) {
    setResponseStatus(event, 422)
    setFlash(event, `Заполните форму корректно: ${Object.keys(errors).join(', ')}`)
    return sendRedirect(event, '/articles/new')
  }

  const id = createArticle({
    title: body.title ?? '',
    short_desc: body.short_desc ?? '',
    content: body.content ?? '',
    preview_image: body.preview_image ?? '',
    full_image: body.full_image ?? '',
  })

  const article = getArticle(id)
  if (article) {
    try {
      await sendArticleCreatedEmail(article)
    } catch (error) {
      console.error('mail failed', error)
    }
  }

  setFlash(event, `Статья ${id} создана`)
  return sendRedirect(event, `/articles/${id}`)
})
