import type {
  ActionItem,
  ActionItemInput,
  ActionItemUpdate,
  Profile,
  RetroWorkspace,
  Sprint,
  SprintInput,
} from '../types/domain'

const STORAGE_KEY = 'retrotrack.demo.workspace'

function nowIso() {
  return new Date().toISOString()
}

function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`
}

const seededProfiles: Profile[] = [
  {
    id: 'profile-sm',
    name: 'Maya Srinivasan',
    email: 'maya@retrotrack.dev',
    role: 'scrum_master',
    created_at: nowIso(),
  },
  {
    id: 'profile-dev-1',
    name: 'Rohan Patel',
    email: 'rohan@retrotrack.dev',
    role: 'team_member',
    created_at: nowIso(),
  },
  {
    id: 'profile-dev-2',
    name: 'Ava Johnson',
    email: 'ava@retrotrack.dev',
    role: 'team_member',
    created_at: nowIso(),
  },
  {
    id: 'profile-po',
    name: 'Lina Brooks',
    email: 'lina@retrotrack.dev',
    role: 'product_owner',
    created_at: nowIso(),
  },
]

const seededSprints: Sprint[] = [
  {
    id: 'sprint-active',
    name: 'Sprint 12',
    goal: 'Improve release confidence and cut QA churn',
    start_date: '2026-03-18',
    end_date: '2026-03-31',
    status: 'active',
    created_by: 'profile-sm',
    created_at: nowIso(),
  },
  {
    id: 'sprint-completed',
    name: 'Sprint 11',
    goal: 'Stabilize onboarding metrics',
    start_date: '2026-03-01',
    end_date: '2026-03-14',
    status: 'completed',
    created_by: 'profile-sm',
    created_at: nowIso(),
  },
]

const seededActionItems: ActionItem[] = [
  {
    id: 'action-1',
    sprint_id: 'sprint-active',
    title: 'Automate smoke tests before demo day',
    description: 'Run a short regression suite for core flows every Thursday.',
    category: 'start',
    owner_id: 'profile-dev-1',
    priority: 'high',
    status: 'in_progress',
    created_by: 'profile-sm',
    created_at: nowIso(),
    updated_at: nowIso(),
  },
  {
    id: 'action-2',
    sprint_id: 'sprint-active',
    title: 'Stop merging items without owners',
    description: 'Every retro outcome must have an explicit owner.',
    category: 'stop',
    owner_id: null,
    priority: 'medium',
    status: 'todo',
    created_by: 'profile-sm',
    created_at: nowIso(),
    updated_at: nowIso(),
  },
  {
    id: 'action-3',
    sprint_id: 'sprint-completed',
    title: 'Continue weekly bug triage',
    description: 'The Friday triage slot reduced spillover effectively.',
    category: 'continue',
    owner_id: 'profile-dev-2',
    priority: 'low',
    status: 'done',
    created_by: 'profile-sm',
    created_at: nowIso(),
    updated_at: nowIso(),
  },
]

function seedWorkspace(): RetroWorkspace {
  return {
    profiles: seededProfiles,
    sprints: seededSprints,
    actionItems: seededActionItems,
  }
}

export function getDemoWorkspace(): RetroWorkspace {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    const seeded = seedWorkspace()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
    return seeded
  }

  return JSON.parse(raw) as RetroWorkspace
}

function saveWorkspace(workspace: RetroWorkspace) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace))
  window.dispatchEvent(new Event('retrotrack-demo-sync'))
}

export function resetDemoWorkspace() {
  saveWorkspace(seedWorkspace())
}

export function upsertDemoProfile(profile: Profile) {
  const workspace = getDemoWorkspace()
  const profiles = workspace.profiles.some((entry) => entry.id === profile.id)
    ? workspace.profiles.map((entry) => (entry.id === profile.id ? profile : entry))
    : [...workspace.profiles, profile]
  saveWorkspace({ ...workspace, profiles })
  return profile
}

export function removeDemoProfile(id: string) {
  const workspace = getDemoWorkspace()
  saveWorkspace({
    ...workspace,
    profiles: workspace.profiles.filter((profile) => profile.id !== id),
    actionItems: workspace.actionItems.map((item) =>
      item.owner_id === id ? { ...item, owner_id: null, updated_at: nowIso() } : item,
    ),
  })
}

export function createDemoSprint(input: SprintInput, createdBy: string): Sprint {
  const workspace = getDemoWorkspace()
  const sprint: Sprint = {
    id: createId('sprint'),
    ...input,
    goal: input.goal || null,
    start_date: input.start_date || null,
    end_date: input.end_date || null,
    status: 'planned',
    created_by: createdBy,
    created_at: nowIso(),
  }
  saveWorkspace({ ...workspace, sprints: [sprint, ...workspace.sprints] })
  return sprint
}

export function createDemoActionItem(input: ActionItemInput, createdBy: string) {
  const workspace = getDemoWorkspace()
  const actionItem: ActionItem = {
    id: createId('action'),
    ...input,
    description: input.description || null,
    owner_id: input.owner_id,
    status: 'todo',
    created_by: createdBy,
    created_at: nowIso(),
    updated_at: nowIso(),
  }
  saveWorkspace({
    ...workspace,
    actionItems: [actionItem, ...workspace.actionItems],
  })
  return actionItem
}

export function updateDemoActionItem(id: string, patch: ActionItemUpdate) {
  const workspace = getDemoWorkspace()
  const actionItems = workspace.actionItems.map((item) =>
    item.id === id
      ? {
          ...item,
          ...patch,
          updated_at: nowIso(),
        }
      : item,
  )
  saveWorkspace({ ...workspace, actionItems })
}

export function deleteDemoActionItem(id: string) {
  const workspace = getDemoWorkspace()
  saveWorkspace({
    ...workspace,
    actionItems: workspace.actionItems.filter((item) => item.id !== id),
  })
}

function toDateOnly(value: Date) {
  return value.toISOString().slice(0, 10)
}

function addDays(base: Date, days: number) {
  const next = new Date(base)
  next.setDate(next.getDate() + days)
  return next
}

export function addDemoSampleDataset(createdBy: string) {
  const workspace = getDemoWorkspace()
  const stamp = Date.now().toString().slice(-6)
  const now = nowIso()

  const activeSprintId = createId('sprint')
  const completedSprintId = createId('sprint')
  const today = new Date()

  const activeSprint: Sprint = {
    id: activeSprintId,
    name: `Sample Active Sprint ${stamp}`,
    goal: 'Validate realtime updates and dashboard widgets with fresh data.',
    start_date: toDateOnly(today),
    end_date: toDateOnly(addDays(today, 14)),
    status: 'active',
    created_by: createdBy,
    created_at: now,
  }

  const completedSprint: Sprint = {
    id: completedSprintId,
    name: `Sample Completed Sprint ${stamp}`,
    goal: 'Backfill analytics velocity and completion metrics.',
    start_date: toDateOnly(addDays(today, -20)),
    end_date: toDateOnly(addDays(today, -6)),
    status: 'completed',
    created_by: createdBy,
    created_at: now,
  }

  const teamMembers = workspace.profiles.filter((profile) => profile.role === 'team_member')
  const primaryOwner = teamMembers[0]?.id ?? null
  const secondaryOwner = teamMembers[1]?.id ?? primaryOwner

  const nextActionItems: ActionItem[] = [
    {
      id: createId('action'),
      sprint_id: activeSprintId,
      title: `Automate retro summary handoff ${stamp}`,
      description: 'Publish summary notes to the team channel within 15 minutes.',
      category: 'start',
      owner_id: primaryOwner,
      priority: 'high',
      status: 'in_progress',
      created_by: createdBy,
      created_at: now,
      updated_at: now,
    },
    {
      id: createId('action'),
      sprint_id: activeSprintId,
      title: `Stop carrying unowned actions ${stamp}`,
      description: 'Every action item must be assigned before sprint close.',
      category: 'stop',
      owner_id: null,
      priority: 'high',
      status: 'todo',
      created_by: createdBy,
      created_at: now,
      updated_at: now,
    },
    {
      id: createId('action'),
      sprint_id: activeSprintId,
      title: `Continue bug triage slot ${stamp}`,
      description: 'Keep Friday triage to reduce spillover.',
      category: 'continue',
      owner_id: secondaryOwner,
      priority: 'medium',
      status: 'done',
      created_by: createdBy,
      created_at: now,
      updated_at: now,
    },
    {
      id: createId('action'),
      sprint_id: completedSprintId,
      title: `Track definition-of-done checklist ${stamp}`,
      description: 'Use a shared checklist before moving items to Done.',
      category: 'start',
      owner_id: primaryOwner,
      priority: 'low',
      status: 'done',
      created_by: createdBy,
      created_at: now,
      updated_at: now,
    },
    {
      id: createId('action'),
      sprint_id: completedSprintId,
      title: `Improve sprint planning prep ${stamp}`,
      description: 'Add pre-planning notes one day before planning ceremony.',
      category: 'continue',
      owner_id: secondaryOwner,
      priority: 'medium',
      status: 'done',
      created_by: createdBy,
      created_at: now,
      updated_at: now,
    },
  ]

  saveWorkspace({
    ...workspace,
    sprints: [activeSprint, completedSprint, ...workspace.sprints],
    actionItems: [...nextActionItems, ...workspace.actionItems],
  })

  return {
    sprints: 2,
    actionItems: nextActionItems.length,
    sprintNames: [activeSprint.name, completedSprint.name],
  }
}
