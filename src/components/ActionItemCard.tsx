import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'
import { formatShortDate } from '../lib/utils'
import type { ActionItemWithContext } from '../types/domain'

export function ActionItemCard({
  item,
  onEdit,
}: {
  item: ActionItemWithContext
  onEdit?: () => void
}) {
  return (
    <article className="group border border-border-dim bg-surface-hover/30 p-3 transition-colors hover:border-border-base hover:bg-surface-hover">
      <div className="grid gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <span className="shrink-0 text-[10px] font-mono tracking-widest text-text-tertiary">
            ID-{item.id.substring(0, 5)}
          </span>
          <span className="shrink-0 text-border-base">|</span>
          <span className="min-w-0 flex-1 truncate text-[10px] font-mono tracking-wider text-accent/80 uppercase" title={item.sprint?.name ?? 'BACKLOG'}>
            {item.sprint?.name ?? 'BACKLOG'}
          </span>
          <PriorityBadge priority={item.priority} />
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-medium leading-5 text-text-primary" title={item.title}>
            {item.title}
          </h3>
          <p className="mt-0.5 truncate text-xs leading-5 text-text-tertiary" title={item.description || 'No detailed instructions provided.'}>
            {item.description || 'No detailed instructions provided.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border-dim pt-2">
          <StatusBadge status={item.status} />

          <div className="ml-auto flex min-w-[82px] items-center justify-end gap-2">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border-base bg-surface text-[9px] font-mono text-text-secondary">
              {item.owner?.name?.substring(0, 2).toUpperCase() ?? '--'}
            </div>
            <span className="max-w-[92px] truncate text-[10px] font-mono uppercase text-text-secondary" title={item.owner?.name ?? 'SYSTEM'}>
              {item.owner?.name?.split(' ')[0] ?? 'SYSTEM'}
            </span>
          </div>

          <span className="shrink-0 text-[10px] font-mono uppercase tracking-widest text-text-tertiary">
            {item.sprint?.end_date ? formatShortDate(item.sprint.end_date) : 'TBD'}
          </span>

          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="px-2 py-1 text-[10px] uppercase tracking-wider font-mono bg-surface border border-border-base text-text-secondary rounded-sm hover:border-accent hover:text-accent opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
            >
              [Edit]
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
