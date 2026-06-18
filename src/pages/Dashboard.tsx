import { Activity, CheckCheck, Flag, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { StatsCard } from '../components/StatsCard'
import { SprintCard } from '../components/SprintCard'
import { ActionItemCard } from '../components/ActionItemCard'
import { EmptyState } from '../components/EmptyState'
import { LoadingSkeleton } from '../components/LoadingSkeleton'
import { Modal } from '../components/Modal'
import { ActivityChartCard } from '@/components/ui/activity-chart-card'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '../hooks/useAuth'
import { useSprints } from '../hooks/useSprints'
import { useActionItems } from '../hooks/useActionItems'
import { buildActivityData, buildHealthMetrics, computeDashboardStats, sortRecentSprints } from '../lib/utils'

export function Dashboard() {
  const { profile } = useAuth()
  const { sprints, loading: loadingSprints, addSprint } = useSprints(profile?.id)
  const { actionItems, loading: loadingItems } = useActionItems()
  const [isModalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    name: '',
    goal: '',
    start_date: '',
    end_date: '',
  })

  const stats = useMemo(
    () => computeDashboardStats(sprints, actionItems),
    [actionItems, sprints],
  )
  const recentSprints = sortRecentSprints(sprints)
  const myItems = actionItems.filter((item) => item.owner_id === profile?.id)
  const weeklyActivityData = useMemo(() => buildActivityData(actionItems), [actionItems])
  const healthMetrics = useMemo(
    () => buildHealthMetrics(sprints, actionItems, myItems),
    [actionItems, myItems, sprints],
  )

  async function onCreateSprint(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form.name) return
    await addSprint(form)
    setModalOpen(false)
    setForm({ name: '', goal: '', start_date: '', end_date: '' })
  }

  return (
    <div className="grid gap-4">
      
      {/* Top Banner / Hero */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border-base">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-text-primary">System Overview</h1>
          <p className="text-sm text-text-tertiary mt-1 font-mono uppercase tracking-wider">
            Realtime Retrospective Telemetry
          </p>
        </div>
        <button 
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-[#09090b] px-4 py-2 font-medium text-sm transition-all shadow-[0_0_15px_rgba(255,128,0,0.15)] hover:shadow-[0_0_20px_rgba(255,128,0,0.3)] rounded-sm"
        >
          <Plus size={16} strokeWidth={2.5} />
          New Sprint
        </button>
      </div>

      {/* Stats row */}
      <section className="grid gap-3 md:grid-cols-3">
        <StatsCard label="Open Actions" value={stats.openActions} detail="Pending execution" icon={<Flag size={16} />} />
        <StatsCard label="Active Sprints" value={stats.activeSprints} detail="Currently running" icon={<Activity size={16} />} />
        <StatsCard label="Completion Rate" value={`${stats.lastSprintCompletion}%`} detail="Previous cycle efficiency" icon={<CheckCheck size={16} />} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <ActivityChartCard title="Execution Load" totalValue={`${stats.openActions}`} data={weeklyActivityData} />
        <Card className="min-h-[172px]">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-base">
              Squad Health
            </CardTitle>
            <CardDescription className="text-xs">Current baseline vs target profile</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2.5 p-4 pt-0">
            {healthMetrics.map((metric) => {
              const current = Math.min(metric.current, 100)
              const target = Math.min(metric.target, 100)
              return (
                <div key={metric.metric} className="grid gap-1">
                  <div className="flex items-center justify-between gap-3 text-[10px] font-mono uppercase tracking-wider">
                    <span className="text-text-tertiary">{metric.metric}</span>
                    <span className="text-text-secondary">{current}% / {target}%</span>
                  </div>
                  <div className="relative h-2 overflow-hidden rounded-sm bg-page">
                    <div
                      className="absolute left-0 top-0 h-full rounded-sm bg-accent"
                      style={{ width: `${current}%` }}
                    />
                    <div
                      className="absolute top-0 h-full w-px bg-status-success"
                      style={{ left: `${target}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </section>

      {/* Main Grid */}
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left Col: Recent Sprints */}
        <div className="flex flex-col gap-3 border border-border-base bg-surface p-4 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent to-transparent opacity-20 group-hover:opacity-100 transition-opacity duration-1000"></div>
          
          <div className="flex items-center justify-between border-b border-border-dim pb-3">
            <div>
              <h2 className="text-[11px] font-mono text-text-tertiary tracking-[0.2em] uppercase">Sprint Cycles</h2>
              <p className="text-lg font-medium text-text-primary mt-1">Recent Executions</p>
            </div>
          </div>
          
          <div className="grid gap-3">
            {loadingSprints
              ? Array.from({ length: 3 }).map((_, index) => <LoadingSkeleton key={index} className="h-24" />)
              : recentSprints.length > 0
                ? recentSprints.map((sprint) => <SprintCard key={sprint.id} sprint={sprint} actionCount={actionItems.filter((item) => item.sprint_id === sprint.id).length} />)
                : <EmptyState title="No active cycles" description="Initialize a sprint to begin tracking telemetry." />}
          </div>
        </div>

        {/* Right Col: My Action Items */}
        <div className="flex flex-col gap-3 border border-border-base bg-surface p-4 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-border-glow to-transparent opacity-20 group-hover:opacity-100 transition-opacity duration-1000"></div>

          <div className="flex items-center justify-between border-b border-border-dim pb-3">
            <div>
              <h2 className="text-[11px] font-mono text-text-tertiary tracking-[0.2em] uppercase">My Queue</h2>
              <p className="text-lg font-medium text-text-primary mt-1">Assigned Tasks</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_8px_rgba(255,128,0,0.6)]"></div>
          </div>

          <div className="flex flex-col gap-3">
            {loadingItems
              ? Array.from({ length: 3 }).map((_, index) => <LoadingSkeleton key={index} className="h-20" />)
              : myItems.length > 0
                ? myItems.map((item) => <ActionItemCard key={item.id} item={item} />)
                : <EmptyState title="Queue Empty" description="All tasks resolved or unassigned." />}
          </div>
        </div>
      </section>

      {/* Modal is unchanged here, would need its own styling pass ideally */}
      <Modal open={isModalOpen} onClose={() => setModalOpen(false)} title="Initialize Sprint">
        <form onSubmit={onCreateSprint} className="flex flex-col gap-4 mt-2">
          {[
            ['name', 'IDENTIFIER (NAME)', 'text'],
            ['goal', 'PRIMARY OBJECTIVE', 'text'],
            ['start_date', 'COMMENCEMENT DATE', 'date'],
            ['end_date', 'TERMINATION DATE', 'date'],
          ].map(([key, label, type]) => (
            <label key={key} className="flex flex-col gap-1.5 focus-within:text-accent transition-colors">
              <span className="text-[10px] font-mono tracking-widest text-text-tertiary">{label}</span>
              <input 
                type={type} 
                required={key !== 'goal'}
                value={form[key as keyof typeof form]} 
                onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} 
                className="bg-page border border-border-base rounded-sm px-3 py-2.5 text-sm text-text-primary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all" 
              />
            </label>
          ))}
          <div className="flex justify-end pt-2">
            <button type="submit" className="bg-accent hover:bg-accent-hover text-[#09090b] px-6 py-2 rounded-sm text-sm font-semibold tracking-wide transition-all shadow-[0_0_15px_rgba(255,128,0,0.15)] inline-flex">
              EXECUTE
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
