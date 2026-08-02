import { useState } from 'react'
import type { FollowerEntry } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatDate, todayISO } from '@/lib/date'

// Newest-date first; entries sharing a date keep insertion order reversed,
// since later log calls always append to the end of the array.
function sortDesc(entries: FollowerEntry[]): FollowerEntry[] {
  return entries
    .map((e, i) => ({ e, i }))
    .sort((a, b) => b.e.date.localeCompare(a.e.date) || b.i - a.i)
    .map(({ e }) => e)
}

export function latestCount(entries: FollowerEntry[]): number {
  if (entries.length === 0) return 0
  return sortDesc(entries)[0].count
}

export function FollowerHistory({
  entries,
  onAdd,
}: {
  entries: FollowerEntry[]
  onAdd: (entry: FollowerEntry) => void
}) {
  const [date, setDate] = useState(todayISO())
  const [count, setCount] = useState('')
  const sorted = sortDesc(entries)
  const first = sorted[sorted.length - 1]
  const growth = first ? latestCount(entries) - first.count : 0

  return (
    <div className="space-y-3">
      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-semibold">{latestCount(entries).toLocaleString()}</span>
        <span className="text-sm text-muted-foreground">
          followers {growth !== 0 && `(${growth > 0 ? '+' : ''}${growth} since start)`}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-40 flex-1 min-w-[140px]" />
        <Input
          type="number"
          placeholder="Count"
          value={count}
          onChange={(e) => setCount(e.target.value)}
          className="w-32"
        />
        <Button
          size="sm"
          onClick={() => {
            if (count === '') return
            onAdd({ date, count: Number(count), source: 'manual' })
            setCount('')
          }}
        >
          Log
        </Button>
      </div>
      {sorted.length > 0 && (
        <div className="max-h-40 overflow-y-auto rounded-md border">
          <table className="w-full text-sm">
            <tbody>
              {sorted.map((e, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="px-3 py-1.5 text-muted-foreground">
                    {formatDate(e.date)}
                    {e.source === 'apify' && <span className="ml-1.5 text-[10px] uppercase text-primary">auto</span>}
                  </td>
                  <td className="px-3 py-1.5 text-right font-medium">{e.count.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
