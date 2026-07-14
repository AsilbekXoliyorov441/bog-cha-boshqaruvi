import { Navigate } from 'react-router-dom'
import { AuthLoading, Authenticated, Unauthenticated, useQuery } from 'convex/react'
import { api } from '@convex/_generated/api'
import { roleHome } from '@/routes/guards'

export default function RootRedirect() {
  return (
    <>
      <AuthLoading>
        <div className="flex min-h-svh items-center justify-center text-muted-foreground text-sm">
          Yuklanmoqda...
        </div>
      </AuthLoading>
      <Unauthenticated>
        <Navigate to="/login" replace />
      </Unauthenticated>
      <Authenticated>
        <RoleRedirect />
      </Authenticated>
    </>
  )
}

function RoleRedirect() {
  const me = useQuery(api.users.getMe)
  if (me === undefined) return null
  return <Navigate to={roleHome(me?.role)} replace />
}
