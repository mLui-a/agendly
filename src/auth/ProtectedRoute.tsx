import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthProvider'

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) return <main className="flex min-h-screen items-center justify-center">Carregando...</main>
  if (!session) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}
