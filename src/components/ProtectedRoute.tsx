import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingSkeleton } from './LoadingSkeleton'
import { useAuth } from '../hooks/useAuth'

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-6">
        <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[280px_1fr]">
          <LoadingSkeleton className="min-h-[80vh]" />
          <div className="grid gap-4">
            <LoadingSkeleton className="h-28" />
            <LoadingSkeleton className="min-h-[70vh]" />
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
