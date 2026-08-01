import { useParams, Navigate } from 'react-router-dom'
import { useAppState } from '@/state/AppStateContext'
import type { OmnlyStage } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ChecklistEditor, toggleChecklistItem } from '@/components/shared/ChecklistEditor'
import { cn } from '@/lib/utils'

const OMNLY_STAGES: OmnlyStage[] = ['Script', 'Shoot', 'Edit', 'Deliver']

export function ClientDetail() {
  const { id } = useParams()
  const { state, update } = useAppState()
  const client = state.clients.find((c) => c.id === id)

  if (!client) return <Navigate to="/" replace />

  function patch(fields: Partial<typeof client>) {
    update((d) => ({
      ...d,
      clients: d.clients.map((c) => (c.id === id ? { ...c, ...fields } : c)),
    }))
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-xl font-semibold">{client.name}</h1>

      {client.id === 'omnly' && (
        <Card>
          <CardHeader>
            <CardTitle>Pipeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-1 max-w-xs">
              <Label>Advance received (₹)</Label>
              <Input
                type="number"
                value={client.advanceReceived ?? 0}
                onChange={(e) => patch({ advanceReceived: Number(e.target.value) || 0 })}
              />
            </div>

            <div className="flex items-center">
              {OMNLY_STAGES.map((stage, i) => (
                <div key={stage} className="flex flex-1 items-center">
                  <button
                    onClick={() => patch({ pipelineStage: stage })}
                    className={cn(
                      'flex h-9 flex-1 items-center justify-center rounded-md border text-sm transition-colors',
                      client.pipelineStage === stage
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent',
                    )}
                  >
                    {stage}
                  </button>
                  {i < OMNLY_STAGES.length - 1 && <div className="h-px w-4 shrink-0 bg-border" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <ChecklistEditor
            items={client.checklist}
            onToggle={(itemId) => patch({ checklist: toggleChecklistItem(client.checklist, itemId) })}
            onAdd={(text) =>
              patch({
                checklist: [...client.checklist, { id: crypto.randomUUID(), text, done: false }],
              })
            }
            onDelete={(itemId) => patch({ checklist: client.checklist.filter((i) => i.id !== itemId) })}
          />
        </CardContent>
      </Card>
    </div>
  )
}
