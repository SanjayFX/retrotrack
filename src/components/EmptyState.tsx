import type { ReactNode } from 'react'

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="border border-dashed border-border-base bg-transparent px-6 py-12 text-center relative overflow-hidden group hover:border-accent/40 transition-colors">
      <div className="mx-auto mb-6 h-12 w-12 rounded-sm bg-surface-hover border border-border-dim flex items-center justify-center relative">
        <div className="absolute inset-0 border border-accent/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <span className="text-text-tertiary font-mono text-[10px] tracking-widest uppercase">Null</span>
      </div>
      <h3 className="text-lg font-medium text-text-primary tracking-tight">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm text-text-tertiary font-mono uppercase tracking-wider leading-relaxed">
        {description}
      </p>
      {action ? <div className="mt-8 relative z-10">{action}</div> : null}
      
      {/* Background terminal noise effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-surface-hover/10 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
    </div>
  )
}
