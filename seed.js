/**
 * RetroTrack Demo Seed Script
 * Run from project root: node seed.js
 */
const BASE = 'https://papjwyngjlrmxbdgurnw.supabase.co'
const SVC  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBhcGp3eW5namxybXhiZGd1cm53Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDI5NjM3MCwiZXhwIjoyMDg5ODcyMzcwfQ.21CaqP5oR69YG7dsxF5Ui-3C3fcWTmKfo9D1S8wlNx8'

async function api(method, path, body, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { apikey: SVC, Authorization: `Bearer ${SVC}`, 'Content-Type': 'application/json', Prefer: 'return=representation,resolution=merge-duplicates' },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok && options.throwOnError !== false) {
    const detail = data?.message || data?.details || text || `HTTP ${res.status}`
    throw new Error(`${method} ${path} failed: ${detail}`)
  }
  return { status: res.status, data }
}

async function ensureSprint(input) {
  const name = encodeURIComponent(input.name)
  const { data: existing } = await api('GET', `/rest/v1/sprints?select=id,name&name=eq.${name}&limit=1`)
  if (Array.isArray(existing) && existing[0]?.id) {
    const { data } = await api('PATCH', `/rest/v1/sprints?id=eq.${existing[0].id}`, input)
    return data?.[0] || existing[0]
  }

  const { data } = await api('POST', '/rest/v1/sprints', input)
  return data?.[0]
}

async function ensureDemoUser(user) {
  const createPayload = { ...user, email_confirm: true }
  const { status, data } = await api('POST', '/auth/v1/admin/users', createPayload, { throwOnError: false })
  let id = data?.id

  if (!id) {
    const { data: existingUsers } = await api('GET', '/auth/v1/admin/users?page=1&per_page=100')
    id = existingUsers?.users?.find((existing) => existing.email === user.email)?.id
  }

  if (!id) return { id: null, status }

  await api('PUT', `/auth/v1/admin/users/${id}`, {
    password: user.password,
    email_confirm: true,
    user_metadata: user.user_metadata,
  })

  return { id, status }
}

async function main() {
  console.log('=== RetroTrack Demo Seeder ===\n')

  const users = [
    { email: 'scrum@retrotrack.dev', password: 'RetroTrack123!', user_metadata: { name: 'Maya Scrum',  role: 'scrum_master'  } },
    { email: 'alex@retrotrack.dev',  password: 'RetroTrack123!', user_metadata: { name: 'Alex Rivera', role: 'team_member'   } },
    { email: 'priya@retrotrack.dev', password: 'RetroTrack123!', user_metadata: { name: 'Priya Shah',  role: 'team_member'   } },
    { email: 'po@retrotrack.dev',    password: 'RetroTrack123!', user_metadata: { name: 'Jordan Lee',  role: 'product_owner' } },
  ]
  const ids = {}
  for (const u of users) {
    const { id, status } = await ensureDemoUser(u)
    ids[u.email] = id
    console.log(id ? `✓ ${u.email} confirmed` : `✗ ${u.email} (status ${status})`)
  }

  const [scrumId, alexId, priyaId, poId] = ['scrum@retrotrack.dev','alex@retrotrack.dev','priya@retrotrack.dev','po@retrotrack.dev'].map(e => ids[e])
  if (!scrumId) { console.error('Abort: no scrum master ID'); process.exit(1) }

  await api('POST', '/rest/v1/profiles', [
    { id: scrumId, name: 'Maya Scrum',  email: 'scrum@retrotrack.dev', role: 'scrum_master'  },
    { id: alexId,  name: 'Alex Rivera', email: 'alex@retrotrack.dev',  role: 'team_member'   },
    { id: priyaId, name: 'Priya Shah',  email: 'priya@retrotrack.dev', role: 'team_member'   },
    { id: poId,    name: 'Jordan Lee',  email: 'po@retrotrack.dev',    role: 'product_owner' },
  ].filter(p => p.id))
  console.log('\n✓ Profiles upserted')

  const sprintInputs = [
    { name:'Sprint 1 - Core MVP',           goal:'Deliver auth, retro board, sprint mgmt, and analytics MVP',           start_date:'2026-02-01', end_date:'2026-02-14', status:'completed', created_by:scrumId },
    { name:'Sprint 2 - Analytics & Export', goal:'Add CSV export, velocity chart, sprint planner, team settings',        start_date:'2026-02-15', end_date:'2026-02-28', status:'completed', created_by:scrumId },
    { name:'Sprint 3 - Scale & Quality',    goal:'Code splitting, CI pipeline, component tests, accessibility',          start_date:'2026-04-28', end_date:'2026-05-11', status:'active',    created_by:scrumId },
  ]
  const sprintsData = []
  for (const sprint of sprintInputs) {
    sprintsData.push(await ensureSprint(sprint))
  }
  const sids = {}
  if (Array.isArray(sprintsData)) for (const s of sprintsData) sids[s.name] = s.id
  if (!Object.keys(sids).length) {
    const { data: ex } = await api('GET', '/rest/v1/sprints?select=id,name&limit=10')
    if (Array.isArray(ex)) for (const s of ex) sids[s.name] = s.id
  }
  const [s1,s2,s3] = ['Sprint 1 - Core MVP','Sprint 2 - Analytics & Export','Sprint 3 - Scale & Quality'].map(n => sids[n])
  console.log(`✓ Sprints: ${Object.keys(sids).length} created`)

  const sprintIds = [s1, s2, s3].filter(Boolean)
  if (sprintIds.length) {
    await api('DELETE', `/rest/v1/action_items?sprint_id=in.(${sprintIds.join(',')})`)
  }

  const items = [
    ...(s1?[
      {sprint_id:s1,title:'User auth - login & register',description:'Supabase Auth with role selection',category:'start',priority:'high',status:'done',created_by:scrumId,owner_id:scrumId},
      {sprint_id:s1,title:'Retrospective board (Start/Stop/Continue)',description:'Three-column board with Supabase realtime',category:'start',priority:'high',status:'done',created_by:scrumId,owner_id:alexId},
      {sprint_id:s1,title:'Sprint creation and management',description:'Sprint form with date validation and status flow',category:'start',priority:'high',status:'done',created_by:scrumId,owner_id:priyaId},
      {sprint_id:s1,title:'Live analytics dashboard',description:'Four Recharts graphs: Throughput, Status, Category, Priority',category:'start',priority:'medium',status:'done',created_by:scrumId,owner_id:alexId},
      {sprint_id:s1,title:'Stop skipping code reviews',description:'All PRs must be reviewed before merge',category:'stop',priority:'high',status:'done',created_by:scrumId,owner_id:null},
      {sprint_id:s1,title:'Continue daily stand-ups',description:'10-minute daily sync keeps the team aligned',category:'continue',priority:'medium',status:'done',created_by:scrumId,owner_id:scrumId},
    ]:[]),
    ...(s2?[
      {sprint_id:s2,title:'CSV export for sprint action items',description:'Client-side Blob API - RFC 4180 compliant, no server needed',category:'start',priority:'high',status:'done',created_by:scrumId,owner_id:scrumId},
      {sprint_id:s2,title:'Velocity trend LineChart on Analytics',description:'Recharts LineChart comparing sprint completion % over time',category:'start',priority:'high',status:'done',created_by:scrumId,owner_id:alexId},
      {sprint_id:s2,title:'Sprint Planner with backlog management',description:'Kanban + Backlog view with sprint item assignment',category:'start',priority:'high',status:'done',created_by:scrumId,owner_id:priyaId},
      {sprint_id:s2,title:'Team Members tab in Settings',description:'All workspace profiles with role badges; SM-only management',category:'start',priority:'medium',status:'done',created_by:scrumId,owner_id:scrumId},
      {sprint_id:s2,title:'Continue Supabase RLS security',description:'Row-Level Security is our key boundary - never bypass it',category:'continue',priority:'high',status:'done',created_by:scrumId,owner_id:scrumId},
    ]:[]),
    ...(s3?[
      {sprint_id:s3,title:'Set up GitHub Actions CI pipeline',description:'npm test + npm run build on every PR to main',category:'start',priority:'high',status:'in_progress',created_by:scrumId,owner_id:scrumId},
      {sprint_id:s3,title:'Vitest component tests for Planner',description:'Cover assign, unassign, backlog filter, empty state',category:'start',priority:'high',status:'todo',created_by:scrumId,owner_id:alexId},
      {sprint_id:s3,title:'Code splitting with React.lazy()',description:'Reduce 1.6MB bundle; target sub-500KB initial load',category:'start',priority:'medium',status:'todo',created_by:scrumId,owner_id:priyaId},
      {sprint_id:s3,title:'Drag-and-drop animation in Planner',description:'@dnd-kit animations for smooth item assignment UX',category:'start',priority:'low',status:'todo',created_by:scrumId,owner_id:alexId},
      {sprint_id:s3,title:'Stop merging PRs without test coverage',description:'All changes must include tests before merging',category:'stop',priority:'high',status:'todo',created_by:scrumId,owner_id:null},
      {sprint_id:s3,title:'Stop skipping accessibility review',description:'Keyboard nav and ARIA labels needed for Planner',category:'stop',priority:'medium',status:'todo',created_by:scrumId,owner_id:null},
      {sprint_id:s3,title:'Continue weekly retrospectives',description:'30-min weekly retro cadence that has been working well',category:'continue',priority:'medium',status:'in_progress',created_by:scrumId,owner_id:scrumId},
      {sprint_id:s3,title:'Continue Supabase RLS for all mutations',description:'Security boundary that has worked perfectly both sprints',category:'continue',priority:'high',status:'done',created_by:scrumId,owner_id:scrumId},
    ]:[]),
  ]

  const { status: ais, data: aiData } = await api('POST', '/rest/v1/action_items', items)
  console.log(`✓ Action items: ${Array.isArray(aiData) ? aiData.length : items.length} inserted (status ${ais})`)

  console.log('\n=== DONE — Demo Login Credentials ===')
  console.log('  scrum@retrotrack.dev  / RetroTrack123!  (Scrum Master — Maya Scrum)')
  console.log('  alex@retrotrack.dev   / RetroTrack123!  (Team Member  — Alex Rivera)')
  console.log('  priya@retrotrack.dev  / RetroTrack123!  (Team Member  — Priya Shah)')
  console.log('  po@retrotrack.dev     / RetroTrack123!  (Product Owner — Jordan Lee)')
  console.log('\n  Site: https://retrotrack.vercel.app')
}
main().catch(console.error)
