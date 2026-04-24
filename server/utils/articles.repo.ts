import { getDb } from './db'

export type Article = {
  id: number
  title: string
  short_desc: string
  content: string
  preview_image: string
  full_image: string
  created_at: string
  updated_at: string
}

export function listArticles() {
  const db = getDb()
  return db
    .prepare(
      'SELECT id, title, short_desc, content, preview_image, full_image, created_at, updated_at FROM articles ORDER BY id DESC',
    )
    .all() as Article[]
}

export function getArticle(id: number): Article | null {
  const db = getDb()
  return (db.prepare('SELECT * FROM articles WHERE id = ?').get(id) as Article | undefined) ?? null
}

export function createArticle(data: {
  title: string
  short_desc: string
  content: string
  preview_image: string
  full_image: string
}) {
  const db = getDb()
  const stmt = db.prepare(
    `INSERT INTO articles (title, short_desc, content, preview_image, full_image)
     VALUES (@title, @short_desc, @content, @preview_image, @full_image)`,
  )

  const info = stmt.run(data)
  return Number(info.lastInsertRowid)
}

export function updateArticle(
  id: number,
  data: {
    title: string
    short_desc: string
    content: string
    preview_image: string
    full_image: string
  },
) {
  const db = getDb()
  const stmt = db.prepare(
    `UPDATE articles
     SET title = @title,
         short_desc = @short_desc,
         content = @content,
         preview_image = @preview_image,
         full_image = @full_image,
         updated_at = datetime('now')
     WHERE id = @id`,
  )

  return stmt.run({ ...data, id })
}

export function deleteArticle(id: number) {
  const db = getDb()
  const stmt = db.prepare('DELETE FROM articles WHERE id = ?')
  return stmt.run(id)
}
