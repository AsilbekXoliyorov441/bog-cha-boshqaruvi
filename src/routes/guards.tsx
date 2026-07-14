import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { Authenticated, AuthLoading, Unauthenticated, useQuery } from 'convex/react'
import { api } from '@convex/_generated/api'
import type { Doc } from '@convex/_generated/dataModel'

export type Role = NonNullable<Doc<'users'>['role']>

export function roleHome(role: Role | null | undefined): string {
  if (role === 'superadmin') return '/admin'
  if (role === 'teacher') return '/teacher'
  if (role === 'parent') return '/parent'
  return '/login'
}

function FullPageSpinner() {
  return (
    <div className="flex min-h-svh items-center justify-center text-muted-foreground text-sm">
      Yuklanmoqda...
    </div>
  )
}

function RoleCheck({ role, children }: { role: Role; children: ReactNode }) {
  const me = useQuery(api.users.getMe)
  if (me === undefined) return <FullPageSpinner />
  if (me === null) return <Navigate to="/login" replace />
  if (me.role !== role) return <Navigate to={roleHome(me.role)} replace />
  return <>{children}</>
}

export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  return (
    <>
      <AuthLoading>
        <FullPageSpinner />
      </AuthLoading>
      <Unauthenticated>
        <Navigate to="/login" replace />
      </Unauthenticated>
      <Authenticated>
        <RoleCheck role={role}>{children}</RoleCheck>
      </Authenticated>
    </>
  )
}
