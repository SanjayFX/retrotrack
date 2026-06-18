import type { ReactNode } from 'react'

export function StatsCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string
  value: string | number
  detail: string
  icon: ReactNode
}) {
  return (
    <article className="border border-border-base bg-[#09090b] relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-0 h-[2px] bg-accent transition-all duration-300 group-hover:w-full"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-surface-hover/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
      
      <div className="p-4 relative z-10 flex flex-col gap-1">
        <div className="flex justify-between items-start mb-1">
          <p className="text-[10px] font-mono text-text-tertiary uppercase tracking-widest">{label}</p>
          <div className="text-accent/80 p-1.5 rounded-sm bg-accent/10 border border-accent/20">
            {icon}
          </div>
        </div>
        
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-mono text-text-primary tracking-tight">
            {value}
          </span>
        </div>
        
        <p className="text-xs text-text-tertiary border-t border-border-dim pt-2 mt-2">
          {detail}
        </p>
      </div>
    </article>
  )
}
