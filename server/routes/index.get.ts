import { defineEventHandler, getHeader } from 'h3'
import { layout } from '../utils/html'
import { getFlash } from '../utils/flash'
import { getContextUser } from '../utils/auth'

const WELCOME = `
  <h1>Добро пожаловать</h1>
  <p>Учебный проект на Nuxt Server Routes без SPA.</p>
`

export default defineEventHandler(async (event) => {
  const flash = getFlash(event)
  const user = getContextUser(event)
  const accept = getHeader(event, 'accept') || ''

  if (accept.includes('json')) {
    return { ok: true, page: 'index', user: user?.name ?? null }
  }

  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout('Главная', WELCOME, { user, flash })
})
