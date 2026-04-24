import { defineEventHandler } from 'h3'
import { layout } from '../utils/html'
import { getContextUser } from '../utils/auth'
import { getFlash } from '../utils/flash'
import { issueCsrf } from '../utils/csrf'

export default defineEventHandler((event) => {
  const flash = getFlash(event)
  const user = getContextUser(event)
  const csrf = issueCsrf(event)

  const content = `
    <h1>Вход</h1>
    <form method="POST" action="/login">
      <input type="hidden" name="_csrf" value="${csrf}" />
      <input name="email" type="email" placeholder="Email" />
      <input name="password" type="password" placeholder="Пароль" />
      <button>Войти</button>
    </form>
    <p>Нет аккаунта? <a href="/signin">Зарегистрироваться</a></p>
  `

  event.node.res.setHeader('content-type', 'text/html; charset=utf-8')
  return layout('Вход', content, { user, flash, csrf })
})
