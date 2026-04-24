export type LayoutUser = {
  id: number
  name: string
  role?: string | null
}

type LayoutContext = {
  user?: LayoutUser | null
  flash?: string | null
}

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

function menuLinks() {
  return [
    { href: '/', label: 'Главная' },
    { href: '/about', label: 'О нас' },
    { href: '/contacts', label: 'Контакты' },
    { href: '/articles', label: 'Новости' },
  ]
    .map((link) => `<a href="${link.href}">${link.label}</a>`)
    .join('\n')
}

function userBlock(user?: LayoutUser | null) {
  if (!user) {
    return `<a href="/signin">Регистрация</a> | <a href="/login">Вход</a>`
  }

  const rolePill = user.role ? `<span class="role-pill">${escapeHtml(user.role)}</span>` : ''

  return `
    <span>Привет, ${escapeHtml(user.name)} ${rolePill}</span>
    <form method="POST" action="/logout" class="inline-form">
      <button type="submit">Выход</button>
    </form>
  `
}

function flashBlock(flash?: string | null) {
  if (!flash) return ''
  return `<div class="flash">${escapeHtml(flash)}</div>`
}

export function layout(title: string, content: string, ctx: LayoutContext = {}) {
  const safeTitle = escapeHtml(title)
  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <header>
      <nav>
        ${menuLinks()}
      </nav>
      <div class="auth-block">${userBlock(ctx.user)}</div>
    </header>
    <main>
      ${flashBlock(ctx.flash)}
      ${content}
    </main>
    <footer>
      Ларин Александр Олегович, группа 243-321
    </footer>
  </body>
</html>`
}

export { escapeHtml }
