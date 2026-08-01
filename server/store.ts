import fs from 'node:fs'
import path from 'node:path'
import { buildInitialState } from './seed.ts'
import type { AppState } from '../src/types.ts'

const DB_PATH = path.resolve(import.meta.dirname, '../data/db.json')

export function readState(): AppState {
  if (!fs.existsSync(DB_PATH)) {
    const initial = buildInitialState()
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2))
    return initial
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
}

export function writeState(state: AppState): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2))
}
