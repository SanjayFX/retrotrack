import { useState, useMemo } from 'react'
import { Modal } from '../components/Modal'
import { PriorityBadge } from '../components/PriorityBadge'
import { useActionItems } from '../hooks/useActionItems'
import { useProfiles } from '../hooks/useProfiles'
import { useSprints } from '../hooks/useSprints'
import { useAuth } from '../hooks/useAuth'
import { getAssignableProfiles, initials } from '../lib/utils'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { updateDemoActionItem } from '../lib/demoStore'
import toast from 'react-hot-toast'
import type { ActionItemWithContext, ActionPriority, ActionStatus } from '../types/domain'

type PlannerView = 'kanban' | 'backlog'

const COLUMNS: { id: ActionStatus; label: string; accent: string }[] = [
  { id: 'todo', label: 'Todo Queue', accent: 'bg-status-warning' },
  { id: 'in_progress', label: 'In Progress', accent: 'bg-status-info' },
  { id: 'done', label: 'Completed', accent: 'bg-status-success' },
]

const CAT_COLOR: Record<string, string> = {
  start: 'text-green-400 border-green-400/30 bg-green-400/10',
  stop: 'text-red-400 border-red-400/30 bg-red-400/10',
  continue: 'text-blue-400 border-blue-400/30 bg-blue-400/10',
}

export function Planner() {
  const { profile } = useAuth()
  const { actionItems, patchActionItem, refresh } = useActionItems()
  const { profiles } = useProfiles()
  const { sprints } = useSprints(profile?.id)

  const [selected, setSelected] = useState<ActionItemWithContext | null>(null)
  const [view, setView] = useState<PlannerView>('kanban')
  const [targetSprintId, setTargetSprintId] = useState<string>('')
  const [assigning, setAssigning] = useState<string | null>(null)

  const columnsData = useMemo(() => ({
    todo: actionItems.filter((i) => i.status === 'todo'),
    in_progress: actionItems.filter((i) => i.status === 'in_progress'),
    done: actionItems.filter((i) => i.status === 'done'),
  }), [actionItems])

  const activeSprint = useMemo(() =>
    sprints.find((s) => s.status === 'active') ?? sprints[0], [sprints])

  // Backlog = unstarted work that is either unassigned or outside the active sprint.
  const backlogItems = useMemo(() =>
    actionItems.filter((i) => i.status === 'todo' && (!i.owner_id || i.sprint_id !== activeSprint?.id)),
    [actionItems, activeSprint?.id],
  )

  const teamMembers = useMemo(() => getAssignableProfiles(profiles), [profiles])
  const selectClass = "bg-[#050505] border border-border-base rounded-sm px-3 py-2 text-sm font-mono text-text-primary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-all shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"

  async function handleAssignToSprint(item: ActionItemWithContext, sprintId: string) {
    if (!sprintId) return
    setAssigning(item.id)
    try {
      if (isSupabaseConfigured && supabase) {
        const { error } = await (supabase as any).from('action_items').update({ sprint_id: sprintId }).eq('id', item.id)
        if (error) throw new Error(error.message)
      } else {
        updateDemoActionItem(item.id, { sprint_id: sprintId } as any)
        window.dispatchEvent(new Event('retrotrack-demo-sync'))
      }
      toast.success('Item moved to sprint.')
      await refresh()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to reassign item.')
    } finally {
      setAssigning(null)
    }
  }

  function ItemCard({ item, onClick }: { item: ActionItemWithContext; onClick?: () => void }) {
    return (
      <button
        onClick={onClick}
        className="group relative flex flex-col gap-3 p-4 bg-surface border border-border-base hover:border-accent/50 rounded-sm text-left transition-all hover:bg-surface-hover/80 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,0,0,0.5)] w-full"
      >
        <div className="absolute top-0 left-0 w-full h-0.5 opacity-0 group-hover:opacity-100 bg-gradient-to-r from-accent/50 to-transparent transition-opacity" />
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium text-text-primary leading-snug line-clamp-2">{item.title}</p>
          <span className={`text-[9px] font-mono uppercase border px-1.5 py-0.5 rounded-sm shrink-0 ${CAT_COLOR[item.category] ?? ''}`}>
            {item.category}
          </span>
        </div>
        {item.description && (
          <p className="text-xs text-text-secondary line-clamp-2">{item.description}</p>
        )}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-border-dim">
          <PriorityBadge priority={item.priority} />
          {item.owner ? (
            <div className="w-6 h-6 rounded-sm bg-[#050505] flex items-center justify-center border border-border-base text-[10px] font-mono font-medium text-text-secondary group-hover:text-accent transition-colors" title={item.owner.name}>
              {initials(item.owner.name)}
            </div>
          ) : (
            <div className="text-[10px] font-mono text-text-tertiary uppercase tracking-widest">Unassigned</div>
          )}
        </div>
      </button>
    )
  }

  return (
    <div className="flex flex-col gap-6 h-full pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border-base">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Sprint Planner</h1>
          <p className="text-sm text-text-tertiary mt-1 font-mono uppercase tracking-wider">
            Backlog Management &amp; Kanban Board
          </p>
        </div>
        {/* View toggle */}
        <div className="flex items-center gap-1 bg-[#09090b] border border-border-base rounded-sm p-1">
          {(['kanban', 'backlog'] as PlannerView[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-4 py-1.5 text-xs font-mono uppercase tracking-widest rounded-sm transition-all ${
                view === v
                  ? 'bg-accent text-[#09090b] font-bold'
                  : 'text-text-tertiary hover:text-text-primary'
              }`}
            >
              {v === 'kanban' ? 'Kanban Board' : 'Sprint Backlog'}
            </button>
          ))}
        </div>
      </div>

      {/* ── KANBAN VIEW ─────────────────────────────────────── */}
      {view === 'kanban' && (
        <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-x-auto pb-4 snap-x">
          {COLUMNS.map((col) => (
            <div key={col.id} className="min-w-[300px] lg:min-w-[340px] lg:flex-1 flex flex-col gap-4 bg-[#09090b]/40 backdrop-blur-md border border-border-base p-4 rounded-sm snap-center shrink-0">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${col.accent} opacity-80`} />
                  <h2 className="text-sm font-semibold tracking-wide text-text-primary uppercase font-mono">{col.label}</h2>
                </div>
                <span className="text-xs font-mono text-text-tertiary bg-[#050505] px-2 py-0.5 border border-border-dim rounded-sm">
                  {columnsData[col.id].length}
                </span>
              </div>
              <div className="flex flex-col gap-3 overflow-y-auto pr-1 pb-2">
                {columnsData[col.id].map((item) => (
                  <ItemCard key={item.id} item={item} onClick={() => setSelected(item)} />
                ))}
                {columnsData[col.id].length === 0 && (
                  <div className="flex flex-col items-center justify-center py-10 border border-dashed border-border-dim rounded-sm">
                    <p className="text-xs font-mono text-text-tertiary uppercase tracking-widest">Zone Empty</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── SPRINT BACKLOG VIEW ──────────────────────────────── */}
      {view === 'backlog' && (
        <div className="flex flex-col lg:flex-row gap-6 flex-1 overflow-x-auto">
          {/* Left: Backlog (all todo items) */}
          <div className="min-w-[300px] lg:w-1/2 flex flex-col gap-4 bg-[#09090b]/40 border border-border-base p-4 rounded-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-status-warning opacity-80" />
                <h2 className="text-sm font-semibold tracking-wide text-text-primary uppercase font-mono">Backlog</h2>
              </div>
              <span className="text-xs font-mono text-text-tertiary bg-[#050505] px-2 py-0.5 border border-border-dim rounded-sm">
                {backlogItems.length} unstarted
              </span>
            </div>

            {/* Sprint assignment target selector */}
            <div className="flex gap-2 items-center">
              <select
                value={targetSprintId}
                onChange={(e) => setTargetSprintId(e.target.value)}
                className={`${selectClass} flex-1 text-xs`}
              >
                <option value="">Select target sprint...</option>
                {sprints.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} [{s.status}]</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-3 overflow-y-auto pr-1 pb-2">
              {backlogItems.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 border border-dashed border-border-dim rounded-sm">
                  <p className="text-xs font-mono text-text-tertiary uppercase tracking-widest">No Backlog Items</p>
                </div>
              )}
              {backlogItems.map((item) => (
                <div key={item.id} className="flex flex-col gap-2">
                  <ItemCard item={item} onClick={() => setSelected(item)} />
                  <button
                    disabled={!targetSprintId || assigning === item.id}
                    onClick={() => void handleAssignToSprint(item, targetSprintId)}
                    className="w-full py-1.5 text-[10px] font-mono uppercase tracking-widest border border-border-base text-text-tertiary hover:text-accent hover:border-accent/40 rounded-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {assigning === item.id ? 'ASSIGNING...' : '→ ASSIGN TO SPRINT'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Active sprint items */}
          <div className="min-w-[300px] lg:w-1/2 flex flex-col gap-4 bg-[#09090b]/40 border border-border-base p-4 rounded-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-status-success opacity-80" />
                <h2 className="text-sm font-semibold tracking-wide text-text-primary uppercase font-mono truncate">
                  {activeSprint ? activeSprint.name : 'No Active Sprint'}
                </h2>
              </div>
              {activeSprint && (
                <span className="text-[9px] font-mono text-accent border border-accent/30 px-2 py-0.5 rounded-sm uppercase">
                  {activeSprint.status}
                </span>
              )}
            </div>
            <div className="flex flex-col gap-3 overflow-y-auto pr-1 pb-2">
              {activeSprint ? (
                actionItems
                  .filter((i) => i.sprint_id === activeSprint.id)
                  .map((item) => <ItemCard key={item.id} item={item} onClick={() => setSelected(item)} />)
              ) : (
                <div className="flex flex-col items-center justify-center py-10 border border-dashed border-border-dim rounded-sm">
                  <p className="text-xs font-mono text-text-tertiary uppercase tracking-widest">No Active Sprint</p>
                </div>
              )}
              {activeSprint && actionItems.filter((i) => i.sprint_id === activeSprint.id).length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 border border-dashed border-border-dim rounded-sm">
                  <p className="text-xs font-mono text-text-tertiary uppercase tracking-widest">Assign items from Backlog</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Update Action Item">
        {selected && (
          <form className="flex flex-col gap-5">
            <label className="flex flex-col gap-1.5 focus-within:text-accent transition-colors">
              <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Task Description</span>
              <input
                type="text"
                value={selected.title}
                onChange={(e) => setSelected({ ...selected, title: e.target.value })}
                className={selectClass}
              />
            </label>

            {/* Sprint assignment in modal */}
            <label className="flex flex-col gap-1.5 focus-within:text-accent transition-colors">
              <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Sprint Assignment</span>
              <select
                value={selected.sprint_id ?? ''}
                onChange={(e) => setSelected({ ...selected, sprint_id: e.target.value })}
                className={selectClass}
              >
                {sprints.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} [{s.status}]</option>
                ))}
              </select>
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 focus-within:text-accent transition-colors">
                <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Owner</span>
                <select
                  value={selected.owner_id ?? ''}
                  onChange={(e) => setSelected({ ...selected, owner_id: e.target.value || null })}
                  className={selectClass}
                >
                  <option value="">UNASSIGNED</option>
                  {teamMembers.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 focus-within:text-accent transition-colors">
                <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Status</span>
                <select
                  value={selected.status}
                  onChange={(e) => setSelected({ ...selected, status: e.target.value as ActionStatus })}
                  className={selectClass}
                >
                  <option value="todo">TO DO</option>
                  <option value="in_progress">IN PROGRESS</option>
                  <option value="done">COMPLETED</option>
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1.5 focus-within:text-accent transition-colors">
              <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Priority</span>
              <select
                value={selected.priority}
                onChange={(e) => setSelected({ ...selected, priority: e.target.value as ActionPriority })}
                className={selectClass}
              >
                <option value="low">LOW PRIORITY</option>
                <option value="medium">MEDIUM PRIORITY</option>
                <option value="high">HIGH PRIORITY</option>
              </select>
            </label>

            <div className="flex justify-end pt-5 mt-2 border-t border-border-dim/50">
              <button
                type="button"
                onClick={async () => {
                  // If sprint changed, patch sprint_id directly
                  if (selected.sprint_id !== actionItems.find(i => i.id === selected.id)?.sprint_id) {
                    await handleAssignToSprint(selected, selected.sprint_id)
                  }
                  void patchActionItem(selected.id, {
                    title: selected.title,
                    owner_id: selected.owner_id ?? null,
                    priority: selected.priority,
                    status: selected.status,
                  })
                  setSelected(null)
                }}
                className="bg-accent hover:bg-accent-hover active:scale-[0.98] text-[#09090b] px-8 py-2.5 rounded-sm text-sm font-bold tracking-[0.15em] uppercase transition-all shadow-[0_0_20px_rgba(255,128,0,0.15)] hover:shadow-[0_0_30px_rgba(255,128,0,0.25)]"
              >
                APPLY MUTATION
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
