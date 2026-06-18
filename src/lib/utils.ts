import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type {
  ActionItem,
  ActionItemWithContext,
  ActivityDatum,
  AnalyticsSnapshot,
  DashboardStats,
  DistributionDatum,
  HealthMetric,
  IncidentReportMetric,
  Profile,
  RetroWorkspace,
  Sprint,
  TimelineSeries,
} from '../types/domain'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(value?: string | null) {
  if (!value) return 'TBD'
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export function formatShortDate(value?: string | null) {
  if (!value) return 'TBD'
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(value))
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function computeDashboardStats(
  sprints: Sprint[],
  actionItems: ActionItem[],
): DashboardStats {
  const openActions = actionItems.filter((item) => item.status !== 'done').length
  const activeSprints = sprints.filter((sprint) => sprint.status === 'active').length
  const latestCompletedSprint = [...sprints]
    .filter((sprint) => sprint.status === 'completed')
    .sort((a, b) => (b.end_date ?? '').localeCompare(a.end_date ?? ''))[0]

  const latestCompletionItems = latestCompletedSprint
    ? actionItems.filter((item) => item.sprint_id === latestCompletedSprint.id)
    : []

  const doneCount = latestCompletionItems.filter((item) => item.status === 'done').length
  const lastSprintCompletion = latestCompletionItems.length
    ? Math.round((doneCount / latestCompletionItems.length) * 100)
    : 0

  return { openActions, activeSprints, lastSprintCompletion }
}

export function hydrateActionItems(
  workspace: RetroWorkspace,
): ActionItemWithContext[] {
  const profileMap = new Map(workspace.profiles.map((profile) => [profile.id, profile]))
  const sprintMap = new Map(workspace.sprints.map((sprint) => [sprint.id, sprint]))

  return workspace.actionItems.map((item) => ({
    ...item,
    owner: item.owner_id ? profileMap.get(item.owner_id) ?? null : null,
    sprint: sprintMap.get(item.sprint_id) ?? null,
  }))
}

function aggregateByName(entries: string[]): DistributionDatum[] {
  const counts = entries.reduce<Record<string, number>>((acc, entry) => {
    acc[entry] = (acc[entry] ?? 0) + 1
    return acc
  }, {})

  return Object.entries(counts).map(([name, value]) => ({ name, value }))
}

function clampPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)))
}

function percentChange(current: number, previous: number) {
  if (previous === 0) return current > 0 ? '+100%' : '0%'
  const change = Math.round(((current - previous) / previous) * 100)
  return `${change > 0 ? '+' : ''}${change}%`
}

function dayKey(value: Date) {
  const key = new Date(value)
  key.setHours(0, 0, 0, 0)
  return key.toISOString().slice(0, 10)
}

function dateFromItem(item: ActionItem) {
  return new Date(item.updated_at || item.created_at)
}

export function buildActivityData(actionItems: ActionItem[]): ActivityDatum[] {
  const formatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' })
  const today = new Date()

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (6 - index))
    const key = dayKey(date)
    const value = actionItems.filter((item) => dayKey(dateFromItem(item)) === key).length
    return {
      day: formatter.format(date).slice(0, 2),
      value,
    }
  })
}

export function buildHealthMetrics(
  sprints: Sprint[],
  actionItems: ActionItem[],
  myItems: ActionItem[],
): HealthMetric[] {
  const completed = actionItems.filter((item) => item.status === 'done').length
  const assigned = actionItems.filter((item) => item.owner_id).length
  const open = actionItems.filter((item) => item.status !== 'done').length
  const highOpen = actionItems.filter((item) => item.priority === 'high' && item.status !== 'done').length
  const activeSprintCount = sprints.filter((sprint) => sprint.status === 'active').length
  const completedSprintCount = sprints.filter((sprint) => sprint.status === 'completed').length
  const total = actionItems.length || 1

  return [
    { metric: 'Velocity', current: clampPercent((completed / total) * 100), target: 85 },
    { metric: 'Ownership', current: clampPercent((assigned / total) * 100), target: 75 },
    { metric: 'Backlog', current: clampPercent(100 - (open / total) * 100), target: 70 },
    { metric: 'Throughput', current: clampPercent((completedSprintCount / Math.max(sprints.length, 1)) * 100), target: activeSprintCount ? 80 : 60 },
    { metric: 'Quality', current: clampPercent(100 - (highOpen / total) * 100 - Math.max(myItems.length - 3, 0) * 5), target: 85 },
  ]
}

function buildTimelineSeries(actionItems: ActionItem[]): TimelineSeries[] {
  const statuses = [
    { key: 'Todo', status: 'todo' },
    { key: 'In Progress', status: 'in_progress' },
    { key: 'Done', status: 'done' },
  ] as const
  const today = new Date()
  const days = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (29 - index))
    date.setHours(0, 0, 0, 0)
    return date
  })

  return statuses.map((entry) => ({
    key: entry.key,
    data: days.map((date) => ({
      key: date,
      data: actionItems.filter(
        (item) => item.status === entry.status && dayKey(dateFromItem(item)) === dayKey(date),
      ).length,
    })),
  }))
}

function buildIncidentMetrics(actionItems: ActionItem[]): IncidentReportMetric[] {
  const highOpen = actionItems.filter((item) => item.priority === 'high' && item.status !== 'done').length
  const completed = actionItems.filter((item) => item.status === 'done').length
  const assigned = actionItems.filter((item) => item.owner_id).length
  const total = actionItems.length || 1

  return [
    { id: 'high-open', label: 'High Priority Open', value: `${highOpen}`, trend: highOpen ? 'Needs focus' : 'Clear' },
    { id: 'completion', label: 'Completion Rate', value: `${clampPercent((completed / total) * 100)}%`, trend: `${completed}/${total}` },
    { id: 'ownership', label: 'Ownership Coverage', value: `${clampPercent((assigned / total) * 100)}%`, trend: `${assigned}/${total}` },
  ]
}

export function buildAnalyticsSnapshot(
  sprints: Sprint[],
  actionItems: ActionItem[],
): AnalyticsSnapshot {
  const velocity = sprints
    .slice()
    .sort((a, b) => (a.start_date ?? '').localeCompare(b.start_date ?? ''))
    .map((sprint) => {
      const sprintItems = actionItems.filter((item) => item.sprint_id === sprint.id)
      const completed = sprintItems.filter((item) => item.status === 'done').length
      return {
        sprint: sprint.name,
        completed,
        completionRate: sprintItems.length ? clampPercent((completed / sprintItems.length) * 100) : 0,
        total: sprintItems.length,
      }
    })

  const now = new Date()
  const currentWindowStart = new Date(now)
  currentWindowStart.setDate(now.getDate() - 7)
  const previousWindowStart = new Date(now)
  previousWindowStart.setDate(now.getDate() - 14)
  const currentWindow = actionItems.filter((item) => dateFromItem(item) >= currentWindowStart)
  const previousWindow = actionItems.filter((item) => {
    const date = dateFromItem(item)
    return date >= previousWindowStart && date < currentWindowStart
  })
  const criticalCount = actionItems.filter((item) => item.priority === 'high' && item.status !== 'done').length
  const previousCriticalCount = previousWindow.filter((item) => item.priority === 'high' && item.status !== 'done').length

  return {
    velocity,
    completionRate: aggregateByName(actionItems.map((item) => item.status)),
    themeDistribution: aggregateByName(actionItems.map((item) => item.category)),
    priorityBreakdown: aggregateByName(actionItems.map((item) => item.priority)),
    incidentReport: {
      series: buildTimelineSeries(actionItems),
      metrics: buildIncidentMetrics(actionItems),
      criticalCount,
      totalCount: actionItems.length,
      criticalTrend: percentChange(criticalCount, previousCriticalCount),
      totalTrend: percentChange(currentWindow.length, previousWindow.length),
    },
  }
}

export function sortRecentSprints(sprints: Sprint[]) {
  return [...sprints]
    .sort((a, b) => (b.start_date ?? '').localeCompare(a.start_date ?? ''))
    .slice(0, 3)
}

export function getAssignableProfiles(profiles: Profile[]) {
  return profiles.filter((profile) => profile.role === 'team_member')
}

export function isScrumMaster(profile?: Profile | null) {
  return profile?.role === 'scrum_master'
}
