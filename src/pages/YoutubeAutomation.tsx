import { useAppState } from '@/state/AppStateContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Lock, Unlock } from 'lucide-react'

export function YoutubeAutomation() {
  const { state, update } = useAppState()
  const yt = state.youtube

  function toggleTask(id: string) {
    if (yt.locked) return
    update((d) => ({
      ...d,
      youtube: {
        ...d.youtube,
        tasks: d.youtube.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      },
    }))
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-semibold text-muted-foreground">YouTube Automation</h1>
        <Badge variant="secondary">Research Phase</Badge>
      </div>

      <Card className={yt.locked ? 'opacity-60' : undefined}>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Research Checklist</CardTitle>
          <Button
            size="sm"
            variant="outline"
            onClick={() => update((d) => ({ ...d, youtube: { ...d.youtube, locked: !d.youtube.locked } }))}
          >
            {yt.locked ? (
              <>
                <Lock className="mr-1 h-3.5 w-3.5" /> Locked — unlock
              </>
            ) : (
              <>
                <Unlock className="mr-1 h-3.5 w-3.5" /> Unlocked
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent>
          <ul className="space-y-1.5">
            {yt.tasks.map((task) => (
              <li key={task.id} className="flex items-center gap-2">
                <Checkbox checked={task.done} disabled={yt.locked} onCheckedChange={() => toggleTask(task.id)} />
                <span className={task.done ? 'text-muted-foreground line-through' : ''}>{task.text}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
