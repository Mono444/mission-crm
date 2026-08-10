import { useState } from 'react'
import { useAppState } from '@/state/AppStateContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FollowerHistory, latestCount } from '@/components/shared/FollowerHistory'
import { daysBetween, formatDate, isInCurrentWeek, todayISO } from '@/lib/date'
import { Plus, Trash2 } from 'lucide-react'

export function PersonalBrand() {
  const { state, update } = useAppState()
  const pb = state.personalBrand
  const current = latestCount(pb.followers)
  const daysRemaining = Math.max(0, daysBetween(todayISO(), pb.deadline))
  const needed = Math.max(0, pb.goal - current)
  const dailyRate = daysRemaining > 0 ? needed / daysRemaining : needed
  const progress = Math.min(100, (current / pb.goal) * 100)

  const [pillarInputs, setPillarInputs] = useState<Record<string, string>>({})

  function patchPillar(id: string, fields: Partial<(typeof pb.pillars)[number]>) {
    update((d) => ({
      ...d,
      personalBrand: {
        ...d.personalBrand,
        pillars: d.personalBrand.pillars.map((p) => (p.id === id ? { ...p, ...fields } : p)),
      },
    }))
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-xl font-semibold">Personal Brand</h1>

      <Card>
        <CardHeader>
          <CardTitle>10K by {formatDate(pb.deadline)}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-baseline justify-between text-sm">
            <span>
              {current.toLocaleString()} / {pb.goal.toLocaleString()} followers
            </span>
            <span className="text-muted-foreground">{daysRemaining} days remaining</span>
          </div>
          <Progress value={progress} />
          <div className="text-sm text-muted-foreground">
            Need <span className="font-medium text-foreground">{dailyRate.toFixed(1)}</span> new
            followers/day to hit goal
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Follower Log</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label>Instagram handle</Label>
            <Input
              placeholder="username (no @)"
              value={pb.instagramHandle ?? ''}
              onChange={(e) =>
                update((d) => ({
                  ...d,
                  personalBrand: {
                    ...d.personalBrand,
                    instagramHandle: e.target.value.replace(/^@/, '') || undefined,
                  },
                }))
              }
            />
          </div>
          <FollowerHistory
            entries={pb.followers}
            onChange={(followers) =>
              update((d) => ({
                ...d,
                personalBrand: { ...d.personalBrand, followers },
              }))
            }
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Content Pillars</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {pb.pillars.map((pillar) => {
            const postedThisWeek = pillar.posts.filter((p) => isInCurrentWeek(p.date)).length
            return (
              <div key={pillar.id} className="space-y-2 rounded-md border p-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{pillar.name}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={postedThisWeek >= pillar.weeklyTarget ? 'default' : 'secondary'}>
                      {postedThisWeek} / {pillar.weeklyTarget} this week
                    </Badge>
                    <Input
                      type="number"
                      value={pillar.weeklyTarget}
                      onChange={(e) => patchPillar(pillar.id, { weeklyTarget: Number(e.target.value) || 0 })}
                      className="w-16"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Input
                    placeholder="Post idea / title…"
                    value={pillarInputs[pillar.id] ?? ''}
                    onChange={(e) => setPillarInputs((s) => ({ ...s, [pillar.id]: e.target.value }))}
                    onKeyDown={(e) => {
                      const title = pillarInputs[pillar.id]?.trim()
                      if (e.key === 'Enter' && title) {
                        patchPillar(pillar.id, {
                          posts: [{ id: crypto.randomUUID(), date: todayISO(), title }, ...pillar.posts],
                        })
                        setPillarInputs((s) => ({ ...s, [pillar.id]: '' }))
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      const title = pillarInputs[pillar.id]?.trim()
                      if (!title) return
                      patchPillar(pillar.id, {
                        posts: [{ id: crypto.randomUUID(), date: todayISO(), title }, ...pillar.posts],
                      })
                      setPillarInputs((s) => ({ ...s, [pillar.id]: '' }))
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                {pillar.posts.length > 0 && (
                  <ul className="max-h-32 space-y-1 overflow-y-auto text-sm text-muted-foreground">
                    {pillar.posts.map((post) => (
                      <li key={post.id} className="flex items-center justify-between gap-2">
                        <span className="flex-1 text-foreground">{post.title}</span>
                        <span className="shrink-0 text-xs">{formatDate(post.date)}</span>
                        <button
                          onClick={() =>
                            patchPillar(pillar.id, { posts: pillar.posts.filter((p) => p.id !== post.id) })
                          }
                          className="shrink-0 text-muted-foreground hover:text-destructive"
                          aria-label="Delete post idea"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}
