import nodemailer from 'nodemailer'

export type ArticleMailPayload = {
  id: number
  title: string
  short_desc: string
}

function getTransport() {
  if (!process.env.MAIL_HOST) {
    return null
  }

  return nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT || 465),
    secure: Number(process.env.MAIL_PORT || 465) === 465,
    auth: {
      user: process.env.MAIL_USERNAME,
      pass: process.env.MAIL_PASSWORD,
    },
  })
}

export async function sendArticleCreatedEmail(article: ArticleMailPayload) {
  const driver = process.env.MAIL_DRIVER
  const appUrl = process.env.APP_URL ?? 'http://localhost:3000'

  const html = `
    <h2>Новая статья добавлена</h2>
    <p><b>${article.title}</b></p>
    <p>${article.short_desc}</p>
    <p><a href="${appUrl}/articles/${article.id}">Открыть</a></p>
  `

  if (driver === 'log' || !process.env.MAIL_HOST) {
    console.log('[mail/log]', {
      to: process.env.MAIL_TO_MODERATOR,
      from: `${process.env.MAIL_FROM_NAME} <${process.env.MAIL_FROM}>`,
      subject: `Новая статья: ${article.title}`,
      html,
    })
    return
  }

  const tx = getTransport()
  if (!tx) {
    return
  }

  await tx.sendMail({
    from: `${process.env.MAIL_FROM_NAME} <${process.env.MAIL_FROM}>`,
    to: process.env.MAIL_TO_MODERATOR,
    subject: `Новая статья: ${article.title}`,
    html,
  })
}
