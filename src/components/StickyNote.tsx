import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'
import { cn } from '../lib/utils'
import type { ActionItemWithContext } from '../types/domain'

const ticketBorder = {
  start: 'border-l-status-success',
  stop: 'border-l-status-danger',
  continue: 'border-l-status-info',
}

const ticketGlow = {
  start: 'hover:shadow-[0_0_15px_rgba(16,185,129,0.15)]',
  stop: 'hover:shadow-[0_0_15px_rgba(239,68,68,0.15)]',
  continue: 'hover:shadow-[0_0_15px_rgba(59,130,246,0.15)]',
}

export function StickyNote({
  item,
  onClick,
}: {
  item: ActionItemWithContext
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full bg-surface border-y border-r border-border-base border-l-[3px] p-4 text-left transition-all hover:-translate-y-0.5 relative overflow-hidden group',
        ticketBorder[item.category],
        ticketGlow[item.category]
      )}
    >
      <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-[10px] uppercase font-mono tracking-widest text-text-tertiary">[EDIT]</span>
      </div>

      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">
              ID-{item.id.substring(0,5)}
            </span>
          </div>
          <h3 className="text-sm font-medium text-text-primary leading-tight">{item.title}</h3>
        </div>
      </div>
      
      <p className="line-clamp-2 text-xs leading-relaxed text-text-secondary mb-3">
        {item.description || 'No execution details provided.'}
      </p>
      
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <PriorityBadge priority={item.priority} />
        <StatusBadge status={item.status} />
      </div>
      
      <div className="flex items-center justify-between border-t border-border-dim pt-2 mt-2">
        <div className="flex items-center gap-2">
           <div className="h-4 w-4 rounded-sm bg-[#09090b] border border-border-base flex items-center justify-center text-[8px] text-text-secondary font-mono">
             {item.owner?.name?.substring(0,1).toUpperCase() ?? '?'}
           </div>
           <span className="font-mono text-[10px] text-text-tertiary uppercase tracking-wider">
             {item.owner?.name?.split(' ')[0] ?? 'UNASSIGNED'}
           </span>
        </div>
      </div>
    </button>
  )
}
