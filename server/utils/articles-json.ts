import path from 'node:path'
import { readFile } from 'node:fs/promises'

export type PublicArticle = {
  date: string
  name: string
  preview_image: string
  full_image: string
  shortDesc?: string
  desc: string
}

let cache: PublicArticle[] | null = null

export async function getArticles(): Promise<PublicArticle[]> {
  if (cache) return cache

  const file = path.join(process.cwd(), 'public', 'data', 'articles.json')
  const raw = await readFile(file, 'utf8')
  const parsed = JSON.parse(raw) as PublicArticle[]

  cache = parsed
  return parsed
}

export async function getArticleById(id: number): Promise<PublicArticle | null> {
  const articles = await getArticles()
  return articles[id] ?? null
}
