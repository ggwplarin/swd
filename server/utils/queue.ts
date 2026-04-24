import { getDb } from './db'
import { runHandler } from './jobs'

export function dispatch(type: string, payload: Record<string, unknown>) {
  const db = getDb()

  if (process.env.QUEUE_DRIVER !== 'db') {
    void runHandler(type, payload)
    return
  }

  db.prepare('INSERT INTO jobs (type, payload) VALUES (?, ?)').run(type, JSON.stringify(payload))
}
