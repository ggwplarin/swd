import { getArticle } from './articles.repo'
import { sendArticleCreatedEmail } from './mail'

export type JobPayload = {
  articleId: number
}

export type JobHandler = (payload: Record<string, unknown>) => Promise<void>

export const handlers: Record<string, JobHandler> = {
  'send_article_created': async (payload: Record<string, unknown>) => {
    const articleId = Number(payload.articleId)
    if (!Number.isFinite(articleId) || articleId <= 0) {
      return
    }

    const article = getArticle(articleId)
    if (!article) {
      return
    }

    await sendArticleCreatedEmail(article)
  },
}

export async function runHandler(type: string, payload: Record<string, unknown>) {
  const handler = handlers[type]
  if (!handler) {
    throw new Error(`Unknown job type: ${type}`)
  }

  await handler(payload)
}
