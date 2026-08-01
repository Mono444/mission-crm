import { useState } from 'react'
import { useAppState } from '@/state/AppStateContext'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/date'
import { Pin, PinOff, Trash2, Plus } from 'lucide-react'

export function Notes() {
  const { state, update } = useAppState()
  const [text, setText] = useState('')

  function addNote() {
    if (!text.trim()) return
    update((d) => ({
      ...d,
      notes: [
        { id: crypto.randomUUID(), text: text.trim(), pinned: false, createdAt: new Date().toISOString() },
        ...d.notes,
      ],
    }))
    setText('')
  }

  function togglePin(id: string) {
    update((d) => ({ ...d, notes: d.notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)) }))
  }

  function deleteNote(id: string) {
    update((d) => ({ ...d, notes: d.notes.filter((n) => n.id !== id) }))
  }

  const sorted = [...state.notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return b.createdAt.localeCompare(a.createdAt)
  })

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-xl font-semibold">Notes / Ideas / Reminders</h1>

      <Card>
        <CardContent className="space-y-2 pt-6">
          <Textarea
            placeholder="Dump an idea, note, or reminder…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button onClick={addNote}>
            <Plus className="mr-1 h-4 w-4" /> Add Note
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        {sorted.map((note) => (
          <Card key={note.id} className={note.pinned ? 'border-yellow-500/60' : undefined}>
            <CardContent className="space-y-2 pt-6">
              <p className="whitespace-pre-wrap text-sm">{note.text}</p>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{formatDate(note.createdAt.slice(0, 10))}</span>
                <div className="flex gap-2">
                  <button onClick={() => togglePin(note.id)} className="hover:text-foreground">
                    {note.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                  </button>
                  <button onClick={() => deleteNote(note.id)} className="hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
