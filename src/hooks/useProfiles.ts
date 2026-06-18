import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { getProfiles } from '../lib/data'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { Profile } from '../types/domain'

export function useProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  async function refresh() {
    setLoading(true)
    try {
      setProfiles(await getProfiles())
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to load team members.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      const listener = () => void refresh()
      window.addEventListener('retrotrack-demo-sync', listener)
      return () => window.removeEventListener('retrotrack-demo-sync', listener)
    }

    const client = supabase
    const channel = client
      .channel('retrotrack-profiles')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => void refresh(),
      )
      .subscribe()

    return () => {
      void client.removeChannel(channel)
    }
  }, [])

  return { profiles, loading, refresh }
}
