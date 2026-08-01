import type { AppState } from '@/types'

export async function fetchState(): Promise<AppState> {
  const res = await fetch('/api/state')
  return res.json()
}

export async function saveState(state: AppState): Promise<void> {
  await fetch('/api/state', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  })
}
