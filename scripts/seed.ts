import { randomInt } from 'node:crypto'
import { createArticle } from '../server/utils/articles.repo'
import { getDb } from '../server/utils/db'
import { getUserByEmail, hashPassword } from '../server/utils/auth'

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

async function ensureRolesAndAdmin() {
  const db = getDb()
  db.prepare("INSERT OR IGNORE INTO roles(name) VALUES ('moderator'), ('reader')").run()

  const adminEmail = process.env.ADMIN_EMAIL
  const adminPass = process.env.ADMIN_PASSWORD

  if (!adminEmail || !adminPass) {
    return
  }

  const adminExists = getUserByEmail(adminEmail)
  if (!adminExists) {
    const hash = await hashPassword(adminPass)
    const mod = db.prepare('SELECT id FROM roles WHERE name = ?').get('moderator') as
      | { id: number }
      | undefined

    const modRoleId = mod?.id
    if (!modRoleId) {
      throw new Error('moderator role missing')
    }

    db.prepare('INSERT INTO users (name, email, password_hash, role_id) VALUES (?, ?, ?, ?)').run(
      'Admin',
      adminEmail,
      hash,
      modRoleId,
    )

    console.log('admin seeded')
  }
}

;(async () => {
  for (let i = 1; i <= 30; i += 1) {
    createArticle({
      title: `Статья #${i}: ${sentence(3)}`,
      short_desc: sentence(10),
      content: paragraph(6),
      preview_image: pick(images.previews),
      full_image: pick(images.full),
    })
  }

  await ensureRolesAndAdmin()
  console.log('seeded data')
})()
