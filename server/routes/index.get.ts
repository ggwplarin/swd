import { defineEventHandler } from 'h3'
import { layout } from '../utils/html'
import { getFlash } from '../utils/flash'
import { getContextUser } from '../utils/auth'
import { getArticles } from '../utils/articles-json'
import { issueCsrf } from '../utils/csrf'

export default defineEventHandler(async (event) => {
  const flash = getFlash(event)
  const user = getContextUser(event)
  const csrf = issueCsrf(event)
  const articles = await getArticles()

  const cards = articles
    .map(
      (article, index) => `
      <article class="card">
        <a href="/gallery/${index}">
          <img src="/images/${article.preview_image}" alt="${article.name}" />
        </a>
        <h3>${article.name}</h3>
        <p><strong>${article.date}</strong></p>
        <p>${article.shortDesc ?? ''}</p>
      </article>
    `,
    )
    .join('\n')

  const content = `
    <h1>Последние новости</h1>
    <div class="grid">${cards}</div>
  `

  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout('Главная', content, { user, flash, csrf })
})
