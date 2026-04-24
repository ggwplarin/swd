import { defineEventHandler, setHeader } from 'h3'
import { layout } from '../utils/html'

export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'text/html; charset=utf-8')

  return layout({
    title: 'О нас',
    active: '/about',
    content: `
      <h1>О нас</h1>
      <section>
        <p>Данный сайт создан как учебный проект для освоения
        серверного веб-разработки на PHP-фреймворках и его аналогов.</p>
        <p>На страницах приложения будут реализованы новости, регистрация,
        авторизация, роли, модерация комментариев и отправка уведомлений.</p>
      </section>
    `,
  })
})
