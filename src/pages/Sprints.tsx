import { useState } from 'react'
import { Modal } from '../components/Modal'
import { SprintCard } from '../components/SprintCard'
import { EmptyState } from '../components/EmptyState'
import { useAuth } from '../hooks/useAuth'
import { useSprints } from '../hooks/useSprints'
import { useActionItems } from '../hooks/useActionItems'
import { Plus } from 'lucide-react'

export function Sprints() {
  const { profile } = useAuth()
  const { sprints, addSprint } = useSprints(profile?.id)
  const { actionItems } = useActionItems()
  const [isOpen, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', goal: '', start_date: '', end_date: '' })

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form.name) return
    await addSprint(form)
    setOpen(false)
    setForm({ name: '', goal: '', start_date: '', end_date: '' })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border-base">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Sprint Directory</h1>
          <p className="text-sm text-text-tertiary mt-1 font-mono uppercase tracking-wider">
            All retrospective cycles
          </p>
        </div>
        <button 
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 bg-surface hover:bg-surface-hover border border-border-base text-text-primary px-4 py-2 text-sm font-medium transition-colors rounded-sm shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
        >
          <Plus size={16} className="text-accent" />
          Initialize Sprint
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sprints.length > 0 ? (
          sprints.map((sprint) => (
            <SprintCard 
              key={sprint.id} 
              sprint={sprint} 
              actionCount={actionItems.filter((item) => item.sprint_id === sprint.id).length} 
            />
          ))
        ) : (
          <div className="col-span-full pt-8">
            <EmptyState 
              title="No sprints planned" 
              description="Create your next sprint to start gathering retrospective commitments." 
            />
          </div>
        )}
      </div>

      <Modal open={isOpen} onClose={() => setOpen(false)} title="Configure Sprint Cycle">
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          {[
            ['name', 'IDENTIFIER (NAME)', 'text', 'e.g. Protocol Alpha'],
            ['goal', 'PRIMARY OBJECTIVE', 'text', 'Describe the main focal point of this sprint cycle...'],
            ['start_date', 'COMMENCEMENT DATE', 'date', ''],
            ['end_date', 'TERMINATION DATE', 'date', ''],
          ].map(([key, label, type, placeholder]) => (
            <label key={key} className="flex flex-col gap-1.5 group cursor-text">
              <span className="text-[10px] font-mono tracking-[0.1em] text-text-tertiary uppercase transition-colors group-focus-within:text-accent">
                {label}
              </span>
              <div className="relative">
                {/* Decorative corner brackets for tech aesthetic */}
                <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-border-dim group-focus-within:border-accent/40 transition-colors z-10 pointer-events-none"></div>
                <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-border-dim group-focus-within:border-accent/40 transition-colors z-10 pointer-events-none"></div>
                
                <input 
                  type={type} 
                  placeholder={placeholder}
                  required={key !== 'goal'}
                  value={form[key as keyof typeof form]} 
                  onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} 
                  className="w-full bg-[#050505] border border-border-base rounded-sm px-4 py-3 text-sm font-mono text-text-primary placeholder:text-text-tertiary/50 focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/20 transition-all shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] relative z-0" 
                />
              </div>
            </label>
          ))}
          <div className="flex justify-end pt-5 mt-2 border-t border-border-dim/50">
            <button type="submit" className="bg-accent hover:bg-accent-hover active:scale-[0.98] text-[#09090b] px-8 py-2.5 rounded-sm text-sm font-bold tracking-[0.15em] uppercase transition-all shadow-[0_0_20px_rgba(255,128,0,0.15)] hover:shadow-[0_0_30px_rgba(255,128,0,0.25)] flex items-center justify-center">
              Execute Routine
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
