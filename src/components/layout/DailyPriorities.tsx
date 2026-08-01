import { useEffect, useState } from 'react'
import { useAppState } from '@/state/AppStateContext'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ListTodo } from 'lucide-react'
import { formatDate, todayISO } from '@/lib/date'

export function DailyPriorities() {
  const { state, update } = useAppState()
  const [open, setOpen] = useState(false)
  const today = todayISO()
  const todays = state.priorities.find((p) => p.date === today)
  const [items, setItems] = useState<[string, string, string]>(todays?.items ?? ['', '', ''])

  useEffect(() => {
    setItems(todays?.items ?? ['', '', ''])
  }, [todays])

  function save() {
    update((draft) => ({
      ...draft,
      priorities: [
        { date: today, items },
        ...draft.priorities.filter((p) => p.date !== today),
      ],
    }))
  }

  const history = [...state.priorities].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" className="gap-2" />}>
        <ListTodo className="h-4 w-4" />
        Today's Top 3
        {todays && <span className="text-muted-foreground">✓</span>}
      </DialogTrigger>
      <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Today's Top 3 Priorities — {formatDate(today)}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          {items.map((val, i) => (
            <Input
              key={i}
              placeholder={`Priority ${i + 1}`}
              value={val}
              onChange={(e) => {
                const next = [...items] as [string, string, string]
                next[i] = e.target.value
                setItems(next)
              }}
            />
          ))}
          <Button onClick={save} className="w-full">
            Save for Today
          </Button>
        </div>

        <div className="mt-4 space-y-2 border-t pt-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Last 14 days
          </div>
          {history.length === 0 && (
            <div className="text-sm text-muted-foreground">No history yet.</div>
          )}
          {history.map((p) => (
            <div key={p.date} className="text-sm">
              <div className="font-medium">{formatDate(p.date)}</div>
              <ul className="ml-4 list-disc text-muted-foreground">
                {p.items.filter(Boolean).map((it, i) => (
                  <li key={i}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
