import { defineEventHandler } from 'h3'
import { layout } from '../utils/html'
import { getContextUser } from '../utils/auth'
import { getFlash } from '../utils/flash'
import { issueCsrf } from '../utils/csrf'

const CONTENT = `
  <h1>О нас</h1>
  <p>Учебный проект по дисциплине «Серверная веб-разработка», реализованный на Nuxt 4 и серверных маршрутах h3.</p>
  <p>Сайт включает вывод новостей, регистрацию и вход пользователей, роли, модерацию комментариев, почтовые уведомления и очередь фоновых задач.</p>
`

export default defineEventHandler((event) => {
  const flash = getFlash(event)
  const user = getContextUser(event)
  const csrf = issueCsrf(event)
  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout('О нас', CONTENT, { user, flash, csrf })
})
