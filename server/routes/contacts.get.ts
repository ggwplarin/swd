import { defineEventHandler, setHeader } from 'h3'
import { layout } from '../utils/html'

export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'text/html; charset=utf-8')

  const contacts = [
    { title: 'Email', value: 'larin.alex@gmail.com' },
    { title: 'Телефон', value: '+7 (495) 000-00-00' },
    { title: 'Адрес', value: 'Москва, Россия' },
    { title: 'Группа', value: '243-321' },
    { title: 'Кафедра', value: 'СВР' },
  ]

  const rows = contacts
    .map(
      (c) => `<li><strong>${c.title}:</strong> ${c.value}</li>`,
    )
    .join('')

  return layout({
    title: 'Контакты',
    active: '/contacts',
    content: `
      <h1>Контакты</h1>
      <ul>
        ${rows}
      </ul>
    `,
  })
})
