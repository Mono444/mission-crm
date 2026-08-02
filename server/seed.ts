import type { AppState } from '../src/types.ts'

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

function octDeadline(): string {
  const now = new Date()
  const year = now.getMonth() > 9 || (now.getMonth() === 9 && now.getDate() > 19)
    ? now.getFullYear() + 1
    : now.getFullYear()
  return `${year}-10-19`
}

function checklist(items: string[]) {
  return items.map((text) => ({ id: crypto.randomUUID(), text, done: false }))
}

export function buildInitialState(): AppState {
  const today = todayISO()

  return {
    missionStartDate: today,
    missionLengthDays: 153,
    emailListSize: 0,
    themePages: [
      {
        id: 'luxury-clip',
        name: 'Luxury Clip',
        niche: 'Luxury lifestyle clips, cinematic edits, premium aesthetic',
        status: 'Planning',
        color: '#d4af37',
        dailyPostTarget: 1,
        product: { name: 'Luxury B-Roll Pack', launched: false },
        followers: [{ date: today, count: 0 }],
        posts: [],
        notes: '',
      },
      {
        id: 'educational-clip',
        name: 'Educational Clip',
        niche: 'Educational B-roll, study edits, productivity visuals',
        status: 'Planning',
        color: '#3b82f6',
        dailyPostTarget: 1,
        product: { name: 'Educational Clip Bundle', launched: false },
        followers: [{ date: today, count: 0 }],
        posts: [],
        notes: '',
      },
      {
        id: 'zero-to-10k',
        name: 'Zero → ₹10K Sales',
        niche: 'Marketing, digital products, beginner case studies, organic growth',
        status: 'Planning',
        color: '#22c55e',
        dailyPostTarget: 1,
        product: { name: 'Zero to ₹10K Sales Guide', platform: 'Whop', launched: false },
        followers: [{ date: today, count: 0 }],
        posts: [],
        notes: '',
      },
      {
        id: 'habit-tracker',
        name: 'Habit Tracker',
        niche: 'Productivity, habits, daily improvements, system & routine',
        status: 'Planning',
        color: '#f97316',
        isBigBet: true,
        dailyPostTarget: 2,
        product: {
          name: 'Habit Tracker',
          launched: false,
          launchDate: `${today.slice(0, 4)}-12-01`,
        },
        followers: [{ date: today, count: 0 }],
        posts: [],
        notes: 'Launch window: December-January. Target: ₹2-3 Lakhs.',
      },
      {
        id: 'skill-wallet',
        name: 'Skill Wallet',
        niche: 'Faceless videos, selling digital products, skill monetization',
        status: 'Planning',
        color: '#ec4899',
        dailyPostTarget: 1,
        product: { name: 'Skill Wallet Guide', launched: false },
        followers: [{ date: today, count: 0 }],
        posts: [],
        notes: '',
      },
    ],
    clients: [
      {
        id: 'stylemake',
        name: 'StyleMake',
        checklist: checklist([
          'Finalize website structure',
          'Complete product research',
          'Design homepage',
          'Product page setup',
          'Payment gateway setup',
          'Policies (shipping/refund/T&C)',
          'Mobile optimization',
          'Speed optimization',
          'Testing & QA',
          'Launch website',
          'Post-launch follow up',
        ]),
      },
      {
        id: 'omnly',
        name: 'Omnly',
        advanceReceived: 4000,
        pipelineStage: 'Script',
        checklist: checklist([
          'Write 8 scripts',
          'Shoot videos',
          'Hire editor',
          'Edit 8 videos',
          'Deliver to client',
          'Get testimonial/review',
        ]),
      },
    ],
    personalBrand: {
      followers: [{ date: today, count: 3700 }],
      goal: 10000,
      deadline: octDeadline(),
      pillars: [
        { id: 'credibility', name: 'Credibility', weeklyTarget: 3, posts: [] },
        { id: 'text-value-reels', name: 'Text-Based Value Reels', weeklyTarget: 3, posts: [] },
        { id: 'own-journey', name: 'Own Script/Journey', weeklyTarget: 3, posts: [] },
      ],
    },
    postingPhase: {
      phase: 1,
      phase1StartDate: today,
      dailyLogs: [],
      scheduledThrough: [],
    },
    kanban: [],
    youtube: {
      locked: true,
      tasks: checklist([
        'Niche research',
        'Channel strategy',
        'Content research',
        'Script framework',
        'Team involvement (brother)',
        'Tools & workflow',
        'Monetization plan',
        'Thumbnails/titles/SEO',
        'Upload & optimization',
        'Scale & system',
      ]),
    },
    priorities: [],
    notes: [],
    transactions: [
      {
        id: crypto.randomUUID(),
        date: today,
        type: 'income',
        amount: 4000,
        category: 'Client advance',
        note: 'Omnly advance',
        linkedTo: 'omnly',
      },
    ],
  }
}
