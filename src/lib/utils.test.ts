import { describe, expect, it } from 'vitest'
import { getAssignableProfiles } from './utils'
import type { Profile } from '../types/domain'

describe('getAssignableProfiles', () => {
  it('returns only team members for assignment controls', () => {
    const profiles: Profile[] = [
      {
        id: '1',
        name: 'Scrum Master',
        email: 'sm@example.com',
        role: 'scrum_master',
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        name: 'Team Member A',
        email: 'a@example.com',
        role: 'team_member',
        created_at: new Date().toISOString(),
      },
      {
        id: '3',
        name: 'Product Owner',
        email: 'po@example.com',
        role: 'product_owner',
        created_at: new Date().toISOString(),
      },
      {
        id: '4',
        name: 'Team Member B',
        email: 'b@example.com',
        role: 'team_member',
        created_at: new Date().toISOString(),
      },
    ]

    expect(getAssignableProfiles(profiles).map((profile) => profile.id)).toEqual(['2', '4'])
  })
})
