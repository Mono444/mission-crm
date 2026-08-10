import { useState } from 'react'
import { useAppState } from '@/state/AppStateContext'
import type { KanbanColumn } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatDate } from '@/lib/date'
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'

const COLUMNS: KanbanColumn[] = ['Idea', 'Script', 'Shoot', 'Edit', 'Upload']

function tagOptions(state: ReturnType<typeof useAppState>['state']) {
  return [
    ...state.themePages.map((p) => ({ value: p.id, label: p.name, color: p.color })),
    { value: 'personal', label: 'Personal Brand', color: '#64748b' },
    ...state.clients.map((c) => ({ value: c.id, label: c.name, color: '#64748b' })),
  ]
}

export function Kanban() {
  const { state, update } = useAppState()
  const options = tagOptions(state)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)

  const emptyForm = {
    title: '',
    column: 'Idea' as KanbanColumn,
    tag: options[0]?.value ?? '',
    notes: '',
    targetDate: '',
  }
  const [form, setForm] = useState(emptyForm)

  function tagMeta(tag: string) {
    return options.find((o) => o.value === tag) ?? { label: tag, color: '#64748b' }
  }

  function openAdd() {
    setEditingId(null)
    setForm(emptyForm)
    setOpen(true)
  }

  function openEdit(card: (typeof state.kanban)[number]) {
    setEditingId(card.id)
    setForm({
      title: card.title,
      column: card.column,
      tag: card.tag,
      notes: card.notes,
      targetDate: card.targetDate ?? '',
    })
    setOpen(true)
  }

  function saveCard() {
    if (!form.title.trim()) return
    const fields = {
      title: form.title.trim(),
      column: form.column,
      tag: form.tag,
      notes: form.notes,
      targetDate: form.targetDate || undefined,
    }
    update((d) => ({
      ...d,
      kanban: editingId
        ? d.kanban.map((c) => (c.id === editingId ? { ...c, ...fields } : c))
        : [...d.kanban, { id: crypto.randomUUID(), ...fields }],
    }))
    setForm(emptyForm)
    setEditingId(null)
    setOpen(false)
  }

  function moveCard(id: string, column: KanbanColumn) {
    update((d) => ({
      ...d,
      kanban: d.kanban.map((c) => (c.id === id ? { ...c, column } : c)),
    }))
  }

  function deleteCard(id: string) {
    update((d) => ({ ...d, kanban: d.kanban.filter((c) => c.id !== id) }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Content Production Kanban</h1>
        <Button onClick={openAdd}>
          <Plus className="mr-1 h-4 w-4" /> Add Card
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Content Card' : 'New Content Card'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>Title</Label>
                <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label>Column</Label>
                  <Select value={form.column} onValueChange={(v) => setForm((f) => ({ ...f, column: v as KanbanColumn }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COLUMNS.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Tag</Label>
                  <Select
                    value={form.tag}
                    onValueChange={(v) => setForm((f) => ({ ...f, tag: String(v) }))}
                    items={Object.fromEntries(options.map((o) => [o.value, o.label]))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {options.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1">
                <Label>Target post date</Label>
                <Input
                  type="date"
                  value={form.targetDate}
                  onChange={(e) => setForm((f) => ({ ...f, targetDate: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label>Notes</Label>
                <Textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
              </div>
              <Button className="w-full" onClick={saveCard}>
                {editingId ? 'Save Changes' : 'Add Card'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-5 md:overflow-visible">
        {COLUMNS.map((col) => (
          <div
            key={col}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => dragId && moveCard(dragId, col)}
            className="min-h-[60vh] w-[80vw] shrink-0 snap-start rounded-lg bg-muted/40 p-2 sm:w-72 md:w-auto"
          >
            <div className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {col} · {state.kanban.filter((c) => c.column === col).length}
            </div>
            <div className="space-y-2">
              {state.kanban
                .filter((c) => c.column === col)
                .map((card) => {
                  const meta = tagMeta(card.tag)
                  const colIndex = COLUMNS.indexOf(card.column)
                  return (
                    <Card
                      key={card.id}
                      draggable
                      onDragStart={() => setDragId(card.id)}
                      className="gap-2 py-3"
                      style={{ borderLeft: `3px solid ${meta.color}` }}
                    >
                      <CardContent className="space-y-1.5 px-3">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            onClick={() => openEdit(card)}
                            className="flex-1 text-left text-sm font-medium hover:underline"
                          >
                            {card.title}
                          </button>
                          <button
                            onClick={() => deleteCard(card.id)}
                            className="shrink-0 text-muted-foreground hover:text-destructive"
                            aria-label="Delete card"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span
                          className="inline-block rounded px-1.5 py-0.5 text-[10px] font-medium text-white"
                          style={{ backgroundColor: meta.color }}
                        >
                          {meta.label}
                        </span>
                        {card.notes && <p className="text-xs text-muted-foreground">{card.notes}</p>}
                        {card.targetDate && (
                          <p className="text-[11px] text-muted-foreground">{formatDate(card.targetDate)}</p>
                        )}
                        {/* Touch devices never fire HTML5 drag events, so these
                            arrows are the only way to move a card on mobile. */}
                        <div className="flex items-center justify-between border-t pt-1.5">
                          <button
                            disabled={colIndex === 0}
                            onClick={() => moveCard(card.id, COLUMNS[colIndex - 1])}
                            className="rounded px-2 py-0.5 text-xs text-muted-foreground enabled:hover:bg-accent disabled:opacity-30"
                            aria-label="Move left"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            disabled={colIndex === COLUMNS.length - 1}
                            onClick={() => moveCard(card.id, COLUMNS[colIndex + 1])}
                            className="rounded px-2 py-0.5 text-xs text-muted-foreground enabled:hover:bg-accent disabled:opacity-30"
                            aria-label="Move right"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
