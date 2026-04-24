export type RegisterInput = {
  name?: string
  email?: string
  password?: string
}

export type ValidationErrors = Record<string, string>

export function validateRegister(input: RegisterInput): ValidationErrors {
  const errors: ValidationErrors = {}
  const name = (input.name ?? '').trim()
  const email = (input.email ?? '').trim().toLowerCase()
  const password = input.password ?? ''

  if (!name || name.length < 2) {
    errors.name = 'Имя минимум 2 символа'
  }

  if (!email || !/^.+@.+\..+$/.test(email)) {
    errors.email = 'Некорректный email'
  }

  if (!password || password.length < 6) {
    errors.password = 'Пароль минимум 6 символов'
  }

  return errors
}
