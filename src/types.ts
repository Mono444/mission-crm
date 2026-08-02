export type ThemePageStatus = 'Planning' | 'Posting' | 'Stable' | 'Automated'

export interface FollowerEntry {
  date: string
  count: number
  source?: 'manual' | 'apify'
}

export interface PostLogEntry {
  id: string
  date: string
  description: string
  reach?: number
  likes?: number
  comments?: number
  shares?: number
  saves?: number
  link?: string
}

export interface ThemePage {
  id: string
  name: string
  niche: string
  status: ThemePageStatus
  color: string
  isBigBet?: boolean
  dailyPostTarget: number
  instagramHandle?: string
  product: {
    name: string
    price?: number
    platform?: string
    launched: boolean
    launchDate?: string
  }
  followers: FollowerEntry[]
  posts: PostLogEntry[]
  notes: string
}

export interface ChecklistItem {
  id: string
  text: string
  done: boolean
  completedDate?: string
}

export type OmnlyStage = 'Script' | 'Shoot' | 'Edit' | 'Deliver'

export interface Client {
  id: 'stylemake' | 'omnly'
  name: string
  checklist: ChecklistItem[]
  advanceReceived?: number
  pipelineStage?: OmnlyStage
}

export interface PillarPost {
  id: string
  date: string
  title: string
}

export interface ContentPillar {
  id: string
  name: string
  weeklyTarget: number
  posts: PillarPost[]
}

export interface PersonalBrand {
  followers: FollowerEntry[]
  goal: number
  deadline: string
  pillars: ContentPillar[]
  instagramHandle?: string
}

export interface DailyPostLog {
  id: string
  pageId: string
  date: string
  posted: boolean
  reach?: number
  notes?: string
}

export interface ScheduledThrough {
  pageId: string
  date: string
}

export interface PostingPhaseState {
  phase: 1 | 2
  phase1StartDate: string
  dailyLogs: DailyPostLog[]
  scheduledThrough: ScheduledThrough[]
}

export type KanbanColumn = 'Idea' | 'Script' | 'Shoot' | 'Edit' | 'Upload'

export interface KanbanCard {
  id: string
  title: string
  column: KanbanColumn
  tag: string
  notes: string
  targetDate?: string
}

export interface YoutubeTask {
  id: string
  text: string
  done: boolean
}

export interface YoutubeAutomation {
  locked: boolean
  tasks: YoutubeTask[]
}

export interface DailyPriorities {
  date: string
  items: [string, string, string]
}

export interface StickyNote {
  id: string
  text: string
  pinned: boolean
  createdAt: string
}

export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  date: string
  type: TransactionType
  amount: number
  category: string
  note?: string
  linkedTo?: string
}

export interface AppState {
  missionStartDate: string
  missionLengthDays: number
  emailListSize: number
  themePages: ThemePage[]
  clients: Client[]
  personalBrand: PersonalBrand
  postingPhase: PostingPhaseState
  kanban: KanbanCard[]
  youtube: YoutubeAutomation
  priorities: DailyPriorities[]
  notes: StickyNote[]
  transactions: Transaction[]
}
