-- RetroTrack seed data
-- Assumes the auth users below already exist in Supabase Auth.
-- Create these users in Authentication > Users before running:
--   scrum@retrotrack.dev
--   alex@retrotrack.dev
--   priya@retrotrack.dev
--   po@retrotrack.dev

with auth_source as (
  select id, email
  from auth.users
  where email in (
    'scrum@retrotrack.dev',
    'alex@retrotrack.dev',
    'priya@retrotrack.dev',
    'po@retrotrack.dev'
  )
),
upsert_profiles as (
  insert into public.profiles (id, name, email, role)
  select
    id,
    case email
      when 'scrum@retrotrack.dev' then 'Maya Scrum'
      when 'alex@retrotrack.dev' then 'Alex Rivera'
      when 'priya@retrotrack.dev' then 'Priya Shah'
      when 'po@retrotrack.dev' then 'Jordan Lee'
    end,
    email,
    case email
      when 'scrum@retrotrack.dev' then 'scrum_master'
      when 'po@retrotrack.dev' then 'product_owner'
      else 'team_member'
    end
  from auth_source
  on conflict (id) do update
    set
      name = excluded.name,
      email = excluded.email,
      role = excluded.role
  returning id, email
),
scrum_profile as (
  select id from public.profiles where email = 'scrum@retrotrack.dev'
),
team_profiles as (
  select id, email from public.profiles where email in ('alex@retrotrack.dev', 'priya@retrotrack.dev')
),
insert_sprints as (
  insert into public.sprints (name, goal, start_date, end_date, status, created_by)
  select *
  from (
    values
      (
        'Sprint 24',
        'Ship the action tracker beta with stronger retrospective follow-through.',
        date '2026-03-01',
        date '2026-03-14',
        'completed',
        (select id from scrum_profile)
      ),
      (
        'Sprint 25',
        'Improve planning visibility and reduce carry-over work.',
        date '2026-03-15',
        date '2026-03-28',
        'active',
        (select id from scrum_profile)
      ),
      (
        'Sprint 26',
        'Prepare analytics polish and release readiness.',
        date '2026-03-29',
        date '2026-04-11',
        'planned',
        (select id from scrum_profile)
      )
  ) as data(name, goal, start_date, end_date, status, created_by)
  where (select count(*) from scrum_profile) > 0
  on conflict do nothing
  returning id, name
)
insert into public.action_items (
  sprint_id,
  title,
  description,
  category,
  owner_id,
  priority,
  status,
  created_by
)
select
  sprint_map.id,
  action_data.title,
  action_data.description,
  action_data.category,
  owner_map.id,
  action_data.priority,
  action_data.status,
  (select id from scrum_profile)
from (
  values
    (
      'Sprint 25',
      'start',
      'Automate retro summary sharing',
      'Publish a recap to Slack within 10 minutes of each retro.',
      'alex@retrotrack.dev',
      'high',
      'in_progress'
    ),
    (
      'Sprint 25',
      'stop',
      'Carry action items without owners',
      'Every action must have a clear owner before sprint close.',
      'priya@retrotrack.dev',
      'high',
      'todo'
    ),
    (
      'Sprint 25',
      'continue',
      'Keep sprint goals visible',
      'Review the sprint goal in standup and retro openings.',
      null,
      'medium',
      'done'
    ),
    (
      'Sprint 24',
      'continue',
      'Protect focus time blocks',
      'Focus blocks reduced mid-sprint context switching for the team.',
      'alex@retrotrack.dev',
      'low',
      'done'
    )
) as action_data(
  sprint_name,
  category,
  title,
  description,
  owner_email,
  priority,
  status
)
join public.sprints as sprint_map
  on sprint_map.name = action_data.sprint_name
left join public.profiles as owner_map
  on owner_map.email = action_data.owner_email
where exists (select 1 from scrum_profile)
  and not exists (
    select 1
    from public.action_items existing
    where existing.sprint_id = sprint_map.id
      and existing.title = action_data.title
  );

do $$
begin
  if not exists (
    select 1
    from auth.users
    where email in (
      'scrum@retrotrack.dev',
      'alex@retrotrack.dev',
      'priya@retrotrack.dev',
      'po@retrotrack.dev'
    )
  ) then
    raise notice 'RetroTrack seed skipped profile creation because the expected auth.users entries were not found.';
  end if;
end
$$;
