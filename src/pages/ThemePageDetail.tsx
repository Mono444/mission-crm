import { useState } from 'react'
import { useParams, useNavigate, Navigate, Link } from 'react-router-dom'
import { useAppState } from '@/state/AppStateContext'
import type { ThemePage, ThemePageStatus } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FollowerHistory } from '@/components/shared/FollowerHistory'
import { ReelForm, ReelTable } from '@/components/shared/ReelLog'
import { ArrowLeft, Trash2 } from 'lucide-react'

const STATUSES: ThemePageStatus[] = ['Planning', 'Posting', 'Stable', 'Automated']

export function ThemePageDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, update } = useAppState()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const found = state.themePages.find((p) => p.id === id)

  if (!found) return <Navigate to="/theme-pages" replace />
  const page = found

  function patch(fields: Partial<ThemePage>) {
    update((d) => ({
      ...d,
      themePages: d.themePages.map((p) => (p.id === id ? { ...p, ...fields } : p)),
    }))
  }

  function patchProduct(fields: Partial<ThemePage['product']>) {
    patch({ product: { ...page.product, ...fields } })
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link to="/theme-pages" className="flex items-center gap-1 text-sm text-muted-foreground hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> Theme Pages
      </Link>

      <div className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: page.color }} />
        <h1 className="text-xl font-semibold">{page.name}</h1>
        {page.isBigBet && <Badge className="bg-orange-500">Big Bet</Badge>}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label>Name</Label>
            <Input value={page.name} onChange={(e) => patch({ name: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label>Content niche</Label>
            <Textarea value={page.niche} onChange={(e) => patch({ niche: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label>Status</Label>
            <Select value={page.status} onValueChange={(v) => patch({ status: v as ThemePageStatus })}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Daily post target (reels/day)</Label>
            <Input
              type="number"
              min={0}
              className="w-24"
              value={page.dailyPostTarget}
              onChange={(e) => patch({ dailyPostTarget: Number(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-1">
            <Label>Instagram handle</Label>
            <Input
              placeholder="username (no @)"
              value={page.instagramHandle ?? ''}
              onChange={(e) => patch({ instagramHandle: e.target.value.replace(/^@/, '') || undefined })}
            />
            <p className="text-xs text-muted-foreground">
              Set this once the account is live to include it in the daily automated follower sync.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Digital Product</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label>Product name</Label>
            <Input value={page.product.name} onChange={(e) => patchProduct({ name: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Price (₹)</Label>
              <Input
                type="number"
                value={page.product.price ?? ''}
                onChange={(e) => patchProduct({ price: e.target.value ? Number(e.target.value) : undefined })}
              />
            </div>
            <div className="space-y-1">
              <Label>Platform</Label>
              <Input
                value={page.product.platform ?? ''}
                onChange={(e) => patchProduct({ platform: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Launch date target</Label>
            <Input
              type="date"
              value={page.product.launchDate ?? ''}
              onChange={(e) => patchProduct({ launchDate: e.target.value })}
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              checked={page.product.launched}
              onCheckedChange={(v) => patchProduct({ launched: !!v })}
            />
            <Label>Launched</Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Followers</CardTitle>
        </CardHeader>
        <CardContent>
          <FollowerHistory
            entries={page.followers}
            onChange={(followers) => patch({ followers })}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reel / Post Log</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ReelForm onSubmit={(_, entry) => patch({ posts: [entry, ...page.posts] })} />
          <ReelTable
            rows={page.posts}
            onDelete={(row) => patch({ posts: page.posts.filter((p) => p.id !== row.id) })}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea rows={5} value={page.notes} onChange={(e) => patch({ notes: e.target.value })} />
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="text-destructive">Delete Page</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Permanently removes {page.name} along with its {page.followers.length} follower entr
            {page.followers.length === 1 ? 'y' : 'ies'} and {page.posts.length} logged reel
            {page.posts.length === 1 ? '' : 's'}. This cannot be undone.
          </p>
          {confirmDelete ? (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="destructive"
                onClick={() => {
                  update((d) => ({ ...d, themePages: d.themePages.filter((p) => p.id !== id) }))
                  navigate('/theme-pages')
                }}
              >
                Yes, delete permanently
              </Button>
              <Button variant="outline" onClick={() => setConfirmDelete(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button variant="outline" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="mr-1 h-4 w-4" /> Delete this page
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
