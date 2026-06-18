import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { createSprint, getWorkspace } from '../lib/data'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { Sprint, SprintInput } from '../types/domain'

export function useSprints(userId?: string) {
  const [sprints, setSprints] = useState<Sprint[]>([])
  const [loading, setLoading] = useState(true)

  async function refresh() {
    setLoading(true)
    try {
      const workspace = await getWorkspace()
      setSprints(workspace.sprints)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to load sprints.')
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
      .channel('retrotrack-sprints')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sprints' },
        () => void refresh(),
      )
      .subscribe()

    return () => {
      void client.removeChannel(channel)
    }
  }, [])

  async function addSprint(input: SprintInput) {
    if (!userId) return
    await createSprint(input, userId)
    toast.success('Sprint created!')
    await refresh()
  }

  return { sprints, loading, refresh, addSprint }
}
