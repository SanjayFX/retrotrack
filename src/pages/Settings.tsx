import { useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { useProfiles } from '../hooks/useProfiles'
import { deleteProfile, saveProfile, seedSampleData } from '../lib/data'
import type { UserRole } from '../types/domain'

const ROLE_BADGE: Record<string, string> = {
  scrum_master: 'text-accent border-accent/30 bg-accent/10',
  product_owner: 'text-blue-400 border-blue-400/30 bg-blue-400/10',
  team_member: 'text-text-secondary border-border-base bg-surface',
}

export function Settings() {
  const { profile, updateDisplayName, updatePassword, isDemoMode } = useAuth()
  const { profiles, loading: loadingProfiles, refresh: refreshProfiles } = useProfiles()
  const [name, setName] = useState(profile?.name ?? '')
  const [password, setPassword] = useState('')
  const [seeding, setSeeding] = useState(false)
  const [memberName, setMemberName] = useState('')
  const [memberEmail, setMemberEmail] = useState('')
  const [memberRole, setMemberRole] = useState<UserRole>('team_member')
  const [memberSaving, setMemberSaving] = useState(false)

  async function onProfileSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) {
      toast.error('Identity cannot be blank.')
      return
    }
    await updateDisplayName(name.trim())
    toast.success('Identity sequence updated.')
  }

  async function onPasswordSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!password.trim()) {
      toast.error('Passcode required.')
      return
    }
    await updatePassword(password.trim())
    toast.success(isDemoMode ? 'System override: Demo bypass active.' : 'Security sequence updated.')
    setPassword('')
  }

  async function onSeedDataset() {
    if (!profile?.id) {
      toast.error('Sign in required to seed data.')
      return
    }
    setSeeding(true)
    try {
      const result = await seedSampleData(profile.id)
      toast.success(
        `Seeded ${result.sprints} sprints and ${result.actionItems} action items.`,
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to seed sample data.')
    } finally {
      setSeeding(false)
    }
  }

  async function onInviteMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!memberName.trim() || !memberEmail.trim()) {
      toast.error('Member name and email are required.')
      return
    }

    setMemberSaving(true)
    try {
      await saveProfile({
        id: crypto.randomUUID(),
        name: memberName.trim(),
        email: memberEmail.trim(),
        role: memberRole,
        created_at: new Date().toISOString(),
      })
      toast.success(isDemoMode ? 'Demo member added to roster.' : 'Team member profile saved.')
      setMemberName('')
      setMemberEmail('')
      setMemberRole('team_member')
      await refreshProfiles()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to add team member.')
    } finally {
      setMemberSaving(false)
    }
  }

  async function onRemoveMember(id: string, memberLabel: string) {
    if (id === profile?.id) {
      toast.error('You cannot remove your own active profile.')
      return
    }
    if (!window.confirm(`Remove ${memberLabel} from this workspace? Assigned items will become unassigned.`)) {
      return
    }

    try {
      await deleteProfile(id)
      toast.success('Team member removed.')
      await refreshProfiles()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to remove team member.')
    }
  }

  const containerClass = "border border-border-base bg-surface p-6 sm:p-8 flex flex-col h-full relative overflow-hidden group"

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 pb-4 border-b border-border-base">
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Configuration</h1>
        <p className="text-sm text-text-tertiary font-mono uppercase tracking-wider">
          System and operator settings
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={onProfileSubmit} className={containerClass}>
          <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-accent/5 rounded-full blur-[60px] pointer-events-none"></div>

          <div className="relative z-10 flex-1">
            <p className="text-[10px] font-mono tracking-[0.2em] text-text-tertiary uppercase mb-1">Operator Profile</p>
            <h2 className="text-xl font-medium text-text-primary mb-4">Identity Matrix</h2>
            
            <div className="mb-8 p-3 bg-[#09090b] border border-border-dim rounded-sm">
              <p className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase mb-1">Current Clearance</p>
              <p className="text-sm font-semibold text-accent uppercase tracking-wide">
                {profile?.role?.replace('_', ' ')}
              </p>
            </div>
            
            <label className="flex flex-col gap-1.5 focus-within:text-accent transition-colors">
              <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Display Designation</span>
              <input 
                value={name} 
                onChange={(event) => setName(event.target.value)} 
                className="bg-page border border-border-base px-4 py-3 text-sm text-text-primary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all rounded-sm" 
              />
            </label>
          </div>
          
          <div className="mt-8 pt-6 border-t border-border-dim flex justify-end">
            <button className="bg-surface hover:bg-surface-hover border border-border-base text-text-primary hover:text-accent hover:border-accent px-6 py-2 rounded-sm text-sm font-medium tracking-wide transition-all shadow-sm">
              MUTATE RECORD
            </button>
          </div>
        </form>

        <form onSubmit={onPasswordSubmit} className={containerClass}>
          <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-status-danger/5 rounded-full blur-[60px] pointer-events-none"></div>

          <div className="relative z-10 flex-1">
            <p className="text-[10px] font-mono tracking-[0.2em] text-text-tertiary uppercase mb-1">Security</p>
            <h2 className="text-xl font-medium text-text-primary mb-4">Access Credentials</h2>
            
            <div className="mb-8 p-3 bg-[#09090b] border border-border-dim rounded-sm">
              <p className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase mb-1">System Status</p>
              <p className="text-sm font-semibold text-text-secondary">
                {isDemoMode ? 'Passcode modification locked in sandbox.' : 'Cryptographic keys active.'}
              </p>
            </div>
            
            <label className="flex flex-col gap-1.5 focus-within:text-status-danger transition-colors">
              <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">New Sequence Passcode</span>
              <input 
                type="password" 
                value={password} 
                onChange={(event) => setPassword(event.target.value)} 
                className="bg-page border border-border-base px-4 py-3 text-sm text-text-primary focus:outline-none focus:border-status-danger focus:ring-1 focus:ring-status-danger/30 transition-all rounded-sm" 
              />
            </label>
          </div>
          
          <div className="mt-8 pt-6 border-t border-border-dim flex justify-end">
            <button className="bg-surface hover:bg-status-danger/10 border border-border-base text-text-primary hover:text-status-danger hover:border-status-danger/50 px-6 py-2 rounded-sm text-sm font-medium tracking-wide transition-all shadow-sm">
              OVERRIDE SEQUENCE
            </button>
          </div>
        </form>
      </div>

      <section className={containerClass}>
        <div className="absolute top-0 right-0 w-[220px] h-[220px] bg-status-info/10 rounded-full blur-[70px] pointer-events-none"></div>
        <div className="relative z-10 flex-1">
          <p className="text-[10px] font-mono tracking-[0.2em] text-text-tertiary uppercase mb-1">Data Operations</p>
          <h2 className="text-xl font-medium text-text-primary mb-4">Sample Dataset</h2>

          <div className="mb-6 p-3 bg-[#09090b] border border-border-dim rounded-sm">
            <p className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase mb-1">Purpose</p>
            <p className="text-sm text-text-secondary">
              Create one active sprint, one completed sprint, and five action items for realtime and analytics checks.
            </p>
          </div>

          <button
            type="button"
            onClick={onSeedDataset}
            disabled={seeding}
            className="bg-surface hover:bg-status-info/10 disabled:opacity-60 disabled:cursor-not-allowed border border-border-base text-text-primary hover:text-status-info hover:border-status-info/50 px-6 py-2 rounded-sm text-sm font-medium tracking-wide transition-all shadow-sm"
          >
            {seeding ? 'SEEDING DATA...' : 'SEED SAMPLE DATASET'}
          </button>
        </div>
      </section>

      {/* ── TEAM MEMBERS ─────────────────────────────────────── */}
      <section className={containerClass}>
        <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-accent/5 rounded-full blur-[60px] pointer-events-none" />
        <div className="relative z-10 flex-1">
          <p className="text-[10px] font-mono tracking-[0.2em] text-text-tertiary uppercase mb-1">Workspace</p>
          <h2 className="text-xl font-medium text-text-primary mb-1">Team Members</h2>
          <p className="text-xs text-text-tertiary font-mono mb-5">
            {profiles.length} member{profiles.length !== 1 ? 's' : ''} in this workspace
          </p>

          <form onSubmit={onInviteMember} className="mb-5 grid gap-2 border border-border-dim bg-[#09090b]/70 p-3 rounded-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_180px_auto]">
            <input
              value={memberName}
              onChange={(event) => setMemberName(event.target.value)}
              placeholder="Member name"
              className="bg-page border border-border-base px-3 py-2 text-xs text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent rounded-sm"
            />
            <input
              value={memberEmail}
              onChange={(event) => setMemberEmail(event.target.value)}
              placeholder="member@retrotrack.dev"
              className="bg-page border border-border-base px-3 py-2 text-xs text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent rounded-sm"
            />
            <select
              value={memberRole}
              onChange={(event) => setMemberRole(event.target.value as UserRole)}
              className="bg-page border border-border-base px-3 py-2 text-xs font-mono text-text-secondary focus:outline-none focus:border-accent rounded-sm"
            >
              <option value="team_member">TEAM MEMBER</option>
              <option value="scrum_master">SCRUM MASTER</option>
              <option value="product_owner">PRODUCT OWNER</option>
            </select>
            <button
              type="submit"
              disabled={memberSaving}
              className="bg-surface hover:bg-surface-hover disabled:opacity-60 border border-border-base text-text-primary hover:text-accent hover:border-accent px-4 py-2 rounded-sm text-xs font-medium uppercase tracking-wider transition-all"
            >
              {memberSaving ? 'ADDING...' : 'INVITE MEMBER'}
            </button>
          </form>

          {loadingProfiles ? (
            <p className="text-xs font-mono text-text-tertiary uppercase tracking-widest animate-pulse">Loading roster...</p>
          ) : (
            <div className="flex flex-col gap-2">
              {profiles.map((p) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between px-4 py-3 border rounded-sm transition-colors ${
                    p.id === profile?.id
                      ? 'border-accent/30 bg-accent/5'
                      : 'border-border-base bg-[#09090b]/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Avatar initials */}
                    <div className="w-8 h-8 rounded-sm bg-surface border border-border-base flex items-center justify-center text-xs font-mono font-semibold text-text-primary">
                      {p.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-text-primary flex items-center gap-2">
                        {p.name}
                        {p.id === profile?.id && (
                          <span className="text-[9px] font-mono text-accent border border-accent/30 px-1.5 py-0.5 rounded-sm uppercase">You</span>
                        )}
                      </p>
                      <p className="text-xs text-text-tertiary font-mono">{p.email}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-mono uppercase border px-2 py-1 rounded-sm ${ROLE_BADGE[p.role] ?? ''}`}>
                    {p.role.replace(/_/g, ' ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => void onRemoveMember(p.id, p.name)}
                    disabled={p.id === profile?.id}
                    className="ml-3 border border-border-base px-3 py-1.5 text-[10px] font-mono uppercase tracking-widest text-text-tertiary transition-colors hover:border-status-danger/50 hover:text-status-danger disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Remove
                  </button>
                </div>
              ))}
              {profiles.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 border border-dashed border-border-dim rounded-sm">
                  <p className="text-xs font-mono text-text-tertiary uppercase tracking-widest">No team members found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
