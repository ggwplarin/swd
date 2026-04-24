import { getCookie, setCookie } from 'h3'
import type { H3Event } from 'h3'

export function setFlash(event: H3Event, message: string) {
  setCookie(event, 'flash', encodeURIComponent(message), {
    path: '/',
    httpOnly: false,
    sameSite: 'lax',
    maxAge: 10,
  })
}

export function getFlash(event: H3Event): string | null {
  const raw = getCookie(event, 'flash')
  if (!raw) return null

  setCookie(event, 'flash', '', {
    path: '/',
    maxAge: 0,
  })

  return decodeURIComponent(raw)
}
