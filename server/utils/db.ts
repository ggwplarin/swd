import Database from 'better-sqlite3'
import path from 'node:path'

let _db: Database.Database | null = null

export function getDb() {
  if (_db) {
    return _db
  }

  const db = new Database(path.join(process.cwd(), 'db', 'app.db'))
  db.pragma('foreign_keys = ON')
  _db = db
  return db
}

export type DbResult<T = Record<string, unknown>> = T
