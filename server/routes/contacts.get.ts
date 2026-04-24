import { defineEventHandler } from 'h3'
import { layout } from '../utils/html'
import { getContextUser } from '../utils/auth'
import { getFlash } from '../utils/flash'
import { issueCsrf } from '../utils/csrf'

const contacts = [
  { type: 'Email', value: 'larin@example.com' },
  { type: 'Телефон', value: '+7 (900) 000-00-00' },
  { type: 'Telegram', value: '@larin' },
  { type: 'Адрес', value: 'г. Москва' },
]

const content = `
  <h1>Контакты</h1>
  <ul>${contacts.map((c) => `<li><strong>${c.type}:</strong> ${c.value}</li>`).join('')}</ul>
`

export default defineEventHandler((event) => {
  const flash = getFlash(event)
  const user = getContextUser(event)
  const csrf = issueCsrf(event)
  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout('Контакты', content, { user, flash, csrf })
})
