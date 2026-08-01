import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { AppState } from '@/types'
import { fetchState, saveState } from '@/lib/api'

interface Ctx {
  state: AppState
  update: (updater: (draft: AppState) => AppState) => void
}

const AppStateCtx = createContext<Ctx | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    fetchState().then(setState)
  }, [])

  function update(updater: (draft: AppState) => AppState) {
    setState((prev) => {
      if (!prev) return prev
      const next = updater(prev)
      if (saveTimer.current) clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(() => saveState(next), 250)
      return next
    })
  }

  if (!state) {
    return (
      <div className="flex h-screen items-center justify-center text-muted-foreground">
        Loading mission data…
      </div>
    )
  }

  return <AppStateCtx.Provider value={{ state, update }}>{children}</AppStateCtx.Provider>
}

export function useAppState() {
  const ctx = useContext(AppStateCtx)
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider')
  return ctx
}
