import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { DailyPriorities } from './DailyPriorities'
import { useAppState } from '@/state/AppStateContext'
import { daysBetween, todayISO } from '@/lib/date'

export function Layout() {
  const { state } = useAppState()
  const elapsed = daysBetween(state.missionStartDate, todayISO())
  const remaining = state.missionLengthDays - elapsed

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b px-6 py-3">
          <div className="text-sm text-muted-foreground">
            Day {Math.max(elapsed, 0)} of {state.missionLengthDays} ·{' '}
            <span className="font-medium text-foreground">{Math.max(remaining, 0)} days remaining</span>
          </div>
          <DailyPriorities />
        </header>
        <main className="flex-1 overflow-y-auto px-6 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
