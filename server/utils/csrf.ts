import { getCookie, setCookie } from 'h3'
import { randomUUID } from 'node:crypto'
import type { H3Event } from 'h3'

export function issueCsrf(event: H3Event) {
  const existing = getCookie(event, 'csrf')
  if (existing) {
    return existing
  }

  const token = `${randomUUID()}${randomUUID()}`
  setCookie(event, 'csrf', token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
  })

  return token
}

export function checkCsrf(event: H3Event, submitted?: string | string[] | null): boolean {
  const expected = getCookie(event, 'csrf')
  return !!expected && !!submitted && expected === submitted
}
