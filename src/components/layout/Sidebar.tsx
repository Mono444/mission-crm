import { NavLink } from 'react-router-dom'
import { useAppState } from '@/state/AppStateContext'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Briefcase,
  UserRound,
  Flame,
  KanbanSquare,
  Radio,
  StickyNote,
  SquarePlay,
  IndianRupee,
  Film,
  X,
} from 'lucide-react'

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors',
    isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60',
  )

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state } = useAppState()

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={onClose} />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex h-screen w-72 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground transition-transform duration-200 md:static md:z-auto md:w-64 md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between px-4 py-4">
          <div>
            <div className="text-sm font-semibold tracking-tight">153-Day Mission</div>
            <div className="text-xs text-muted-foreground">Command Center</div>
          </div>
          <button onClick={onClose} className="text-muted-foreground md:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto px-2 pb-4" onClick={onClose}>
          <div className="space-y-0.5">
            <NavLink to="/" end className={navItemClass}>
              <LayoutDashboard className="h-4 w-4" /> Dashboard
            </NavLink>
            <NavLink to="/finance" className={navItemClass}>
              <IndianRupee className="h-4 w-4" /> Finance
            </NavLink>
          </div>

          <div>
            <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              1 · Client Work
            </div>
            <div className="space-y-0.5">
              <NavLink to="/clients/stylemake" className={navItemClass}>
                <Briefcase className="h-4 w-4" /> StyleMake
              </NavLink>
              <NavLink to="/clients/omnly" className={navItemClass}>
                <Briefcase className="h-4 w-4" /> Omnly
              </NavLink>
            </div>
          </div>

          <div>
            <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              2 · Personal Brand
            </div>
            <div className="space-y-0.5">
              <NavLink to="/personal-brand" className={navItemClass}>
                <UserRound className="h-4 w-4" /> Personal Brand
              </NavLink>
            </div>
          </div>

          <div>
            <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              3 · Theme Pages
            </div>
            <div className="space-y-0.5">
              {state.themePages.map((p) => (
                <NavLink key={p.id} to={`/theme-pages/${p.id}`} className={navItemClass}>
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="flex-1 truncate">{p.name}</span>
                  {p.isBigBet && <Flame className="h-3.5 w-3.5 shrink-0 text-orange-500" />}
                </NavLink>
              ))}
            </div>
          </div>

          <div className="space-y-0.5">
            <NavLink to="/reels" className={navItemClass}>
              <Film className="h-4 w-4" /> Reels Report
            </NavLink>
            <NavLink to="/kanban" className={navItemClass}>
              <KanbanSquare className="h-4 w-4" /> Content Kanban
            </NavLink>
            <NavLink to="/posting-phase" className={navItemClass}>
              <Radio className="h-4 w-4" /> Posting Phase
            </NavLink>
            <NavLink to="/notes" className={navItemClass}>
              <StickyNote className="h-4 w-4" /> Notes
            </NavLink>
          </div>

          <div>
            <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              5 · Later
            </div>
            <NavLink
              to="/youtube-automation"
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted-foreground/70 hover:bg-sidebar-accent/40',
                  isActive && 'bg-sidebar-accent/50',
                )
              }
            >
              <SquarePlay className="h-4 w-4" /> YouTube Automation
            </NavLink>
          </div>
        </nav>

        <div className="border-t px-3 py-3 text-xs leading-snug text-muted-foreground">
          ⚠ Too many active projects is the biggest risk — protect Priorities 1 &amp; 2 first.
        </div>
      </aside>
    </>
  )
}
