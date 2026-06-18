import { cn } from '../lib/utils'
import type { ActionPriority } from '../types/domain'

const iconMap: Record<ActionPriority, string> = {
  high: '!!!',
  medium: '==',
  low: '--',
}

const toneMap: Record<ActionPriority, string> = {
  high: 'text-status-danger',
  medium: 'text-accent',
  low: 'text-text-tertiary',
}

export function PriorityBadge({ priority }: { priority: ActionPriority }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-[10px] font-mono font-medium tracking-widest uppercase bg-surface-hover/50 border border-border-dim',
        toneMap[priority],
      )}
    >
      <span className="opacity-80 leading-none">{iconMap[priority]}</span>
      {priority}
    </span>
  )
}
