import { cn } from '../lib/utils'
import type { ActionStatus, SprintStatus } from '../types/domain'

const toneMap: Record<ActionStatus | SprintStatus, string> = {
  todo: 'text-text-secondary border-border-base bg-surface-hover shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]',
  in_progress: 'text-accent border-accent/30 bg-accent-muted shadow-[0_0_8px_rgba(255,128,0,0.15)]',
  done: 'text-status-success border-status-success/30 bg-status-success/10 shadow-[0_0_8px_rgba(16,185,129,0.15)]',
  active: 'text-accent border-accent/30 bg-accent-muted shadow-[0_0_8px_rgba(255,128,0,0.15)]',
  completed: 'text-status-success border-status-success/30 bg-status-success/10 shadow-[0_0_8px_rgba(16,185,129,0.15)]',
  planned: 'text-status-info border-status-info/30 bg-status-info/10 shadow-[0_0_8px_rgba(59,130,246,0.15)]',
}

const indicatorMap: Record<ActionStatus | SprintStatus, string> = {
  todo: 'bg-text-tertiary',
  in_progress: 'bg-accent animate-pulse shadow-[0_0_5px_rgba(255,128,0,0.8)]',
  done: 'bg-status-success shadow-[0_0_5px_rgba(16,185,129,0.8)]',
  active: 'bg-accent animate-pulse shadow-[0_0_5px_rgba(255,128,0,0.8)]',
  completed: 'bg-status-success shadow-[0_0_5px_rgba(16,185,129,0.8)]',
  planned: 'bg-status-info shadow-[0_0_5px_rgba(59,130,246,0.8)]',
}

export function StatusBadge({ status }: { status: ActionStatus | SprintStatus }) {
  const label = status.replace('_', ' ')
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded px-2 py-1 text-[10px] font-mono tracking-widest uppercase border transition-colors relative overflow-hidden',
        toneMap[status],
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full', indicatorMap[status])}></span>
      <span className="relative z-10">{label}</span>
    </span>
  )
}
