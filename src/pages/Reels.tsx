import { useMemo, useState } from 'react'
import { useAppState } from '@/state/AppStateContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ReelForm, ReelTable, type ReelRow } from '@/components/shared/ReelLog'
import { todayISO } from '@/lib/date'
import type { PostLogEntry } from '@/types'

export function Reels() {
  const { state, update } = useAppState()
  const [filterPage, setFilterPage] = useState('all')
  const today = todayISO()

  const pageOptions = state.themePages.map((p) => ({ value: p.id, label: p.name, color: p.color }))

  const allRows: ReelRow[] = useMemo(
    () =>
      state.themePages
        .flatMap((p) => p.posts.map((post) => ({ ...post, pageId: p.id, pageName: p.name, pageColor: p.color })))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.themePages],
  )

  const visibleRows = filterPage === 'all' ? allRows : allRows.filter((r) => r.pageId === filterPage)

  function addReel(pageId: string | null, entry: PostLogEntry) {
    if (!pageId) return
    update((d) => ({
      ...d,
      themePages: d.themePages.map((p) => (p.id === pageId ? { ...p, posts: [entry, ...p.posts] } : p)),
    }))
  }

  function deleteReel(row: ReelRow) {
    update((d) => ({
      ...d,
      themePages: d.themePages.map((p) =>
        p.id === row.pageId ? { ...p, posts: p.posts.filter((post) => post.id !== row.id) } : p,
      ),
    }))
  }

  const dailyReport = state.themePages.map((p) => ({
    page: p,
    postedToday: p.posts.filter((post) => post.date === today).length,
  }))
  const totalPostedToday = dailyReport.reduce((sum, r) => sum + r.postedToday, 0)
  const totalTargetToday = state.themePages.reduce((sum, p) => sum + p.dailyPostTarget, 0)

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Reels — Daily Performance Report</h1>

      <Card>
        <CardHeader>
          <CardTitle>
            Today · {totalPostedToday} / {totalTargetToday} posted
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {dailyReport.map(({ page, postedToday }) => (
            <div key={page.id} className="flex items-center justify-between rounded-md border p-2.5">
              <span className="flex items-center gap-2 text-sm font-medium">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: page.color }} />
                {page.name}
              </span>
              <Badge variant={postedToday >= page.dailyPostTarget ? 'default' : 'secondary'}>
                {postedToday} / {page.dailyPostTarget}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Log a Reel</CardTitle>
        </CardHeader>
        <CardContent>
          <ReelForm onSubmit={addReel} pageOptions={pageOptions} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All Reels</CardTitle>
          <Select
            value={filterPage}
            onValueChange={(v) => setFilterPage(String(v ?? 'all'))}
            items={{ all: 'All pages', ...Object.fromEntries(pageOptions.map((o) => [o.value, o.label])) }}
          >
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All pages</SelectItem>
              {pageOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <ReelTable rows={visibleRows} onDelete={deleteReel} />
        </CardContent>
      </Card>
    </div>
  )
}
