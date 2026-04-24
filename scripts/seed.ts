import { randomInt } from 'node:crypto'
import { createArticle } from '../server/utils/articles.repo'

const words = [
  'lorem',
  'ipsum',
  'dolor',
  'sit',
  'amet',
  'consectetur',
  'adipiscing',
  'elit',
  'sed',
  'do',
  'eiusmod',
  'tempor',
  'incididunt',
  'ut',
  'labore',
  'et',
  'dolore',
  'magna',
  'aliqua',
]

const images = {
  previews: ['/images/preview.jpg', '/images/preview_2.jpg'],
  full: ['/images/full.jpeg', '/images/full_2.jpeg'],
}

function pick<T>(items: T[]): T {
  return items[randomInt(0, items.length)]
}

function sentence(count = 8): string {
  return Array.from({ length: count }, () => pick(words)).join(' ')
}

function paragraph(sentences = 3): string {
  return Array.from({ length: sentences }, () => sentence(12)).join('. ') + '.'
}

for (let i = 1; i <= 30; i += 1) {
  createArticle({
    title: `Статья #${i}: ${sentence(3)}`,
    short_desc: sentence(10),
    content: paragraph(6),
    preview_image: pick(images.previews),
    full_image: pick(images.full),
  })
}

console.log('seeded 30 articles')
