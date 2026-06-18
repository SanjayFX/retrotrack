export type UserRole = 'scrum_master' | 'team_member' | 'product_owner'
export type SprintStatus = 'active' | 'completed' | 'planned'
export type ActionCategory = 'start' | 'stop' | 'continue'
export type ActionPriority = 'high' | 'medium' | 'low'
export type ActionStatus = 'todo' | 'in_progress' | 'done'

export interface Profile {
  id: string
  name: string
  email: string
  role: UserRole
  created_at: string
}

export interface Sprint {
  id: string
  name: string
  goal: string | null
  start_date: string | null
  end_date: string | null
  status: SprintStatus
  created_by: string
  created_at: string
}

export interface ActionItem {
  id: string
  sprint_id: string
  title: string
  description: string | null
  category: ActionCategory
  owner_id: string | null
  priority: ActionPriority
  status: ActionStatus
  created_by: string
  created_at: string
  updated_at: string
}

export interface ActionItemWithContext extends ActionItem {
  owner: Profile | null
  sprint: Sprint | null
}

export interface DashboardStats {
  openActions: number
  activeSprints: number
  lastSprintCompletion: number
}

export interface VelocityDatum {
  sprint: string
  completed: number
  completionRate: number
  total: number
}

export interface DistributionDatum {
  name: string
  value: number
}

export interface ActivityDatum {
  day: string
  value: number
}

export interface HealthMetric {
  metric: string
  current: number
  target: number
}

export interface TimelinePoint {
  key: Date
  data: number
}

export interface TimelineSeries {
  key: string
  data: TimelinePoint[]
}

export interface IncidentReportMetric {
  id: string
  label: string
  value: string
  trend: string
}

export interface IncidentReportSnapshot {
  series: TimelineSeries[]
  metrics: IncidentReportMetric[]
  criticalCount: number
  totalCount: number
  criticalTrend: string
  totalTrend: string
}

export interface AnalyticsSnapshot {
  velocity: VelocityDatum[]
  completionRate: DistributionDatum[]
  themeDistribution: DistributionDatum[]
  priorityBreakdown: DistributionDatum[]
  incidentReport: IncidentReportSnapshot
}

export interface RetroWorkspace {
  profiles: Profile[]
  sprints: Sprint[]
  actionItems: ActionItem[]
}

export interface SprintInput {
  name: string
  goal: string
  start_date: string
  end_date: string
}

export interface ActionItemInput {
  sprint_id: string
  title: string
  description: string
  category: ActionCategory
  owner_id: string | null
  priority: ActionPriority
}

export interface ActionItemUpdate {
  title?: string
  description?: string
  owner_id?: string | null
  priority?: ActionPriority
  status?: ActionStatus
}
