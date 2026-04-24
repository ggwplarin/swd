import { getDb } from './db'

type CommentStatus = 'pending' | 'approved' | 'rejected'

export type CommentRecord = {
  id: number
  article_id: number
  user_id: number
  body: string
  status: CommentStatus
  created_at: string
  name?: string
  title?: string
}

export function createComment(input: { articleId: number; userId: number; body: string }) {
  const db = getDb()
  const info = db
    .prepare('INSERT INTO comments (article_id, user_id, body, status) VALUES (?, ?, ?, ?)')
    .run(input.articleId, input.userId, input.body, 'pending')
  return Number(info.lastInsertRowid)
}

export function listApprovedByArticle(articleId: number) {
  const db = getDb()
  return db
    .prepare(
      `SELECT c.id, c.article_id, c.user_id, c.body, c.status, c.created_at, u.name
       FROM comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.article_id = ? AND c.status = 'approved'
       ORDER BY c.id DESC`,
    )
    .all(articleId) as CommentRecord[]
}

export function listPending() {
  const db = getDb()
  return db
    .prepare(
      `SELECT c.id, c.article_id, c.user_id, c.body, c.status, c.created_at, u.name, a.title
       FROM comments c
       JOIN users u ON u.id = c.user_id
       JOIN articles a ON a.id = c.article_id
       WHERE c.status = 'pending'
       ORDER BY c.created_at ASC`,
    )
    .all() as (CommentRecord & { title: string; name: string })[]
}

export function countPending() {
  const db = getDb()
  return db.prepare("SELECT COUNT(*) as count FROM comments WHERE status = 'pending'").get() as {
    count: number
  }
}

export function setStatus(id: number, status: CommentStatus) {
  const db = getDb()
  db.prepare('UPDATE comments SET status = ? WHERE id = ?').run(status, id)
}
