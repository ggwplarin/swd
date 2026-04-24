import {
  defineEventHandler,
  readBody,
  createError,
  setResponseStatus,
} from 'h3'
import { checkCsrf } from '../utils/csrf'
import { validateRegister } from '../utils/validation'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) as Record<string, string>
  const csrf = body._csrf

  if (!checkCsrf(event, csrf)) {
    throw createError({ statusCode: 419, statusMessage: 'Invalid CSRF token' })
  }

  const errors = validateRegister(body)
  if (Object.keys(errors).length > 0) {
    setResponseStatus(event, 422)
    return { ok: false, errors }
  }

  return {
    ok: true,
    data: {
      name: body.name ?? '',
      email: body.email ?? '',
      password: body.password ?? '',
    },
  }
})
