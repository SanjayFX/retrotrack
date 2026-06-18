import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import type { UserRole } from '../types/domain'

const roles: Array<{ value: UserRole; label: string }> = [
  { value: 'scrum_master', label: 'SCO' },
  { value: 'team_member', label: 'OPERATOR' },
  { value: 'product_owner', label: 'OWNER' },
]

export function Register() {
  const navigate = useNavigate()
  const { signUp, user } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('team_member')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name || !email || !password) {
      toast.error('Identity vectors incomplete.')
      return
    }

    setSubmitting(true)
    try {
      await signUp({ name, email, password, role })
      toast.success('Clearance granted.')
      navigate('/dashboard')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'System rejection.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-page flex items-center justify-center p-4 sm:p-8 relative overflow-hidden text-text-primary">
      {/* Background Ambience */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-xl mx-auto border border-border-base bg-[#0a0a0c]/80 backdrop-blur-md relative z-10 shadow-2xl shadow-black/80">
        
        {/* Header Ribbon */}
        <div className="h-1 w-full bg-accent/80 shadow-[0_0_10px_rgba(255,128,0,0.5)]"></div>

        <div className="p-8 sm:p-12">
          <div className="flex items-center justify-between mb-8 pb-6 border-b border-border-dim">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-text-tertiary">
                RetroTrack / Access
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white uppercase">
                New Operator Setup
              </h1>
            </div>
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_8px_rgba(255,128,0,0.8)]"></div>
          </div>

          <form onSubmit={onSubmit} className="grid gap-6">
            <div className="grid gap-2 focus-within:text-accent transition-colors block">
              <label className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase inline-block">Designation (Name)</label>
              <input
                className="bg-surface border border-border-base px-4 py-3 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all rounded-sm block w-full"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Dr. Operator"
              />
            </div>
            
            <div className="grid gap-2 focus-within:text-accent transition-colors block">
              <label className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase inline-block">Routing Identifier (Email)</label>
              <input
                type="email"
                className="bg-surface border border-border-base px-4 py-3 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all rounded-sm block w-full"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="operator@system.dev"
              />
            </div>
            
            <div className="grid gap-2 focus-within:text-accent transition-colors block">
              <label className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase inline-block">Security Sequence (Password)</label>
              <input
                type="password"
                className="bg-surface border border-border-base px-4 py-3 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all rounded-sm block w-full"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
              />
            </div>
            
            <div className="grid gap-2 focus-within:text-accent transition-colors block">
              <label className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase inline-block">Clearance Level (Role)</label>
              <select
                className="bg-surface border border-border-base px-4 py-3 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all rounded-sm block w-full appearance-none"
                value={role}
                onChange={(event) => setRole(event.target.value as UserRole)}
              >
                {roles.map((entry) => (
                  <option key={entry.value} value={entry.value} className="bg-page">
                    {entry.label}
                  </option>
                ))}
              </select>
            </div>
            
            <button
              type="submit"
              disabled={submitting}
              className="mt-4 w-full bg-accent hover:bg-accent-hover text-[#09090b] px-4 py-3 text-sm font-semibold tracking-wide transition-all shadow-[0_0_15px_rgba(255,128,0,0.15)] hover:shadow-[0_0_20px_rgba(255,128,0,0.3)] disabled:opacity-70 disabled:pointer-events-none rounded-sm"
            >
              {submitting ? 'GENERATING...' : 'REQUEST ACCESS'}
            </button>
          </form>

          <footer className="mt-10 text-center">
            <span className="text-[10px] uppercase font-mono tracking-widest text-text-tertiary">
              Acknowledged Entity?{' '}
              <Link to="/login" className="text-accent underline hover:text-accent-hover transition-colors ml-2">
                Init Session
              </Link>
            </span>
          </footer>
        </div>
      </div>
    </div>
  )
}
