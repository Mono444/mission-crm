import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { DailyPriorities } from './DailyPriorities'
import { useAppState } from '@/state/AppStateContext'
import { daysBetween, todayISO } from '@/lib/date'

export function Layout() {
  const { state } = useAppState()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const elapsed = daysBetween(state.missionStartDate, todayISO())
  const remaining = state.missionLengthDays - elapsed

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between gap-2 border-b px-3 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button onClick={() => setSidebarOpen(true)} className="shrink-0 text-muted-foreground md:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <div className="truncate text-xs text-muted-foreground sm:text-sm">
              Day {Math.max(elapsed, 0)} of {state.missionLengthDays} ·{' '}
              <span className="font-medium text-foreground">{Math.max(remaining, 0)} left</span>
            </div>
          </div>
          <DailyPriorities />
        </header>
        <main className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
