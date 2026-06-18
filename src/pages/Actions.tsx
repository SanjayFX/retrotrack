import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { EmptyState } from '../components/EmptyState'
import { PriorityBadge } from '../components/PriorityBadge'
import { useActionItems } from '../hooks/useActionItems'
import { useProfiles } from '../hooks/useProfiles'
import { useSprints } from '../hooks/useSprints'
import { useAuth } from '../hooks/useAuth'
import { getAssignableProfiles } from '../lib/utils'

export function Actions() {
  const { profile } = useAuth()
  const { actionItems, patchActionItem } = useActionItems()
  const { sprints } = useSprints(profile?.id)
  const { profiles } = useProfiles()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [owner, setOwner] = useState('')
  const [sprintId, setSprintId] = useState('')

  const owners = getAssignableProfiles(profiles)

  const filtered = useMemo(
    () =>
      actionItems.filter((item) => {
        return (
          (!search ||
            item.title.toLowerCase().includes(search.toLowerCase()) ||
            item.id.toLowerCase().includes(search.toLowerCase())) &&
          (!status || item.status === status) &&
          (!priority || item.priority === priority) &&
          (!owner || item.owner_id === owner) &&
          (!sprintId || item.sprint_id === sprintId)
        )
      }),
    [actionItems, owner, priority, search, sprintId, status],
  )

  const selectClass = "bg-page border border-border-base px-3 py-2 text-xs font-mono text-text-secondary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all rounded-sm appearance-none"

  function csvValue(value: unknown) {
    const text = value == null ? '' : String(value)
    return `"${text.replace(/"/g, '""')}"`
  }

  function exportCsv() {
    const headers = ['ref', 'title', 'description', 'operator', 'cycle', 'priority', 'status', 'term_date']
    const rows = filtered.map((item) => [
      item.id,
      item.title,
      item.description ?? '',
      item.owner?.name ?? 'Unassigned',
      item.sprint?.name ?? 'Backlog',
      item.priority,
      item.status,
      item.sprint?.end_date ?? '',
    ])
    const csv = [headers, ...rows].map((row) => row.map(csvValue).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `retrotrack-action-items-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filtered.length} action item${filtered.length === 1 ? '' : 's'} to CSV.`)
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header */}
      <div className="flex flex-col gap-1 pb-4 border-b border-border-base">
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Action Item Queue</h1>
        <p className="text-sm text-text-tertiary font-mono uppercase tracking-wider">
          Query and mutate generated tasks
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 bg-surface p-4 border border-border-base">
        <input 
          value={search} 
          onChange={(event) => setSearch(event.target.value)} 
          placeholder="SEARCH ID OR TITLE" 
          className="bg-page border border-border-base px-3 py-2 text-xs font-mono text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all rounded-sm" 
        />
        <select value={sprintId} onChange={(event) => setSprintId(event.target.value)} className={selectClass}>
          <option value="">ALL CYCLES</option>
          {sprints.map((sprint) => <option key={sprint.id} value={sprint.id}>{sprint.name}</option>)}
        </select>
        <select value={status} onChange={(event) => setStatus(event.target.value)} className={selectClass}>
          <option value="">ALL STATUSES</option>
          <option value="todo">TO DO</option><option value="in_progress">IN PROGRESS</option><option value="done">DONE</option>
        </select>
        <select value={priority} onChange={(event) => setPriority(event.target.value)} className={selectClass}>
          <option value="">ALL PRIORITIES</option>
          <option value="high">HIGH</option><option value="medium">MEDIUM</option><option value="low">LOW</option>
        </select>
        <select value={owner} onChange={(event) => setOwner(event.target.value)} className={selectClass}>
          <option value="">ALL OPERATORS</option>
          {owners.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
        </select>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-mono uppercase tracking-widest text-text-tertiary">
          {filtered.length} item{filtered.length === 1 ? '' : 's'} match active filters
        </p>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center justify-center gap-2 self-start bg-accent hover:bg-accent-hover text-[#09090b] px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(255,128,0,0.15)]"
        >
          <Download size={14} />
          Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="border border-border-base bg-surface relative overflow-hidden">
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left whitespace-nowrap">
              <thead className="bg-[#09090b] text-[10px] font-mono uppercase tracking-[0.2em] text-text-tertiary border-b border-border-dim">
                <tr>
                  {['REF', 'Title', 'Operator', 'Cycle', 'Pri', 'Status', 'Term Date'].map((heading) => (
                    <th key={heading} className="px-4 py-3 font-medium">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-dim/50">
                {filtered.map((item) => (
                  <tr key={item.id} className="text-xs hover:bg-surface-hover transition-colors group">
                    <td className="px-4 py-3 font-mono text-text-tertiary">{item.id.slice(0, 6)}</td>
                    <td className="px-4 py-3 text-text-secondary group-hover:text-text-primary transition-colors min-w-[200px] truncate max-w-xs">{item.title}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                         <div className="h-4 w-4 rounded-full bg-accent-muted border border-accent/20 flex items-center justify-center text-[8px] text-accent font-mono">
                           {item.owner?.name?.substring(0,1).toUpperCase() ?? '-'}
                         </div>
                         <span className="font-mono text-[10px] text-text-secondary uppercase">{item.owner?.name?.split(' ')[0] ?? 'SYSTEM'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[10px] text-text-secondary uppercase tracking-wider">{item.sprint?.name ?? 'BACKLOG'}</td>
                    <td className="px-4 py-3"><PriorityBadge priority={item.priority} /></td>
                    <td className="px-4 py-2">
                       <select 
                        value={item.status} 
                        onChange={(event) => void patchActionItem(item.id, { status: event.target.value as 'todo' | 'in_progress' | 'done' })} 
                        className="bg-page border border-border-base px-2 py-1 text-[10px] font-mono text-text-secondary focus:outline-none focus:border-accent transition-all rounded-sm uppercase tracking-wider"
                       >
                        <option value="todo">TO DO</option><option value="in_progress">IN PROGRESS</option><option value="done">DONE</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 font-mono text-[10px] text-text-tertiary tracking-widest">{item.sprint?.end_date ?? 'TBD'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Query Returned Empty" description="Adjust your filters or generate new action items." />
        )}
      </div>
    </div>
  )
}
