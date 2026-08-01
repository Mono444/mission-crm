import { Link } from 'react-router-dom'
import { useAppState } from '@/state/AppStateContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { latestCount } from '@/components/shared/FollowerHistory'
import { daysBetween, isInCurrentWeek, todayISO } from '@/lib/date'

function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="text-2xl font-semibold">{value}</div>
        <div className="text-sm text-muted-foreground">{label}</div>
        {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
      </CardContent>
    </Card>
  )
}

export function Dashboard() {
  const { state, update } = useAppState()

  const themeFollowerTotal = state.themePages.reduce((sum, p) => sum + latestCount(p.followers), 0)
  const personalFollowers = latestCount(state.personalBrand.followers)
  const totalFollowers = themeFollowerTotal + personalFollowers

  const goalProgress = Math.min(100, (personalFollowers / state.personalBrand.goal) * 100)
  const daysToGoal = Math.max(0, daysBetween(todayISO(), state.personalBrand.deadline))

  const missionElapsed = daysBetween(state.missionStartDate, todayISO())
  const missionRemaining = state.missionLengthDays - missionElapsed

  const videosThisWeek = state.kanban.filter(
    (c) => c.column === 'Upload' && c.targetDate && isInCurrentWeek(c.targetDate),
  ).length

  const productsLaunched = state.themePages.filter((p) => p.product.launched).length

  const styleMake = state.clients.find((c) => c.id === 'stylemake')
  const omnly = state.clients.find((c) => c.id === 'omnly')
  const styleMakePct = styleMake
    ? Math.round((styleMake.checklist.filter((i) => i.done).length / styleMake.checklist.length) * 100)
    : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Mission Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Day {Math.max(missionElapsed, 0)} of {state.missionLengthDays} — {Math.max(missionRemaining, 0)} days
          to go
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total followers (all pages)" value={totalFollowers.toLocaleString()} />
        <Stat label="Days remaining in mission" value={Math.max(missionRemaining, 0)} />
        <Stat label="Videos posted this week" value={videosThisWeek} />
        <Stat label="Products launched" value={`${productsLaunched} / ${state.themePages.length}`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Brand — 10K Goal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-baseline justify-between text-sm">
            <span>
              {personalFollowers.toLocaleString()} / {state.personalBrand.goal.toLocaleString()} followers
            </span>
            <span className="text-muted-foreground">{daysToGoal} days to deadline</span>
          </div>
          <Progress value={goalProgress} />
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Client Projects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/clients/stylemake" className="flex items-center justify-between text-sm hover:underline">
              <span>StyleMake</span>
              <span className="text-muted-foreground">{styleMakePct}% complete</span>
            </Link>
            <Link to="/clients/omnly" className="flex items-center justify-between text-sm hover:underline">
              <span>Omnly</span>
              <Badge variant="secondary">{omnly?.pipelineStage}</Badge>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Manual Inputs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="revenue">Revenue this month (₹)</Label>
              <Input
                id="revenue"
                type="number"
                value={state.revenueThisMonth}
                onChange={(e) =>
                  update((d) => ({ ...d, revenueThisMonth: Number(e.target.value) || 0 }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="email-list">Email list size</Label>
              <Input
                id="email-list"
                type="number"
                value={state.emailListSize}
                onChange={(e) => update((d) => ({ ...d, emailListSize: Number(e.target.value) || 0 }))}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Theme Pages</CardTitle>
          <Link to="/theme-pages" className="text-sm text-muted-foreground hover:underline">
            View all →
          </Link>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {state.themePages.map((p) => (
            <Link
              key={p.id}
              to={`/theme-pages/${p.id}`}
              className="rounded-lg border p-3 transition-colors hover:bg-accent"
              style={{ borderLeft: `3px solid ${p.color}` }}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{p.name}</span>
                {p.isBigBet && <Badge className="bg-orange-500">Big Bet</Badge>}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{p.status}</div>
              <div className="mt-2 text-sm">{latestCount(p.followers).toLocaleString()} followers</div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
