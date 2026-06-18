import { Link } from 'react-router-dom'
import { StatusBadge } from './StatusBadge'
import { formatDate } from '../lib/utils'
import type { Sprint } from '../types/domain'
import { ArrowRight } from 'lucide-react'

export function SprintCard({
  sprint,
  actionCount,
}: {
  sprint: Sprint
  actionCount: number
}) {
  return (
    <Link
      to={`/sprints/${sprint.id}`}
      className="group block border border-border-base bg-[#09090b] transition-all hover:bg-surface-hover hover:border-accent-glow relative overflow-hidden"
    >
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-transparent group-hover:bg-accent transition-colors"></div>
      
      <div className="p-4 pl-5">
        <div className="flex items-start justify-between gap-4 border-b border-border-dim pb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono tracking-[0.15em] text-text-tertiary"># {sprint.id.substring(0,6)}</span>
              <StatusBadge status={sprint.status} />
            </div>
            <h3 className="text-sm font-medium text-text-primary uppercase tracking-wide">{sprint.name}</h3>
          </div>
          <ArrowRight size={14} className="text-text-tertiary group-hover:text-accent transition-transform group-hover:translate-x-1" />
        </div>
        
        <p className="mt-3 text-xs leading-5 text-text-secondary line-clamp-2 min-h-[40px]">
          {sprint.goal || 'No objective defined.'}
        </p>
        
        <div className="mt-3 pt-3 flex items-center justify-between text-[11px] font-mono text-text-tertiary border-t border-border-dim uppercase">
          <span className="flex items-center gap-2 tracking-wider">
            {formatDate(sprint.start_date)}
            <span className="text-border-base">/</span>
            {formatDate(sprint.end_date)}
          </span>
          <span className="text-accent/80 tracking-widest">{actionCount} ITEMS</span>
        </div>
      </div>
    </Link>
  )
}
