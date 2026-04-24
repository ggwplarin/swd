import { defineEventHandler } from 'h3'
import { layout } from '../../utils/html'
import { getContextUser } from '../../utils/auth'
import { getFlash } from '../../utils/flash'
import { listArticles } from '../../utils/articles.repo'

export default defineEventHandler((event) => {
  const flash = getFlash(event)
  const user = getContextUser(event)

  const rows = listArticles()
  const cards = rows
    .map(
      (article) => `
      <article class="card">
        <h3><a href="/articles/${article.id}">${article.title}</a></h3>
        <p>${article.short_desc}</p>
      </article>
    `,
    )
    .join('')

  const content = `
    <h1>Новости</h1>
    ${cards || '<p>Новостей нет. Выполните скрипт seed.</p>'}
  `

  return layout('Новости', content, { user, flash })
})
