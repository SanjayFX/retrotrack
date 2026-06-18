import {
  createContext,
  useEffect,
  useMemo,
  useState,
  startTransition,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured, getSupabaseErrorMessage } from '../lib/supabase'
import { getDemoWorkspace } from '../lib/demoStore'
import { saveProfile } from '../lib/data'
import type { Profile, UserRole } from '../types/domain'

interface AuthContextValue {
  user: User | null
  profile: Profile | null
  session: Session | null
  loading: boolean
  isDemoMode: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (input: {
    name: string
    email: string
    password: string
    role: UserRole
  }) => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
  updateDisplayName: (name: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
}

const DEMO_SESSION_KEY = 'retrotrack.demo.session'

export const AuthContext = createContext<AuthContextValue | null>(null)

function makeDemoProfile(email: string): Profile {
  const workspace = getDemoWorkspace()
  return (
    workspace.profiles.find((profile) => profile.email === email) ?? workspace.profiles[0]
  )
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  async function hydrateSupabaseProfile(authUser: User | null) {
    if (!supabase || !authUser) {
      setProfile(null)
      return
    }

    const { data, error } = await (supabase as any)
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single()

    if (error) throw new Error(getSupabaseErrorMessage(error))
    const row = data as {
      id: string
      name?: string | null
      email?: string | null
      role?: UserRole | null
      created_at?: string | null
    }

    setProfile({
      id: row.id,
      name: row.name ?? authUser.user_metadata.name ?? authUser.email ?? 'Team Member',
      email: row.email ?? authUser.email ?? '',
      role: row.role ?? 'team_member',
      created_at: row.created_at ?? new Date().toISOString(),
    })
  }

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      const raw = localStorage.getItem(DEMO_SESSION_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { email: string; role: UserRole; name: string; id: string }
        startTransition(() => {
          setUser({
            id: parsed.id,
            email: parsed.email,
            app_metadata: {},
            user_metadata: { name: parsed.name, role: parsed.role },
            aud: 'authenticated',
            created_at: new Date().toISOString(),
          } as User)
          setProfile({
            id: parsed.id,
            email: parsed.email,
            name: parsed.name,
            role: parsed.role,
            created_at: new Date().toISOString(),
          })
        })
      }
      setLoading(false)
      return
    }

    let mounted = true

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setUser(data.session?.user ?? null)
      if (data.session?.user) {
        await hydrateSupabaseProfile(data.session.user)
      }
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      startTransition(() => {
        setSession(nextSession)
        setUser(nextSession?.user ?? null)
      })
      void hydrateSupabaseProfile(nextSession?.user ?? null)
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  async function signIn(email: string, password: string) {
    if (!isSupabaseConfigured || !supabase) {
      const demoProfile = makeDemoProfile(email)
      localStorage.setItem(
        DEMO_SESSION_KEY,
        JSON.stringify({
          id: demoProfile.id,
          email: demoProfile.email,
          role: demoProfile.role,
          name: demoProfile.name,
        }),
      )
      setUser({
        id: demoProfile.id,
        email: demoProfile.email,
        aud: 'authenticated',
        app_metadata: {},
        user_metadata: { name: demoProfile.name, role: demoProfile.role, password },
        created_at: new Date().toISOString(),
      } as User)
      setProfile(demoProfile)
      return
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(getSupabaseErrorMessage(error))
    setSession(data.session)
    setUser(data.user)
    await hydrateSupabaseProfile(data.user)
  }

  async function signUp(input: {
    name: string
    email: string
    password: string
    role: UserRole
  }) {
    if (!isSupabaseConfigured || !supabase) {
      const nextProfile: Profile = {
        id: crypto.randomUUID(),
        name: input.name,
        email: input.email,
        role: input.role,
        created_at: new Date().toISOString(),
      }
      await saveProfile(nextProfile)
      localStorage.setItem(
        DEMO_SESSION_KEY,
        JSON.stringify({
          id: nextProfile.id,
          email: nextProfile.email,
          role: nextProfile.role,
          name: nextProfile.name,
        }),
      )
      setUser({
        id: nextProfile.id,
        email: nextProfile.email,
        aud: 'authenticated',
        app_metadata: {},
        user_metadata: { name: nextProfile.name, role: nextProfile.role },
        created_at: nextProfile.created_at,
      } as User)
      setProfile(nextProfile)
      return
    }

    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          name: input.name,
          role: input.role,
        },
      },
    })

    if (error) throw new Error(getSupabaseErrorMessage(error))

    const authUser = data.user
    if (!authUser) throw new Error('Unable to create account.')

    await saveProfile({
      id: authUser.id,
      name: input.name,
      email: input.email,
      role: input.role,
      created_at: new Date().toISOString(),
    })

    setUser(authUser)
    setSession(data.session)
    await hydrateSupabaseProfile(authUser)
  }

  async function signOut() {
    if (!isSupabaseConfigured || !supabase) {
      localStorage.removeItem(DEMO_SESSION_KEY)
      setUser(null)
      setProfile(null)
      setSession(null)
      return
    }

    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(getSupabaseErrorMessage(error))
    setUser(null)
    setProfile(null)
    setSession(null)
  }

  async function refreshProfile() {
    if (!user) return
    if (!isSupabaseConfigured || !supabase) {
      setProfile(makeDemoProfile(user.email ?? ''))
      return
    }
    await hydrateSupabaseProfile(user)
  }

  async function updateDisplayName(name: string) {
    if (!profile || !user) return
    const nextProfile = { ...profile, name }
    await saveProfile(nextProfile)
    setProfile(nextProfile)
  }

  async function updatePassword(password: string) {
    if (!user) return
    if (!isSupabaseConfigured || !supabase) return
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw new Error(getSupabaseErrorMessage(error))
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      session,
      loading,
      isDemoMode: !isSupabaseConfigured,
      signIn,
      signUp,
      signOut,
      refreshProfile,
      updateDisplayName,
      updatePassword,
    }),
    [loading, profile, session, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
