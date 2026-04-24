import { defineEventHandler, getRouterParam, setResponseStatus } from 'h3'
import { layout } from '../../utils/html'
import { getFlash } from '../../utils/flash'
import { issueCsrf } from '../../utils/csrf'
import { getContextUser } from '../../utils/auth'
import { getArticleById } from '../../utils/articles-json'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const flash = getFlash(event)
  const user = getContextUser(event)
  const csrf = issueCsrf(event)

  if (!Number.isInteger(id) || id < 0) {
    setResponseStatus(event, 404)
    return layout('Не найдено', '<h1>404</h1><p>Изображение не найдено.</p>', {
      user,
      flash,
      csrf,
    })
  }

  const article = await getArticleById(id)
  if (!article) {
    setResponseStatus(event, 404)
    return layout('Не найдено', '<h1>404</h1><p>Изображение не найдено.</p>', {
      user,
      flash,
      csrf,
    })
  }

  const content = `
    <h1>${article.name}</h1>
    <img src="/images/${article.full_image}" alt="${article.name}" style="max-width: 100%;" />
    <p>${article.desc}</p>
    <p><a href="/">Назад к списку</a></p>
  `

  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout(article.name, content, { user, flash, csrf })
})
