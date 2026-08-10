import { useState } from 'react'
import type { FollowerEntry } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatDate, todayISO } from '@/lib/date'
import { Check, Pencil, Trash2, X } from 'lucide-react'

// Newest-date first, keeping each entry's index in the original array so edits
// and deletes can target the right one regardless of display order.
function sortedWithIndex(entries: FollowerEntry[]) {
  return entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => b.entry.date.localeCompare(a.entry.date) || b.index - a.index)
}

export function latestCount(entries: FollowerEntry[]): number {
  if (entries.length === 0) return 0
  return sortedWithIndex(entries)[0].entry.count
}

export function FollowerHistory({
  entries,
  onChange,
}: {
  entries: FollowerEntry[]
  onChange: (next: FollowerEntry[]) => void
}) {
  const [date, setDate] = useState(todayISO())
  const [count, setCount] = useState('')
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editValue, setEditValue] = useState('')

  const sorted = sortedWithIndex(entries)
  const oldest = sorted[sorted.length - 1]
  const growth = oldest ? latestCount(entries) - oldest.entry.count : 0

  function add() {
    if (count === '') return
    onChange([...entries, { date, count: Number(count), source: 'manual' }])
    setCount('')
  }

  function saveEdit(index: number) {
    if (editValue !== '') {
      onChange(entries.map((e, i) => (i === index ? { ...e, count: Number(editValue) } : e)))
    }
    setEditingIndex(null)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-semibold">{latestCount(entries).toLocaleString()}</span>
        <span className="text-sm text-muted-foreground">
          followers {growth !== 0 && `(${growth > 0 ? '+' : ''}${growth} since start)`}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <Input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-40 flex-1 min-w-[140px]"
        />
        <Input
          type="number"
          placeholder="Count"
          value={count}
          onChange={(e) => setCount(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          className="w-32"
        />
        <Button size="sm" onClick={add}>
          Log
        </Button>
      </div>
      {sorted.length > 0 && (
        <div className="max-h-56 overflow-y-auto rounded-md border">
          <table className="w-full text-sm">
            <tbody>
              {sorted.map(({ entry, index }) => (
                <tr key={index} className="group border-b last:border-0">
                  <td className="px-3 py-1.5 text-muted-foreground">
                    {formatDate(entry.date)}
                    {entry.source === 'apify' && (
                      <span className="ml-1.5 text-[10px] uppercase text-primary">auto</span>
                    )}
                  </td>
                  <td className="px-3 py-1.5 text-right font-medium">
                    {editingIndex === index ? (
                      <Input
                        type="number"
                        autoFocus
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(index)
                          if (e.key === 'Escape') setEditingIndex(null)
                        }}
                        className="h-7 w-28 text-right"
                      />
                    ) : (
                      entry.count.toLocaleString()
                    )}
                  </td>
                  <td className="w-20 px-3 py-1.5">
                    <div className="flex justify-end gap-1">
                      {editingIndex === index ? (
                        <>
                          <button
                            onClick={() => saveEdit(index)}
                            className="text-muted-foreground hover:text-foreground"
                            aria-label="Save"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setEditingIndex(null)}
                            className="text-muted-foreground hover:text-foreground"
                            aria-label="Cancel"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              setEditingIndex(index)
                              setEditValue(String(entry.count))
                            }}
                            className="text-muted-foreground hover:text-foreground"
                            aria-label="Edit entry"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => onChange(entries.filter((_, i) => i !== index))}
                            className="text-muted-foreground hover:text-destructive"
                            aria-label="Delete entry"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
