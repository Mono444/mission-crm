import { readState, writeState } from './store.ts'
import type { AppState, FollowerEntry } from '../src/types.ts'

const APIFY_TOKEN = process.env.APIFY_TOKEN
// apify/instagram-profile-scraper, referenced via Apify's `~`-joined actor path.
const ACTOR = 'apify~instagram-profile-scraper'

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

interface ApifyProfileResult {
  username?: string
  followersCount?: number
  followerCount?: number
  followers?: number
}

async function fetchFollowerCounts(usernames: string[]): Promise<Map<string, number>> {
  const res = await fetch(
    `https://api.apify.com/v2/acts/${ACTOR}/run-sync-get-dataset-items?token=${APIFY_TOKEN}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernames }),
    },
  )
  if (!res.ok) {
    throw new Error(`Apify request failed: ${res.status} ${await res.text()}`)
  }
  const results = (await res.json()) as ApifyProfileResult[]

  // ponytail: exact field names weren't verified against a live Apify run
  // (no test token at build time) — if a real run comes back empty, log.error
  // will print the raw item so the field mapping can be corrected in one spot.
  const counts = new Map<string, number>()
  for (const r of results) {
    const count = r.followersCount ?? r.followerCount ?? r.followers
    if (r.username && typeof count === 'number') {
      counts.set(r.username.toLowerCase(), count)
    } else {
      console.error('Unrecognized Apify result shape:', JSON.stringify(r))
    }
  }
  return counts
}

function appendIfNeeded(entries: FollowerEntry[], count: number, today: string): FollowerEntry[] {
  const alreadySyncedToday = entries.some((e) => e.date === today && e.source === 'apify')
  if (alreadySyncedToday) return entries
  return [...entries, { date: today, count, source: 'apify' }]
}

async function main() {
  if (!APIFY_TOKEN) {
    console.error('APIFY_TOKEN not set, skipping sync.')
    return
  }

  const state = await readState()
  const today = todayISO()

  const handles = [
    ...state.themePages.map((p) => p.instagramHandle).filter((h): h is string => !!h),
    ...(state.personalBrand.instagramHandle ? [state.personalBrand.instagramHandle] : []),
  ]

  if (handles.length === 0) {
    console.log('No Instagram handles configured yet, nothing to sync.')
    return
  }

  console.log(`Syncing ${handles.length} Instagram handle(s): ${handles.join(', ')}`)
  const counts = await fetchFollowerCounts(handles)

  let next: AppState = state
  let updated = 0

  next = {
    ...next,
    themePages: next.themePages.map((page) => {
      if (!page.instagramHandle) return page
      const count = counts.get(page.instagramHandle.toLowerCase())
      if (count === undefined) return page
      updated++
      return { ...page, followers: appendIfNeeded(page.followers, count, today) }
    }),
  }

  if (next.personalBrand.instagramHandle) {
    const count = counts.get(next.personalBrand.instagramHandle.toLowerCase())
    if (count !== undefined) {
      updated++
      next = {
        ...next,
        personalBrand: {
          ...next.personalBrand,
          followers: appendIfNeeded(next.personalBrand.followers, count, today),
        },
      }
    }
  }

  if (updated === 0) {
    console.log('No matching results from Apify, nothing written.')
    return
  }

  await writeState(next)
  console.log(`Synced ${updated} account(s).`)
}

main().catch((err) => {
  console.error('Instagram sync failed:', err)
  process.exit(1)
})
