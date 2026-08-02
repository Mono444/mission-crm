import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppState } from '@/state/AppStateContext'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { latestCount } from '@/components/shared/FollowerHistory'
import { todayISO } from '@/lib/date'
import { Plus } from 'lucide-react'

const PALETTE = ['#d4af37', '#3b82f6', '#22c55e', '#f97316', '#ec4899', '#8b5cf6', '#06b6d4', '#ef4444']

export function ThemePages() {
  const { state, update } = useAppState()
  const [name, setName] = useState('')

  function addPage() {
    if (!name.trim()) return
    const id = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
    update((d) => ({
      ...d,
      themePages: [
        ...d.themePages,
        {
          id,
          name: name.trim(),
          niche: '',
          status: 'Planning',
          color: PALETTE[d.themePages.length % PALETTE.length],
          dailyPostTarget: 1,
          product: { name: '', launched: false },
          followers: [{ date: todayISO(), count: 0 }],
          posts: [],
          notes: '',
        },
      ],
    }))
    setName('')
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Theme Pages</h1>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {state.themePages.map((p) => (
          <Link key={p.id} to={`/theme-pages/${p.id}`}>
            <Card style={{ borderLeft: `3px solid ${p.color}` }}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{p.name}</span>
                  {p.isBigBet && <Badge className="bg-orange-500">Big Bet</Badge>}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{p.niche || 'No niche description yet'}</p>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <Badge variant="outline">{p.status}</Badge>
                  <span>{latestCount(p.followers).toLocaleString()} followers</span>
                </div>
                <div className="mt-2 text-xs text-muted-foreground">
                  Product: {p.product.name} {p.product.launched && '✓ launched'}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardContent className="flex items-center gap-2 pt-6">
          <Input placeholder="New theme page name…" value={name} onChange={(e) => setName(e.target.value)} />
          <Button onClick={addPage}>
            <Plus className="mr-1 h-4 w-4" /> Add Page
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
