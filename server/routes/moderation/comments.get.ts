import { defineEventHandler } from 'h3'
import { issueCsrf } from '../../utils/csrf'
import { authorize } from '../../utils/auth'
import { getFlash } from '../../utils/flash'
import { listPending } from '../../utils/comments.repo'
import { layout } from '../../utils/html'

function pendingTable(items: ReturnType<typeof listPending>) {
  if (items.length === 0) {
    return '<p>Нет комментариев на модерации</p>'
  }

  const rows = items
    .map(
      (item) => `
      <tr>
        <td>${item.created_at}</td>
        <td>${item.name}</td>
        <td><a href="/articles/${item.article_id}">${item.title}</a></td>
        <td>${item.body}</td>
        <td>
          <form method="POST" action="/moderation/comments/${item.id}/approve">
            <input type="hidden" name="_csrf" value="REPLACE" />
            <button>Принять</button>
          </form>
          <form method="POST" action="/moderation/comments/${item.id}/reject">
            <input type="hidden" name="_csrf" value="REPLACE" />
            <button>Отклонить</button>
          </form>
        </td>
      </tr>
    `,
    )
    .join('')

  return `
    <table>
      <thead>
        <tr>
          <th>Дата</th>
          <th>Автор</th>
          <th>Статья</th>
          <th>Текст</th>
          <th>Действия</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `
}

export default defineEventHandler((event) => {
  const user = authorize(event, 'comments.moderate')
  const flash = getFlash(event)
  const csrf = issueCsrf(event)

  const items = listPending()
  const htmlRows = pendingTable(items).replaceAll('REPLACE', csrf)

  const content = `
    <h1>Модерация комментариев</h1>
    ${htmlRows}
  `

  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout('Модерация комментариев', content, {
    user,
    flash,
    csrf,
    pendingCount: items.length,
  })
})
