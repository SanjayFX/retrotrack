import { Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'
import { PriorityBadge } from '../components/PriorityBadge'
import { StatusBadge } from '../components/StatusBadge'
import { StickyNote } from '../components/StickyNote'
import { useAuth } from '../hooks/useAuth'
import { useActionItems } from '../hooks/useActionItems'
import { useProfiles } from '../hooks/useProfiles'
import { useSprints } from '../hooks/useSprints'
import { formatDate, getAssignableProfiles, isScrumMaster } from '../lib/utils'
import type { ActionCategory, ActionPriority, ActionStatus, ActionItemWithContext } from '../types/domain'

const categories: ActionCategory[] = ['start', 'stop', 'continue']

export function SprintDetail() {
  const { id } = useParams()
  const { profile } = useAuth()
  const { sprints } = useSprints(profile?.id)
  const { profiles } = useProfiles()
  const { actionItems, addActionItem, patchActionItem, removeActionItem } = useActionItems(id)
  const sprint = sprints.find((entry) => entry.id === id)
  const teamMembers = useMemo(() => getAssignableProfiles(profiles), [profiles])

  const [drafts, setDrafts] = useState<Record<ActionCategory, { title: string; description: string; priority: ActionPriority; owner_id: string }>>({
    start: { title: '', description: '', priority: 'medium', owner_id: '' },
    stop: { title: '', description: '', priority: 'medium', owner_id: '' },
    continue: { title: '', description: '', priority: 'medium', owner_id: '' },
  })
  const [selected, setSelected] = useState<ActionItemWithContext | null>(null)

  if (!sprint) {
    return <EmptyState title="Sprint not found" description="Pick a sprint from the list to open its retrospective board." />
  }
  const sprintId = sprint.id

  async function onCreate(category: ActionCategory) {
    const draft = drafts[category]
    if (!draft.title || !profile) return
    await addActionItem({ sprint_id: sprintId, title: draft.title, description: draft.description, category, owner_id: draft.owner_id || null, priority: draft.priority }, profile.id)
    setDrafts((current) => ({ ...current, [category]: { title: '', description: '', priority: 'medium', owner_id: '' } }))
  }

  const selectClass = "bg-page border border-border-base px-3 py-2 text-xs font-mono text-text-secondary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all rounded-sm appearance-none min-h-[42px]"
  const inputClass = "bg-page border border-border-base px-3 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all rounded-sm"

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border-base shrink-0">
        <div>
          <div className="flex items-center gap-2 mb-2">
             <span className="text-[10px] font-mono tracking-widest text-accent uppercase">
               Cycle {sprint.id.substring(0, 6)}
             </span>
             <StatusBadge status={sprint.status} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary uppercase">{sprint.name}</h1>
          <p className="max-w-xl text-sm leading-relaxed text-text-secondary mt-2 border-l-2 border-accent pl-3">
            {sprint.goal || 'No sprint goal defined.'}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-[10px] font-mono uppercase tracking-widest text-text-tertiary">Operational Window</span>
          <span className="text-xs font-mono text-text-primary tracking-wider">
            {formatDate(sprint.start_date)} <span className="text-border-base mx-1">/</span> {formatDate(sprint.end_date)}
          </span>
        </div>
      </section>

      {/* Board */}
      <section className="grid gap-6 xl:grid-cols-3 flex-1 min-h-0 overflow-y-auto pb-8">
        {categories.map((category) => {
          const items = actionItems.filter((item) => item.category === category)
          const draft = drafts[category]
          let activeColor = category === 'start' ? 'bg-status-success' : category === 'stop' ? 'bg-status-danger' : 'bg-status-info';
          
          return (
            <div key={category} className="flex flex-col bg-[#09090b] border border-border-base relative group">
              <div className={`absolute top-0 left-0 w-full h-1 ${activeColor} opacity-50`}></div>
              
              <div className="flex items-center justify-between p-4 border-b border-border-base bg-surface-hover/20">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${activeColor}`}></div>
                  <h3 className="text-sm font-semibold tracking-widest text-text-primary uppercase">{category}</h3>
                </div>
                <span className="px-2 py-0.5 text-[10px] font-mono border border-border-dim bg-surface text-text-tertiary">
                  {items.length} TICKETS
                </span>
              </div>
              
              <div className="p-4 flex flex-col gap-3 overflow-y-auto flex-1 h-[400px]">
                {items.map((item) => <StickyNote key={item.id} item={item} onClick={() => setSelected(item)} />)}
                {items.length === 0 && (
                  <div className="h-full flex items-center justify-center">
                    <span className="text-xs font-mono text-text-tertiary uppercase tracking-widest">Zone Empty</span>
                  </div>
                )}
              </div>
              
              {/* Add Ticket Form */}
              <div className="mt-auto p-4 border-t border-border-base bg-surface">
                <div className="flex flex-col gap-2">
                  <input 
                    value={draft.title} 
                    onChange={(event) => setDrafts((current) => ({ ...current, [category]: { ...current[category], title: event.target.value } }))} 
                    placeholder="New Ticket Title..." 
                    className={inputClass} 
                  />
                  <textarea 
                    value={draft.description} 
                    onChange={(event) => setDrafts((current) => ({ ...current, [category]: { ...current[category], description: event.target.value } }))} 
                    placeholder="Scope Description..." 
                    rows={2} 
                    className={inputClass} 
                  />
                  <div className="grid gap-2 grid-cols-2">
                    <select 
                      value={draft.priority} 
                      onChange={(event) => setDrafts((current) => ({ ...current, [category]: { ...current[category], priority: event.target.value as ActionPriority } }))} 
                      className={selectClass}
                    >
                      <option value="high">HIGH PRIORITY</option><option value="medium">MEDIUM PRIORITY</option><option value="low">LOW PRIORITY</option>
                    </select>
                    <select 
                      value={draft.owner_id} 
                      onChange={(event) => setDrafts((current) => ({ ...current, [category]: { ...current[category], owner_id: event.target.value } }))} 
                      className={selectClass}
                    >
                      <option value="">UNASSIGNED</option>
                      {teamMembers.map((member) => member ? <option key={member.id} value={member.id}>{member.name}</option> : null)}
                    </select>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => void onCreate(category)} 
                    className="w-full mt-2 bg-surface hover:bg-surface-hover border border-border-base hover:border-accent text-text-secondary hover:text-accent p-2 text-[10px] font-mono tracking-widest uppercase transition-all"
                  >
                    + Append Ticket
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </section>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Modify Ticket">
        {selected ? (
          <div className="flex flex-col gap-5">
            <div className="grid gap-1.5 focus-within:text-accent transition-colors">
              <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Title</span>
              <input 
                value={selected.title} 
                onChange={(event) => setSelected((current: ActionItemWithContext | null) => current ? { ...current, title: event.target.value } : current)} 
                className={inputClass} 
              />
            </div>
            <div className="grid gap-1.5 focus-within:text-accent transition-colors">
              <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Description</span>
              <textarea 
                rows={4} 
                value={selected.description ?? ''} 
                onChange={(event) => setSelected((current: ActionItemWithContext | null) => current ? { ...current, description: event.target.value } : current)} 
                className={inputClass} 
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5 focus-within:text-accent transition-colors">
                <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Priority</span>
                <select 
                  value={selected.priority} 
                  onChange={(event) => setSelected((current: ActionItemWithContext | null) => current ? { ...current, priority: event.target.value as ActionPriority } : current)} 
                  className={selectClass}
                >
                  <option value="high">HIGH</option><option value="medium">MEDIUM</option><option value="low">LOW</option>
                </select>
              </div>
              <div className="grid gap-1.5 focus-within:text-accent transition-colors">
                <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Owner</span>
                <select
                  value={selected.owner_id ?? ''}
                  onChange={(event) =>
                    setSelected((current: ActionItemWithContext | null) =>
                      current
                        ? {
                            ...current,
                            owner_id: event.target.value || null,
                            owner: teamMembers.find((member) => member.id === event.target.value) ?? null,
                          }
                        : current,
                    )
                  }
                  className={selectClass}
                >
                  <option value="">UNASSIGNED</option>
                  {teamMembers.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5 focus-within:text-accent transition-colors">
                <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Status</span>
                <select 
                  value={selected.status} 
                  onChange={(event) => setSelected((current: ActionItemWithContext | null) => current ? { ...current, status: event.target.value as ActionStatus } : current)} 
                  className={selectClass}
                >
                  <option value="todo">TO DO</option><option value="in_progress">IN PROGRESS</option><option value="done">DONE</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center gap-3 pt-2">
              <PriorityBadge priority={selected.priority} />
              <StatusBadge status={selected.status} />
            </div>
            
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-4 mt-2 border-t border-border-dim">
              {isScrumMaster(profile) ? (
                <button 
                  type="button" 
                  onClick={() => { void removeActionItem(selected.id); setSelected(null) }} 
                  className="flex items-center gap-2 justify-center px-4 py-2 border border-border-base text-status-danger hover:bg-status-danger/10 hover:border-status-danger transition-colors text-xs font-medium uppercase tracking-wider rounded-sm"
                >
                  <Trash2 size={14} /> Wipe Record
                </button>
              ) : <span />}
              
              <button 
                type="button" 
                onClick={() => { void patchActionItem(selected.id, { title: selected.title, description: selected.description ?? '', owner_id: selected.owner_id ?? null, priority: selected.priority, status: selected.status }); setSelected(null) }} 
                className="bg-accent hover:bg-accent-hover text-[#09090b] px-6 py-2 rounded-sm text-sm font-semibold tracking-wide transition-all shadow-[0_0_15px_rgba(255,128,0,0.15)] inline-flex justify-center"
              >
                APPLY MUTATION
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
