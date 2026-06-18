import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { getAnalytics } from '../lib/data'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { AnalyticsSnapshot } from '../types/domain'

const emptyAnalytics: AnalyticsSnapshot = {
  velocity: [],
  completionRate: [],
  themeDistribution: [],
  priorityBreakdown: [],
  incidentReport: {
    series: [],
    metrics: [],
    criticalCount: 0,
    totalCount: 0,
    criticalTrend: '0%',
    totalTrend: '0%',
  },
}

export function useAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsSnapshot>(emptyAnalytics)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        setAnalytics(await getAnalytics())
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Unable to load analytics.')
      } finally {
        setLoading(false)
      }
    }

    void load()
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      const listener = () => {
        void getAnalytics()
          .then((next) => setAnalytics(next))
          .catch((error) =>
            toast.error(error instanceof Error ? error.message : 'Unable to load analytics.'),
          )
      }
      window.addEventListener('retrotrack-demo-sync', listener)
      return () => window.removeEventListener('retrotrack-demo-sync', listener)
    }

    const client = supabase
    const reload = () => {
      void getAnalytics()
        .then((next) => setAnalytics(next))
        .catch((error) =>
          toast.error(error instanceof Error ? error.message : 'Unable to load analytics.'),
        )
    }

    const channel = client
      .channel('retrotrack-analytics')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sprints' }, reload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'action_items' }, reload)
      .subscribe()

    return () => {
      void client.removeChannel(channel)
    }
  }, [])

  return { analytics, loading }
}
