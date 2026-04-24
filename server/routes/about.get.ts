import { defineEventHandler } from 'h3'
import { layout } from '../utils/html'
import { getContextUser } from '../utils/auth'
import { getFlash } from '../utils/flash'
import { issueCsrf } from '../utils/csrf'

const CONTENT = `
  <h1>О нас</h1>
  <p>Простой учебный проект: серверные роуты Nuxt + сырой HTML.</p>
  <p>Цель: реализовать эквивалентную функциональность Laravel-задач.</p>
`

export default defineEventHandler((event) => {
  const flash = getFlash(event)
  const user = getContextUser(event)
  const csrf = issueCsrf(event)
  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout('О нас', CONTENT, { user, flash, csrf })
})
