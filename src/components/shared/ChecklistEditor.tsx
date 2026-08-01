import { useState } from 'react'
import type { ChecklistItem } from '@/types'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Plus, X } from 'lucide-react'
import { formatDate, todayISO } from '@/lib/date'

export function ChecklistEditor({
  items,
  onToggle,
  onAdd,
  onDelete,
}: {
  items: ChecklistItem[]
  onToggle: (id: string) => void
  onAdd: (text: string) => void
  onDelete: (id: string) => void
}) {
  const [text, setText] = useState('')
  const done = items.filter((i) => i.done).length

  return (
    <div className="space-y-2">
      <div className="text-sm text-muted-foreground">
        {done} / {items.length} complete
      </div>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item.id} className="group flex items-center gap-2">
            <Checkbox checked={item.done} onCheckedChange={() => onToggle(item.id)} />
            <span className={item.done ? 'flex-1 text-muted-foreground line-through' : 'flex-1'}>
              {item.text}
            </span>
            {item.done && item.completedDate && (
              <span className="text-xs text-muted-foreground">{formatDate(item.completedDate)}</span>
            )}
            <button
              onClick={() => onDelete(item.id)}
              className="opacity-0 text-muted-foreground hover:text-destructive group-hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2 pt-1">
        <Input
          placeholder="Add checklist item…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && text.trim()) {
              onAdd(text.trim())
              setText('')
            }
          }}
        />
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            if (text.trim()) {
              onAdd(text.trim())
              setText('')
            }
          }}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

export function toggleChecklistItem(items: ChecklistItem[], id: string): ChecklistItem[] {
  return items.map((i) =>
    i.id === id ? { ...i, done: !i.done, completedDate: !i.done ? todayISO() : undefined } : i,
  )
}
