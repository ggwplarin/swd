export type LayoutUser = {
  id: number
  name: string
  role?: string | null
}

type LayoutContext = {
  user?: LayoutUser | null
  flash?: string | null
  csrf?: string | null
  pendingCount?: number
}

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

function menuLinks(user?: LayoutUser | null, pendingCount?: number) {
  const links = [
    { href: '/', label: 'Главная' },
    { href: '/about', label: 'О нас' },
    { href: '/contacts', label: 'Контакты' },
    { href: '/articles', label: 'Новости' },
  ]

  if (user?.role === 'moderator') {
    const badge = Number(pendingCount) > 0 ? ` <span class="badge">${pendingCount}</span>` : ''
    links.push({ href: '/moderation/comments', label: `Модерация${badge}` })
  }

  return links.map((link) => `<a href="${link.href}">${link.label}</a>`).join('\n')
}

function userBlock(user: LayoutUser | null | undefined, csrf?: string | null) {
  if (!user) {
    return `<a href="/signin">Регистрация</a> | <a href="/login">Вход</a>`
  }

  const rolePill = user.role ? `<span class="role-pill">${escapeHtml(user.role)}</span>` : ''
  const csrfInput = csrf ? `<input type="hidden" name="_csrf" value="${csrf}" />` : ''

  return `
    <span>Привет, ${escapeHtml(user.name)} ${rolePill}</span>
    <form method="POST" action="/logout" class="inline-form">
      ${csrfInput}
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
        ${menuLinks(ctx.user, ctx.pendingCount)}
      </nav>
      <div class="auth-block">${userBlock(ctx.user, ctx.csrf)}</div>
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
