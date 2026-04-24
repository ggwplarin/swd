import { defineEventHandler, setHeader } from 'h3'
import { layout } from '../utils/html'

export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'text/html; charset=utf-8')

  return layout({
    title: 'Главная',
    active: '/',
    content: `
      <h1>Добро пожаловать на новостной сайт</h1>
      <p>Это стартовая страница проекта по лабам курса по серверной веб-разработке.</p>
      <p>Скоро здесь будет список новостей.</p>
    `,
  })
})
