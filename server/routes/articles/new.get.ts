import { defineEventHandler } from 'h3'
import { layout } from '../../utils/html'
import { getContextUser, requireRole } from '../../utils/auth'
import { getFlash } from '../../utils/flash'
import { issueCsrf } from '../../utils/csrf'
import { escapeHtml } from '../../utils/html'

const blank = {
  title: '',
  short_desc: '',
  content: '',
  preview_image: '',
  full_image: '',
}

function articleForm(values = blank, errors: Record<string, string> = {}, csrf: string) {
  const v = {
    title: escapeHtml(values.title ?? ''),
    short_desc: escapeHtml(values.short_desc ?? ''),
    content: escapeHtml(values.content ?? ''),
    preview_image: escapeHtml(values.preview_image ?? ''),
    full_image: escapeHtml(values.full_image ?? ''),
  }

  return `
    <h1>Новая новость</h1>
    <form method="POST" action="/articles">
      <input type="hidden" name="_csrf" value="${csrf}" />
      <label>Заголовок</label>
      <input name="title" value="${v.title}" />
      ${errors.title ? `<div class="error">${errors.title}</div>` : ''}

      <label>Короткое описание</label>
      <textarea name="short_desc">${v.short_desc}</textarea>

      <label>Контент</label>
      <textarea name="content">${v.content}</textarea>
      ${errors.content ? `<div class="error">${errors.content}</div>` : ''}

      <label>Превью изображение (url)</label>
      <input name="preview_image" value="${v.preview_image}" />
      ${errors.preview_image ? `<div class="error">${errors.preview_image}</div>` : ''}

      <label>Полное изображение (url)</label>
      <input name="full_image" value="${v.full_image}" />
      ${errors.full_image ? `<div class="error">${errors.full_image}</div>` : ''}

      <button>Сохранить</button>
    </form>
  `
}

export default defineEventHandler((event) => {
  const user = requireRole(event, 'moderator')
  const flash = getFlash(event)
  const csrf = issueCsrf(event)

  const content = articleForm(blank, {}, csrf)
  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout('Новая новость', content, { user, flash, csrf })
})
