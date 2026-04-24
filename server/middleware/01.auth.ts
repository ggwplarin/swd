import { defineEventHandler, getCookie } from 'h3'
import { getSessionBySid } from '../utils/auth'

export default defineEventHandler((event) => {
  const sid = getCookie(event, 'sid')
  if (!sid) {
    return
  }

  const found = getSessionBySid(sid)
  if (!found) {
    return
  }

  event.context.user = found.user
})
