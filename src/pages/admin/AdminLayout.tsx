import { NavLink, Outlet } from 'react-router-dom'
import { useAuthActions } from '@convex-dev/auth/react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from 'convex/react'
import { api } from '@convex/_generated/api'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LayoutGrid, GraduationCap, Users, BarChart3, LogOut } from 'lucide-react'

const NAV = [
  { to: '/admin/groups', label: "Guruhlar", icon: LayoutGrid },
  { to: '/admin/teachers', label: "O'qituvchilar", icon: GraduationCap },
  { to: '/admin/students', label: "O'quvchilar", icon: Users },
  { to: '/admin/stats', label: 'Statistika', icon: BarChart3 },
]

export default function AdminLayout() {
  const me = useQuery(api.users.getMe)
  const { signOut } = useAuthActions()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-svh">
      <aside className="flex w-60 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground">
        <div className="px-5 py-5">
          <p className="text-base font-semibold">Bog'cha</p>
          <p className="text-xs text-muted-foreground">Superadmin</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                )
              }
            >
              <Icon className="size-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t px-3 py-3">
          <div className="mb-2 px-2">
            <p className="truncate text-sm font-medium">{me?.name}</p>
            <p className="truncate text-xs text-muted-foreground">@{me?.username}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2.5 text-sidebar-foreground/70"
            onClick={async () => {
              await signOut()
              navigate('/login', { replace: true })
            }}
          >
            <LogOut className="size-4" />
            Chiqish
          </Button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
