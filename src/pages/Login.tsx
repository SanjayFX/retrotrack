import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'

export function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn, user, isDemoMode } = useAuth()
  const [email, setEmail] = useState('scrum@retrotrack.dev')
  const [password, setPassword] = useState('RetroTrack123!')
  const [submitting, setSubmitting] = useState(false)
  const demoCredentials = [
    { email: 'scrum@retrotrack.dev', role: 'Scrum Master' },
    { email: 'alex@retrotrack.dev', role: 'Team Member' },
    { email: 'priya@retrotrack.dev', role: 'Team Member' },
    { email: 'po@retrotrack.dev', role: 'Product Owner' },
  ]

  if (user) return <Navigate to="/dashboard" replace />

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email || !password) {
      toast.error('Identify required credentials.')
      return
    }

    setSubmitting(true)
    try {
      await signIn(email, password)
      toast.success('Authentication successful.')
      navigate((location.state as { from?: string } | null)?.from ?? '/dashboard')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Invalid sequence.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-page flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-[1000px] border border-border-base bg-[#0a0a0c]/80 backdrop-blur-md relative z-10 flex flex-col md:flex-row shadow-2xl shadow-black/50">
        
        {/* Left Side: Brand & Copy */}
        <section className="flex-1 p-8 md:p-12 border-b md:border-b-0 md:border-r border-border-base relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-surface-hover/30 to-transparent pointer-events-none"></div>
          
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center gap-2 mb-12">
               <div className="w-2.5 h-2.5 bg-accent shadow-[0_0_10px_rgba(255,128,0,0.8)]"></div>
               <span className="text-xs font-mono uppercase tracking-widest text-text-primary">RetroTrack</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-text-primary leading-[1.1] mb-6">
              Engineering <br />
              <span className="text-text-secondary">Velocity.</span>
            </h1>
            
            <p className="text-sm text-text-tertiary font-mono uppercase tracking-wide leading-relaxed mb-auto max-w-sm">
              Terminal-native sprint retrospective tracker. Turn qualitative feedback into executable system tasks.
            </p>

            <div className="flex items-center gap-4 mt-12 text-[10px] uppercase tracking-widest font-mono text-text-tertiary">
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-status-success shadow-[0_0_5px_#10B981]"></span>
                SSO Active
              </span>
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-status-success shadow-[0_0_5px_#10B981]"></span>
                API Ready
              </span>
            </div>
          </div>
        </section>

        {/* Right Side: Form */}
        <section className="flex-1 p-8 md:p-12 bg-surface">
          <form onSubmit={onSubmit} className="flex flex-col h-full">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-text-primary tracking-tight mb-2">Access Portal</h2>
              <p className="text-sm text-text-secondary">
                {isDemoMode
                  ? 'LOCAL DEMO ACTIVE: Awaiting remote DB connection.'
                  : 'Enter operator credentials to continue.'}
              </p>
            </div>
            
            <div className="grid gap-5">
              <label className="grid gap-1.5 focus-within:text-accent transition-colors">
                <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Identity (Email)</span>
                <input
                  className="bg-page border border-border-base px-4 py-3 text-sm text-text-primary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all"
                  value={email}
                  placeholder="operator@system.dev"
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <label className="grid gap-1.5 focus-within:text-accent transition-colors">
                <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">Sequence (Password)</span>
                <input
                  type="password"
                  className="bg-page border border-border-base px-4 py-3 text-sm text-text-primary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all"
                  value={password}
                  placeholder="••••••••"
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-8 w-full bg-accent hover:bg-accent-hover text-[#09090b] px-4 py-3 text-sm font-semibold tracking-wide transition-all shadow-[0_0_15px_rgba(255,128,0,0.15)] hover:shadow-[0_0_20px_rgba(255,128,0,0.3)] disabled:opacity-70 disabled:pointer-events-none"
            >
              {submitting ? 'AUTHENTICATING...' : 'INITIALIZE SESSION'}
            </button>

            <div className="mt-8 pt-6 border-t border-border-dim text-center">
               <div className="mb-6 text-left border border-border-dim bg-page/60 p-4">
                 <p className="mb-3 text-[10px] font-mono text-text-tertiary uppercase tracking-widest">Demo Access</p>
                 <div className="grid gap-2">
                   {demoCredentials.map((credential) => (
                     <button
                       key={credential.email}
                       type="button"
                       className="flex items-center justify-between gap-3 text-left text-xs text-text-secondary hover:text-text-primary transition-colors"
                       onClick={() => {
                         setEmail(credential.email)
                         setPassword('RetroTrack123!')
                       }}
                     >
                       <span className="font-mono">{credential.email}</span>
                       <span className="text-[10px] uppercase tracking-wider text-text-tertiary">{credential.role}</span>
                     </button>
                   ))}
                 </div>
                 <p className="mt-3 text-[10px] font-mono text-text-tertiary">Password: RetroTrack123!</p>
               </div>
               <p className="text-xs font-mono text-text-tertiary uppercase tracking-wider">
                 Unrecognized Operator?{' '}
                 <Link to="/register" className="text-accent hover:text-accent-hover hover:underline transition-colors ml-1">
                   Request Access
                 </Link>
               </p>
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}
