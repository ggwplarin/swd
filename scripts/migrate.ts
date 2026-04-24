import Database from 'better-sqlite3'
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const dbPath = path.join(process.cwd(), 'db', 'app.db')
if (!existsSync(path.dirname(dbPath))) {
  mkdirSync(path.dirname(dbPath), { recursive: true })
}

const db = new Database(dbPath)
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS _migrations (
    name TEXT PRIMARY KEY,
    applied_at TEXT DEFAULT (datetime('now'))
  )
`)

const getMigration = db.prepare('SELECT 1 as ok FROM _migrations WHERE name = ? LIMIT 1')
const markMigration = db.prepare('INSERT INTO _migrations(name) VALUES(?)')

const migrationsDir = path.join(process.cwd(), 'db', 'migrations')
const files = readdirSync(migrationsDir).filter((file) => file.endsWith('.sql')).sort()

for (const file of files) {
  const exists = getMigration.get(file)
  if (exists) continue

  const sql = readFileSync(path.join(migrationsDir, file), 'utf8')
  db.exec(sql)
  markMigration.run(file)
  console.log(`applied ${file}`)
}

console.log('migrations complete')
