import { Outlet } from 'react-router-dom'
import { useQuery } from 'convex/react'
import { api } from '@convex/_generated/api'
import { TopBar } from '@/components/TopBar'

export default function TeacherLayout() {
  const me = useQuery(api.users.getMe)
  return (
    <div>
      <TopBar title="Bog'cha opa" subtitle={me?.name ?? undefined} />
      <Outlet />
    </div>
  )
}
