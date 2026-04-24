const esc = (value: unknown) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;')

function navLink(href: string, label: string, active?: string) {
  const isActive = active === href ? ' class="active"' : ''
  return `<a href="${href}"${isActive}>${esc(label)}</a>`
}

export function layout(options: {
  title: string
  active?: string
  content: string
}) {
  const footer = 'Ларин Александр Олегович, группа 243-321'

  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(options.title)}</title>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <header>
      <nav>
        ${navLink('/', 'Главная', options.active)}
        ${navLink('/about', 'О нас', options.active)}
        ${navLink('/contacts', 'Контакты', options.active)}
      </nav>
    </header>
    <main>
      ${options.content}
    </main>
    <footer>
      ${esc(footer)}
    </footer>
  </body>
</html>`
}
