import { useState } from 'react'
import { useParams, Navigate, Link } from 'react-router-dom'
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
import { formatDate, todayISO } from '@/lib/date'
import { ArrowLeft, Plus } from 'lucide-react'

const STATUSES: ThemePageStatus[] = ['Planning', 'Posting', 'Stable', 'Automated']

export function ThemePageDetail() {
  const { id } = useParams()
  const { state, update } = useAppState()
  const found = state.themePages.find((p) => p.id === id)
  const [postDesc, setPostDesc] = useState('')
  const [postReach, setPostReach] = useState('')
  const [postLink, setPostLink] = useState('')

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
          <div className="grid grid-cols-2 gap-4">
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
            onAdd={(entry) => patch({ followers: [...page.followers, entry] })}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Post Log</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-[1fr_100px_1fr_auto]">
            <Input placeholder="Post description" value={postDesc} onChange={(e) => setPostDesc(e.target.value)} />
            <Input
              placeholder="Reach"
              type="number"
              value={postReach}
              onChange={(e) => setPostReach(e.target.value)}
            />
            <Input placeholder="Link (optional)" value={postLink} onChange={(e) => setPostLink(e.target.value)} />
            <Button
              onClick={() => {
                if (!postDesc.trim()) return
                patch({
                  posts: [
                    {
                      id: crypto.randomUUID(),
                      date: todayISO(),
                      description: postDesc.trim(),
                      reach: postReach ? Number(postReach) : undefined,
                      link: postLink || undefined,
                    },
                    ...page.posts,
                  ],
                })
                setPostDesc('')
                setPostReach('')
                setPostLink('')
              }}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2">
            {page.posts.length === 0 && <p className="text-sm text-muted-foreground">No posts logged yet.</p>}
            {page.posts.map((post) => (
              <div key={post.id} className="rounded-md border p-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{post.description}</span>
                  <span className="text-xs text-muted-foreground">{formatDate(post.date)}</span>
                </div>
                <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
                  {post.reach !== undefined && <span>{post.reach.toLocaleString()} reach</span>}
                  {post.link && (
                    <a href={post.link} target="_blank" rel="noreferrer" className="underline">
                      link
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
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
    </div>
  )
}
