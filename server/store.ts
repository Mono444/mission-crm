import fs from 'node:fs'
import path from 'node:path'
import type { Client } from '@libsql/client'
import { buildInitialState } from './seed.ts'
import type { AppState } from '../src/types.ts'

const DB_PATH = path.resolve(import.meta.dirname, '../data/db.json')

const tursoUrl = process.env.TURSO_DATABASE_URL
const tursoToken = process.env.TURSO_AUTH_TOKEN

let tursoClient: Client | null = null

async function getTurso(): Promise<Client> {
  if (!tursoClient) {
    const { createClient } = await import('@libsql/client')
    tursoClient = createClient({ url: tursoUrl!, authToken: tursoToken })
    await tursoClient.execute(
      'CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL)',
    )
  }
  return tursoClient
}

export async function readState(): Promise<AppState> {
  if (tursoUrl) {
    const client = await getTurso()
    const result = await client.execute('SELECT data FROM app_state WHERE id = 1')
    if (result.rows.length === 0) {
      const initial = buildInitialState()
      await client.execute({
        sql: 'INSERT INTO app_state (id, data) VALUES (1, ?)',
        args: [JSON.stringify(initial)],
      })
      return initial
    }
    return JSON.parse(result.rows[0].data as string)
  }

  if (!fs.existsSync(DB_PATH)) {
    const initial = buildInitialState()
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2))
    return initial
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
}

export async function writeState(state: AppState): Promise<void> {
  if (tursoUrl) {
    const client = await getTurso()
    await client.execute({
      sql: 'INSERT INTO app_state (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data',
      args: [JSON.stringify(state)],
    })
    return
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2))
}
