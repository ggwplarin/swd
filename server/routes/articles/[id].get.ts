import { defineEventHandler, getRouterParam } from 'h3'
import { layout, escapeHtml } from '../../utils/html'
import { getContextUser } from '../../utils/auth'
import { getFlash } from '../../utils/flash'
import { issueCsrf } from '../../utils/csrf'
import { getArticle } from '../../utils/articles.repo'
import { listApprovedByArticle } from '../../utils/comments.repo'

function articlePage(
  article: NonNullable<ReturnType<typeof getArticle>>,
  csrf: string,
  canComment: boolean,
  editable: boolean,
  comments: ReturnType<typeof listApprovedByArticle>,
) {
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

  const commentRows = comments
    .map(
      (comment) => `
      <li>
        <strong>${escapeHtml(comment.name ?? '')}</strong> · ${comment.created_at}
        <div>${escapeHtml(comment.body)}</div>
      </li>
    `,
    )
    .join('')

  const commentsBlock = `
    <section style="margin-top:24px">
      <h2>Комментарии</h2>
      ${commentRows ? `<ul>${commentRows}</ul>` : '<p>Комментариев пока нет</p>'}
      ${
        canComment
          ? `
            <form method="POST" action="/articles/${article.id}/comments">
              <input type="hidden" name="_csrf" value="${csrf}" />
              <label>Оставить комментарий</label>
              <textarea name="body" rows="4"></textarea>
              <button>Отправить</button>
            </form>
          `
          : ''
      }
    </section>
  `

  return `
    <h1>${article.title}</h1>
    <p>${article.short_desc}</p>
    <img src="${article.preview_image}" alt="${article.title}" style="max-width: 300px" />
    ${actions}
    <img src="${article.full_image}" alt="${article.title}" style="max-width: 100%" />
    <div style="white-space: pre-wrap;">${article.content}</div>
    ${commentsBlock}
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

  const comments = listApprovedByArticle(id)
  const content = articlePage(article, csrf, Boolean(user), user?.role === 'moderator', comments)
  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout(article.title, content, { user, flash, csrf })
})
