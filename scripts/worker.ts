import { getDb } from '../server/utils/db'
import { runHandler } from '../server/utils/jobs'

type JobRow = {
  id: number
  type: string
  payload: string
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function tick() {
  const db = getDb()
  const job = db.prepare("SELECT id, type, payload FROM jobs WHERE status = 'pending' ORDER BY id ASC LIMIT 1").get() as JobRow | undefined

  if (!job) {
    return false
  }

  try {
    await runHandler(job.type, JSON.parse(job.payload) as Record<string, unknown>)
    db.prepare("UPDATE jobs SET status = 'done' WHERE id = ?").run(job.id)
  } catch (error) {
    db
      .prepare('UPDATE jobs SET status = ?, last_error = ? WHERE id = ?')
      .run('failed', String((error as Error).message || error), job.id)
  }

  return true
}

;(async () => {
  while (true) {
    const done = await tick()
    if (!done) {
      await sleep(1000)
    }
  }
})()
