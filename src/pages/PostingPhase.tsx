import { useAppState } from '@/state/AppStateContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { daysBetween, formatDate, todayISO } from '@/lib/date'
import type { DailyPostLog } from '@/types'

export function PostingPhase() {
  const { state, update } = useAppState()
  const pp = state.postingPhase
  const today = todayISO()
  const daysInPhase1 = daysBetween(pp.phase1StartDate, today)
  const eligible = daysInPhase1 >= 7

  function setPhase(phase: 1 | 2) {
    update((d) => ({
      ...d,
      postingPhase: {
        ...d.postingPhase,
        phase,
        phase1StartDate: phase === 1 ? today : d.postingPhase.phase1StartDate,
      },
    }))
  }

  function upsertLog(pageId: string, fields: Partial<DailyPostLog>) {
    update((d) => {
      const logs = d.postingPhase.dailyLogs
      const existing = logs.find((l) => l.pageId === pageId && l.date === today)
      const nextLogs = existing
        ? logs.map((l) => (l === existing ? { ...l, ...fields } : l))
        : [...logs, { id: crypto.randomUUID(), pageId, date: today, posted: false, ...fields }]
      return { ...d, postingPhase: { ...d.postingPhase, dailyLogs: nextLogs } }
    })
  }

  function setScheduled(pageId: string, date: string) {
    update((d) => {
      const rest = d.postingPhase.scheduledThrough.filter((s) => s.pageId !== pageId)
      return {
        ...d,
        postingPhase: { ...d.postingPhase, scheduledThrough: [...rest, { pageId, date }] },
      }
    })
  }

  const recentLogs = [...pp.dailyLogs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20)

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-xl font-semibold">Posting Phase Tracker</h1>

      <Card>
        <CardHeader>
          <CardTitle>Phase</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            <Button variant={pp.phase === 1 ? 'default' : 'outline'} onClick={() => setPhase(1)}>
              Phase 1 — Manual
            </Button>
            <Button variant={pp.phase === 2 ? 'default' : 'outline'} onClick={() => setPhase(2)}>
              Phase 2 — Automated
            </Button>
          </div>
          <div className="text-sm text-muted-foreground">
            In Phase 1 since {formatDate(pp.phase1StartDate)} ({daysInPhase1} days).{' '}
            {eligible ? (
              <Badge variant="default">Eligible to switch to Phase 2</Badge>
            ) : (
              <Badge variant="secondary">Eligible in {7 - daysInPhase1} day(s) (min. 7-10 day rule)</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {pp.phase === 1 ? (
        <Card>
          <CardHeader>
            <CardTitle>Today's Checklist — {formatDate(today)}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {state.themePages.map((page) => {
              const log = pp.dailyLogs.find((l) => l.pageId === page.id && l.date === today)
              return (
                <div key={page.id} className="grid grid-cols-2 items-center gap-2 rounded-md border p-2.5 sm:grid-cols-[1fr_auto_100px_1fr]">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: page.color }} />
                    <span className="text-sm font-medium">{page.name}</span>
                  </div>
                  <div className="flex items-center justify-end gap-2 sm:justify-start">
                    <span className="text-xs text-muted-foreground">Posted?</span>
                    <Switch
                      checked={log?.posted ?? false}
                      onCheckedChange={(v) => upsertLog(page.id, { posted: v })}
                    />
                  </div>
                  <Input
                    type="number"
                    placeholder="Reach"
                    value={log?.reach ?? ''}
                    onChange={(e) => upsertLog(page.id, { reach: Number(e.target.value) || undefined })}
                  />
                  <Input
                    placeholder="Notes / shadowban flags"
                    value={log?.notes ?? ''}
                    onChange={(e) => upsertLog(page.id, { notes: e.target.value })}
                  />
                </div>
              )
            })}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Content Scheduled Through</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {state.themePages.map((page) => {
              const sched = pp.scheduledThrough.find((s) => s.pageId === page.id)
              return (
                <div key={page.id} className="flex items-center justify-between gap-3 rounded-md border p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: page.color }} />
                    <span className="text-sm font-medium">{page.name}</span>
                  </div>
                  <Input
                    type="date"
                    value={sched?.date ?? ''}
                    onChange={(e) => setScheduled(page.id, e.target.value)}
                    className="w-44"
                  />
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}

      {recentLogs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Log History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-64 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="pb-1">Date</th>
                    <th className="pb-1">Page</th>
                    <th className="pb-1">Posted</th>
                    <th className="pb-1">Reach</th>
                    <th className="pb-1">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLogs.map((l) => (
                    <tr key={l.id} className="border-t">
                      <td className="py-1.5">{formatDate(l.date)}</td>
                      <td className="py-1.5">{state.themePages.find((p) => p.id === l.pageId)?.name}</td>
                      <td className="py-1.5">{l.posted ? 'Y' : 'N'}</td>
                      <td className="py-1.5">{l.reach ?? '—'}</td>
                      <td className="py-1.5 text-muted-foreground">{l.notes ?? ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
