import {
  Activity,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Home,
  KanbanSquare,
  Settings,
  Terminal,
  Wifi,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const links = [
  { to: '/dashboard', label: 'Overview', icon: Home },
  { to: '/planner', label: 'Kanban Planner', icon: KanbanSquare },
  { to: '/sprints', label: 'Retro Boards', icon: ClipboardList },
  { to: '/actions', label: 'Action Items', icon: ClipboardList },
  { to: '/analytics', label: 'Telemetry', icon: BarChart3 },
  { to: '/settings', label: 'Configuration', icon: Settings },
]

export function Sidebar() {
  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-border-base bg-page">
      <div className="flex h-20 min-h-20 shrink-0 items-center gap-3 border-b border-border-base px-6">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-accent/10 border border-accent text-accent">
          <Terminal size={18} />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-semibold tracking-tight text-text-primary uppercase flex items-center gap-2">
            RetroTrack <span className="w-1.5 h-1.5 rounded-full bg-status-success shadow-[0_0_8px_#10B981]"></span>
          </h1>
          <p className="text-[10px] font-mono leading-none text-text-tertiary mt-1 tracking-wider">
            v2.4.0-stable
          </p>
        </div>
      </div>
      
      <nav className="flex-1 p-4 flex flex-col gap-1 overflow-y-auto">
        <p className="px-3 mb-2 text-[10px] font-mono uppercase tracking-[0.1em] text-text-tertiary">
          System Actions
        </p>
        {links.map((link) => {
          const Icon = link.icon
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 text-sm font-medium rounded transition-all duration-200 group relative ${
                  isActive
                    ? 'text-accent bg-accent-muted'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-accent rounded-r shadow-[0_0_8px_rgba(255,128,0,0.5)]"></div>
                  )}
                  <Icon size={16} strokeWidth={isActive ? 2 : 1.5} className={isActive ? 'text-accent' : 'text-text-tertiary group-hover:text-text-secondary transition-colors'} />
                  {link.label}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="p-4 border-t border-border-base">
        <div className="relative overflow-hidden rounded border border-status-success/30 bg-[linear-gradient(135deg,rgba(16,185,129,0.12),rgba(255,128,0,0.06),rgba(18,18,20,0.95))] p-4 shadow-[0_0_24px_rgba(16,185,129,0.08)]">
          <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-status-success/20 blur-2xl pointer-events-none"></div>
          <div className="absolute -bottom-10 left-6 h-20 w-20 rounded-full bg-accent/10 blur-2xl pointer-events-none"></div>

          <div className="relative flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-success opacity-40"></span>
                <span className="relative inline-flex h-3 w-3 rounded-full bg-status-success"></span>
              </span>
              <span className="text-xs font-mono text-status-success uppercase tracking-wider">System Active</span>
            </div>
            <CheckCircle2 size={16} className="text-status-success" />
          </div>

          <p className="relative mt-2 text-xs leading-5 text-text-secondary">All services responding nominally.</p>

          <div className="relative mt-3 grid grid-cols-2 gap-2 border-t border-status-success/20 pt-3">
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-text-tertiary">
              <Wifi size={12} className="text-status-success" />
              API Ready
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-text-tertiary">
              <Activity size={12} className="text-accent" />
              Live Sync
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
