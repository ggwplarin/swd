import { defineEventHandler, getRequestHeader } from 'h3'
import { layout } from '../utils/html'
import { issueCsrf } from '../utils/csrf'
import { getFlash } from '../utils/flash'
import { getContextUser } from '../utils/auth'

export default defineEventHandler((event) => {
  const flash = getFlash(event)
  const user = getContextUser(event)
  const csrf = issueCsrf(event)
  const accept = getRequestHeader(event, 'accept') || ''

  if (accept.includes('json')) {
    return { ok: false, message: 'Use HTML form to signin' }
  }

  const content = `
    <h1>Регистрация</h1>
    <form method="POST" action="/signin">
      <input type="hidden" name="_csrf" value="${csrf}" />
      <input name="name" placeholder="Имя" />
      <input name="email" type="email" placeholder="Email" />
      <input name="password" type="password" placeholder="Пароль" />
      <button>Зарегистрироваться</button>
    </form>
    <p>Уже есть аккаунт? <a href="/login">Войти</a></p>
  `

  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout('Регистрация', content, { user, flash, csrf })
})
