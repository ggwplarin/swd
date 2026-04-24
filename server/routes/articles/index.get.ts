import { defineEventHandler, getQuery } from 'h3'
import { layout } from '../../utils/html'
import { getContextUser } from '../../utils/auth'
import { getFlash } from '../../utils/flash'
import { issueCsrf } from '../../utils/csrf'
import { countArticles, listArticles } from '../../utils/articles.repo'

const PAGE_SIZE = 10

export default defineEventHandler((event) => {
  const flash = getFlash(event)
  const user = getContextUser(event)
  const csrf = issueCsrf(event)

  const rawPage = Number(getQuery(event).page)
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.trunc(rawPage) : 1
  const offset = (page - 1) * PAGE_SIZE

  const total = countArticles().c
  const articles = listArticles(PAGE_SIZE, offset)
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const cards = articles
    .map(
      (article) => `
      <article class="card">
        <h3><a href="/articles/${article.id}">${article.title}</a></h3>
        <p>${article.short_desc}</p>
      </article>
    `,
    )
    .join('')

  const pageLinks = totalPages > 1
    ? Array.from({ length: totalPages }, (_, i) => {
      const n = i + 1
      const cls = n === page ? 'active' : ''
      return `<a class="${cls}" href="/articles?page=${n}">${n}</a>`
    }).join('')
    : ''

  const content = `
    <h1>Новости</h1>
    ${
      user?.role === 'moderator'
        ? '<div style="margin-bottom:10px"><a href="/articles/new">Создать новость</a></div>'
        : ''
    }
    <div class="grid">${cards || '<p>Нет новостей</p>'}</div>
    ${pageLinks ? `<div class="pagination">${pageLinks}</div>` : ''}
  `

  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout('Новости', content, { user, flash, csrf })
})
