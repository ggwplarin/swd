import { defineEventHandler, getRouterParam } from 'h3'
import { layout } from '../../utils/html'
import { getContextUser } from '../../utils/auth'
import { getFlash } from '../../utils/flash'
import { issueCsrf } from '../../utils/csrf'
import { getArticle } from '../../utils/articles.repo'

function articlePage(article: NonNullable<ReturnType<typeof getArticle>>, csrf: string, editable: boolean) {
  const actions = editable
    ? `
      <div>
        <a href="/articles/${article.id}/edit">Редактировать</a>
      </div>
      <form method="POST" action="/articles/${article.id}/delete" onsubmit="return confirm('Удалить?')">
        <input type="hidden" name="_csrf" value="${csrf}" />
        <button>Удалить</button>
      </form>
    `
    : ''

  return `
    <h1>${article.title}</h1>
    <p>${article.short_desc}</p>
    <img src="${article.preview_image}" alt="${article.title}" style="max-width: 300px" />
    ${actions}
    <img src="${article.full_image}" alt="${article.title}" style="max-width: 100%" />
    <div style="white-space: pre-wrap;">${article.content}</div>
    <p><a href="/articles">К списку</a></p>
  `
}

export default defineEventHandler((event) => {
  const id = Number(getRouterParam(event, 'id'))
  const flash = getFlash(event)
  const user = getContextUser(event)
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

  const content = articlePage(article, csrf, user?.role === 'moderator')
  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout(article.title, content, { user, flash, csrf })
})
