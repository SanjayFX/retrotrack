import {
  addDemoSampleDataset,
  createDemoActionItem,
  createDemoSprint,
  deleteDemoActionItem,
  getDemoWorkspace,
  removeDemoProfile,
  updateDemoActionItem,
  upsertDemoProfile,
} from './demoStore'
import { getSupabaseErrorMessage, isSupabaseConfigured, supabase } from './supabase'
import { buildAnalyticsSnapshot, computeDashboardStats, hydrateActionItems } from './utils'
import type {
  ActionItemInput,
  ActionItemUpdate,
  AnalyticsSnapshot,
  DashboardStats,
  Profile,
  RetroWorkspace,
  SprintInput,
} from '../types/domain'

function toDateOnly(value: Date) {
  return value.toISOString().slice(0, 10)
}

function addDays(base: Date, days: number) {
  const next = new Date(base)
  next.setDate(next.getDate() + days)
  return next
}

async function readSupabaseWorkspace(): Promise<RetroWorkspace> {
  if (!supabase) {
    throw new Error('Supabase is not configured.')
  }
  const client = supabase as any

  const [profilesResult, sprintsResult, actionItemsResult] = await Promise.all([
    client.from('profiles').select('*').order('created_at', { ascending: false }),
    client.from('sprints').select('*').order('start_date', { ascending: false }),
    client
      .from('action_items')
      .select('*')
      .order('updated_at', { ascending: false }),
  ])

  const error =
    profilesResult.error ?? sprintsResult.error ?? actionItemsResult.error

  if (error) throw new Error(getSupabaseErrorMessage(error))

  const profiles = (profilesResult.data ?? []) as Array<{
    id: string
    name?: string | null
    email?: string | null
    role?: Profile['role'] | null
    created_at?: string | null
  }>
  const sprints = (sprintsResult.data ?? []) as Array<{
    id: string
    name: string
    goal?: string | null
    start_date?: string | null
    end_date?: string | null
    status?: RetroWorkspace['sprints'][number]['status'] | null
    created_by?: string | null
    created_at?: string | null
  }>
  const actionItems = (actionItemsResult.data ?? []) as Array<{
    id: string
    sprint_id?: string | null
    title: string
    description?: string | null
    category?: RetroWorkspace['actionItems'][number]['category'] | null
    owner_id?: string | null
    priority?: RetroWorkspace['actionItems'][number]['priority'] | null
    status?: RetroWorkspace['actionItems'][number]['status'] | null
    created_by?: string | null
    created_at?: string | null
    updated_at?: string | null
  }>

  return {
    profiles: profiles.map((profile) => ({
      id: profile.id,
      name: profile.name ?? 'Unknown User',
      email: profile.email ?? '',
      role: profile.role ?? 'team_member',
      created_at: profile.created_at ?? new Date().toISOString(),
    })),
    sprints: sprints.map((sprint) => ({
      id: sprint.id,
      name: sprint.name,
      goal: sprint.goal ?? null,
      start_date: sprint.start_date ?? null,
      end_date: sprint.end_date ?? null,
      status: sprint.status ?? 'planned',
      created_by: sprint.created_by ?? '',
      created_at: sprint.created_at ?? new Date().toISOString(),
    })),
    actionItems: actionItems.map((item) => ({
      id: item.id,
      sprint_id: item.sprint_id ?? '',
      title: item.title,
      description: item.description ?? null,
      category: item.category ?? 'start',
      owner_id: item.owner_id ?? null,
      priority: item.priority ?? 'medium',
      status: item.status ?? 'todo',
      created_by: item.created_by ?? '',
      created_at: item.created_at ?? new Date().toISOString(),
      updated_at: item.updated_at ?? new Date().toISOString(),
    })),
  }
}

export async function getWorkspace() {
  return isSupabaseConfigured ? readSupabaseWorkspace() : getDemoWorkspace()
}

export async function getHydratedActionItems() {
  const workspace = await getWorkspace()
  return hydrateActionItems(workspace)
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const workspace = await getWorkspace()
  return computeDashboardStats(workspace.sprints, workspace.actionItems)
}

export async function getProfiles() {
  const workspace = await getWorkspace()
  return workspace.profiles
}

export async function getAnalytics(): Promise<AnalyticsSnapshot> {
  const workspace = await getWorkspace()
  return buildAnalyticsSnapshot(workspace.sprints, workspace.actionItems)
}

export async function createSprint(input: SprintInput, createdBy: string) {
  if (!isSupabaseConfigured) {
    return createDemoSprint(input, createdBy)
  }

  if (!supabase) throw new Error('Supabase is not configured.')
  const client = supabase as any

  const { data, error } = await client
    .from('sprints')
    .insert({
      ...input,
      goal: input.goal || null,
      start_date: input.start_date || null,
      end_date: input.end_date || null,
      status: 'planned',
      created_by: createdBy,
    })
    .select('*')
    .single()

  if (error) throw new Error(getSupabaseErrorMessage(error))
  return data
}

export async function createActionItem(input: ActionItemInput, createdBy: string) {
  if (!isSupabaseConfigured) {
    return createDemoActionItem(input, createdBy)
  }

  if (!supabase) throw new Error('Supabase is not configured.')
  const client = supabase as any

  const { data, error } = await client
    .from('action_items')
    .insert({
      ...input,
      description: input.description || null,
      owner_id: input.owner_id,
      status: 'todo',
      created_by: createdBy,
    })
    .select('*')
    .single()

  if (error) throw new Error(getSupabaseErrorMessage(error))
  return data
}

export async function updateActionItem(id: string, patch: ActionItemUpdate) {
  if (!isSupabaseConfigured) {
    updateDemoActionItem(id, patch)
    return
  }

  if (!supabase) throw new Error('Supabase is not configured.')
  const client = supabase as any
  const { error } = await client.from('action_items').update(patch).eq('id', id)
  if (error) throw new Error(getSupabaseErrorMessage(error))
}

export async function deleteActionItem(id: string) {
  if (!isSupabaseConfigured) {
    deleteDemoActionItem(id)
    return
  }

  if (!supabase) throw new Error('Supabase is not configured.')
  const client = supabase as any
  const { error } = await client.from('action_items').delete().eq('id', id)
  if (error) throw new Error(getSupabaseErrorMessage(error))
}

export async function saveProfile(profile: Profile) {
  if (!isSupabaseConfigured) {
    return upsertDemoProfile(profile)
  }

  if (!supabase) throw new Error('Supabase is not configured.')
  const client = supabase as any
  const { error } = await client.from('profiles').upsert(profile)
  if (error) throw new Error(getSupabaseErrorMessage(error))
  return profile
}

export async function deleteProfile(id: string) {
  if (!isSupabaseConfigured) {
    removeDemoProfile(id)
    return
  }

  if (!supabase) throw new Error('Supabase is not configured.')
  const client = supabase as any
  await client.from('action_items').update({ owner_id: null }).eq('owner_id', id)
  const { error } = await client.from('profiles').delete().eq('id', id)
  if (error) throw new Error(getSupabaseErrorMessage(error))
}

export async function seedSampleData(createdBy: string) {
  if (!createdBy) {
    throw new Error('Missing authenticated profile id.')
  }

  if (!isSupabaseConfigured) {
    return addDemoSampleDataset(createdBy)
  }

  if (!supabase) throw new Error('Supabase is not configured.')
  const client = supabase as any

  const workspace = await readSupabaseWorkspace()
  const actor = workspace.profiles.find((profile) => profile.id === createdBy)
  if (actor && actor.role !== 'scrum_master') {
    throw new Error('Only Scrum Master can seed sample dataset.')
  }

  const teamMembers = workspace.profiles.filter((profile) => profile.role === 'team_member')
  const primaryOwner = teamMembers[0]?.id ?? null
  const secondaryOwner = teamMembers[1]?.id ?? primaryOwner
  const stamp = Date.now().toString().slice(-6)
  const now = new Date()

  const sprintPayload = [
    {
      name: `Sample Active Sprint ${stamp}`,
      goal: 'Validate realtime updates and dashboard widgets with fresh data.',
      start_date: toDateOnly(now),
      end_date: toDateOnly(addDays(now, 14)),
      status: 'active',
      created_by: createdBy,
    },
    {
      name: `Sample Completed Sprint ${stamp}`,
      goal: 'Backfill analytics velocity and completion metrics.',
      start_date: toDateOnly(addDays(now, -20)),
      end_date: toDateOnly(addDays(now, -6)),
      status: 'completed',
      created_by: createdBy,
    },
  ]

  const { data: sprintRows, error: sprintError } = await client
    .from('sprints')
    .insert(sprintPayload)
    .select('id,name,status')

  if (sprintError) throw new Error(getSupabaseErrorMessage(sprintError))
  if (!sprintRows || sprintRows.length < 2) {
    throw new Error('Unable to create sample sprints.')
  }

  const activeSprint = sprintRows.find((row: any) => row.status === 'active') ?? sprintRows[0]
  const completedSprint = sprintRows.find((row: any) => row.status === 'completed') ?? sprintRows[1]

  const actionPayload = [
    {
      sprint_id: activeSprint.id,
      title: `Automate retro summary handoff ${stamp}`,
      description: 'Publish summary notes to the team channel within 15 minutes.',
      category: 'start',
      owner_id: primaryOwner,
      priority: 'high',
      status: 'in_progress',
      created_by: createdBy,
    },
    {
      sprint_id: activeSprint.id,
      title: `Stop carrying unowned actions ${stamp}`,
      description: 'Every action item must be assigned before sprint close.',
      category: 'stop',
      owner_id: null,
      priority: 'high',
      status: 'todo',
      created_by: createdBy,
    },
    {
      sprint_id: activeSprint.id,
      title: `Continue bug triage slot ${stamp}`,
      description: 'Keep Friday triage to reduce spillover.',
      category: 'continue',
      owner_id: secondaryOwner,
      priority: 'medium',
      status: 'done',
      created_by: createdBy,
    },
    {
      sprint_id: completedSprint.id,
      title: `Track definition-of-done checklist ${stamp}`,
      description: 'Use a shared checklist before moving items to Done.',
      category: 'start',
      owner_id: primaryOwner,
      priority: 'low',
      status: 'done',
      created_by: createdBy,
    },
    {
      sprint_id: completedSprint.id,
      title: `Improve sprint planning prep ${stamp}`,
      description: 'Add pre-planning notes one day before planning ceremony.',
      category: 'continue',
      owner_id: secondaryOwner,
      priority: 'medium',
      status: 'done',
      created_by: createdBy,
    },
  ]

  const { error: actionError } = await client.from('action_items').insert(actionPayload)
  if (actionError) throw new Error(getSupabaseErrorMessage(actionError))

  return {
    sprints: sprintPayload.length,
    actionItems: actionPayload.length,
    sprintNames: sprintPayload.map((sprint) => sprint.name),
  }
}
