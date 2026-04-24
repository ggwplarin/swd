import type { H3Event } from 'h3'
import { getCookie } from 'h3'

export type AuthUser = {
  id: number
  name: string
  email: string
  role?: string | null
}

export function getContextUser(event: H3Event): AuthUser | null {
  const raw = getCookie(event, 'app_user')
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as AuthUser
    if (!parsed?.id || !parsed?.name) return null
    return parsed
  } catch {
    return null
  }
}
