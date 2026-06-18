import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import {
  createActionItem,
  deleteActionItem,
  getHydratedActionItems,
  updateActionItem,
} from '../lib/data'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type {
  ActionItemInput,
  ActionItemUpdate,
  ActionItemWithContext,
} from '../types/domain'

export function useActionItems(sprintId?: string) {
  const [actionItems, setActionItems] = useState<ActionItemWithContext[]>([])
  const [loading, setLoading] = useState(true)

  async function refresh() {
    setLoading(true)
    try {
      const items = await getHydratedActionItems()
      setActionItems(items)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to load action items.')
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
      .channel('retrotrack-action-items')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'action_items' },
        () => void refresh(),
      )
      .subscribe()

    return () => {
      void client.removeChannel(channel)
    }
  }, [])

  const items = useMemo(
    () =>
      sprintId ? actionItems.filter((item) => item.sprint_id === sprintId) : actionItems,
    [actionItems, sprintId],
  )

  async function addActionItem(input: ActionItemInput, createdBy: string) {
    await createActionItem(input, createdBy)
    toast.success('Action item created!')
    await refresh()
  }

  async function patchActionItem(id: string, patch: ActionItemUpdate) {
    await updateActionItem(id, patch)
    toast.success('Action item updated!')
    await refresh()
  }

  async function removeActionItem(id: string) {
    await deleteActionItem(id)
    toast.success('Deleted!')
    await refresh()
  }

  return {
    actionItems: items,
    loading,
    refresh,
    addActionItem,
    patchActionItem,
    removeActionItem,
  }
}
