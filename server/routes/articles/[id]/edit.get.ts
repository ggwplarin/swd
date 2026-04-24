import { defineEventHandler, getRouterParam } from 'h3'
import { layout } from '../../../utils/html'
import { requireRole } from '../../../utils/auth'
import { getFlash } from '../../../utils/flash'
import { issueCsrf } from '../../../utils/csrf'
import { escapeHtml } from '../../../utils/html'
import { getArticle } from '../../../utils/articles.repo'

function articleForm(values: ReturnType<typeof getArticle>, csrf: string) {
  if (!values) return '<p>Статья не найдена</p>'

  const v = {
    title: escapeHtml(values.title),
    short_desc: escapeHtml(values.short_desc),
    content: escapeHtml(values.content),
    preview_image: escapeHtml(values.preview_image),
    full_image: escapeHtml(values.full_image),
  }

  return `
    <h1>Редактирование новости</h1>
    <form method="POST" action="/articles/${values.id}/edit">
      <input type="hidden" name="_csrf" value="${csrf}" />
      <label>Заголовок</label>
      <input name="title" value="${v.title}" />

      <label>Короткое описание</label>
      <textarea name="short_desc">${v.short_desc}</textarea>

      <label>Контент</label>
      <textarea name="content">${v.content}</textarea>

      <label>Превью изображение (url)</label>
      <input name="preview_image" value="${v.preview_image}" />

      <label>Полное изображение (url)</label>
      <input name="full_image" value="${v.full_image}" />

      <button>Сохранить</button>
    </form>
    <p><a href="/articles/${values.id}">Назад</a></p>
  `
}

export default defineEventHandler((event) => {
  const id = Number(getRouterParam(event, 'id'))
  const flash = getFlash(event)
  const user = requireRole(event, 'moderator')
  const csrf = issueCsrf(event)

  if (!Number.isInteger(id) || id <= 0) {
    return layout('Не найдено', '<h1>404</h1><p>Статья не найдена</p>', {
      user,
      flash,
      csrf,
    })
  }

  const article = getArticle(id)
  if (!article) {
    return layout('Не найдено', '<h1>404</h1><p>Статья не найдена</p>', {
      user,
      flash,
      csrf,
    })
  }

  const content = articleForm(article, csrf)
  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout('Редактировать', content, { user, flash, csrf })
})
