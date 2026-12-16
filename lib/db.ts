import { PrismaClient } from '@/app/generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import path from 'path'

function createClient() {
  const dbPath = path.join(process.cwd(), 'dev.db')
  const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` })
  return new PrismaClient({ adapter } as never)
}

declare global {
  // eslint-disable-next-line no-var
  var __db: ReturnType<typeof createClient> | undefined
}

export const db = globalThis.__db ?? createClient()
if (process.env.NODE_ENV !== 'production') globalThis.__db = db
