import { useAuthActions } from '@convex-dev/auth/react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { signOut } = useAuthActions()
  const navigate = useNavigate()

  return (
    <header className="flex items-center justify-between border-b px-6 py-4">
      <div>
        <h1 className="text-lg font-semibold">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={async () => {
          await signOut()
          navigate('/login', { replace: true })
        }}
      >
        Chiqish
      </Button>
    </header>
  )
}
