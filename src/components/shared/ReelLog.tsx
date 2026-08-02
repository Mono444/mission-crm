import { useState } from 'react'
import type { PostLogEntry } from '@/types'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatDate, todayISO } from '@/lib/date'
import { Plus } from 'lucide-react'

export interface PageOption {
  value: string
  label: string
  color: string
}

export interface ReelRow extends PostLogEntry {
  pageName?: string
  pageColor?: string
}

const METRIC_FIELDS: { key: keyof PostLogEntry; label: string }[] = [
  { key: 'reach', label: 'Views' },
  { key: 'likes', label: 'Likes' },
  { key: 'comments', label: 'Comments' },
  { key: 'shares', label: 'Shares' },
  { key: 'saves', label: 'Saves' },
]

export function ReelForm({
  onSubmit,
  pageOptions,
}: {
  onSubmit: (pageId: string | null, entry: PostLogEntry) => void
  pageOptions?: PageOption[]
}) {
  const [pageId, setPageId] = useState(pageOptions?.[0]?.value ?? '')
  const [date, setDate] = useState(todayISO())
  const [description, setDescription] = useState('')
  const [metrics, setMetrics] = useState<Record<string, string>>({})
  const [link, setLink] = useState('')

  function submit() {
    if (!description.trim()) return
    if (pageOptions && !pageId) return
    const entry: PostLogEntry = {
      id: crypto.randomUUID(),
      date,
      description: description.trim(),
      link: link || undefined,
      reach: metrics.reach ? Number(metrics.reach) : undefined,
      likes: metrics.likes ? Number(metrics.likes) : undefined,
      comments: metrics.comments ? Number(metrics.comments) : undefined,
      shares: metrics.shares ? Number(metrics.shares) : undefined,
      saves: metrics.saves ? Number(metrics.saves) : undefined,
    }
    onSubmit(pageOptions ? pageId : null, entry)
    setDescription('')
    setMetrics({})
    setLink('')
  }

  return (
    <div className="space-y-2 rounded-md border p-3">
      <div className="grid gap-2 sm:grid-cols-2">
        {pageOptions && (
          <Select
            value={pageId}
            onValueChange={(v) => setPageId(String(v ?? ''))}
            items={Object.fromEntries(pageOptions.map((o) => [o.value, o.label]))}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Page" />
            </SelectTrigger>
            <SelectContent>
              {pageOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <Input
        placeholder="Reel title / description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {METRIC_FIELDS.map(({ key, label }) => (
          <Input
            key={key}
            type="number"
            placeholder={label}
            value={metrics[key] ?? ''}
            onChange={(e) => setMetrics((m) => ({ ...m, [key]: e.target.value }))}
          />
        ))}
      </div>
      <div className="flex gap-2">
        <Input placeholder="Link (optional)" value={link} onChange={(e) => setLink(e.target.value)} />
        <Button onClick={submit}>
          <Plus className="mr-1 h-4 w-4" /> Log Reel
        </Button>
      </div>
    </div>
  )
}

export function ReelTable({ rows }: { rows: ReelRow[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">No reels logged yet.</p>
  }

  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-2.5 py-1.5">Date</th>
            {rows.some((r) => r.pageName) && <th className="px-2.5 py-1.5">Page</th>}
            <th className="px-2.5 py-1.5">Reel</th>
            <th className="px-2.5 py-1.5 text-right">Views</th>
            <th className="px-2.5 py-1.5 text-right">Likes</th>
            <th className="px-2.5 py-1.5 text-right">Comments</th>
            <th className="px-2.5 py-1.5 text-right">Shares</th>
            <th className="px-2.5 py-1.5 text-right">Saves</th>
            <th className="px-2.5 py-1.5"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t">
              <td className="px-2.5 py-1.5 whitespace-nowrap text-muted-foreground">{formatDate(row.date)}</td>
              {rows.some((r) => r.pageName) && (
                <td className="px-2.5 py-1.5 whitespace-nowrap">
                  {row.pageName && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: row.pageColor }} />
                      {row.pageName}
                    </span>
                  )}
                </td>
              )}
              <td className="px-2.5 py-1.5">{row.description}</td>
              <td className="px-2.5 py-1.5 text-right">{row.reach?.toLocaleString() ?? '—'}</td>
              <td className="px-2.5 py-1.5 text-right">{row.likes?.toLocaleString() ?? '—'}</td>
              <td className="px-2.5 py-1.5 text-right">{row.comments?.toLocaleString() ?? '—'}</td>
              <td className="px-2.5 py-1.5 text-right">{row.shares?.toLocaleString() ?? '—'}</td>
              <td className="px-2.5 py-1.5 text-right">{row.saves?.toLocaleString() ?? '—'}</td>
              <td className="px-2.5 py-1.5">
                {row.link && (
                  <a href={row.link} target="_blank" rel="noreferrer" className="text-xs underline">
                    link
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
