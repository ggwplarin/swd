export type RegisterInput = {
  name?: string
  email?: string
  password?: string
}

export type ArticleInput = {
  title?: string
  short_desc?: string
  content?: string
  preview_image?: string
  full_image?: string
}

export type CommentInput = {
  body?: string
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

export function validateArticle(input: ArticleInput): ValidationErrors {
  const errors: ValidationErrors = {}

  if (!input.title || input.title.trim().length < 3) {
    errors.title = 'Минимум 3 символа'
  }

  if (!input.content || input.content.trim().length < 10) {
    errors.content = 'Минимум 10 символов'
  }

  if (!input.preview_image || input.preview_image.trim().length < 3) {
    errors.preview_image = 'Поле обязательно'
  }

  if (!input.full_image || input.full_image.trim().length < 3) {
    errors.full_image = 'Поле обязательно'
  }

  return errors
}

export function validateComment(input: CommentInput): ValidationErrors {
  const errors: ValidationErrors = {}

  if (!input.body || input.body.trim().length < 2) {
    errors.body = 'Минимум 2 символа'
  } else if (input.body.length > 2000) {
    errors.body = 'Максимум 2000 символов'
  }

  return errors
}
