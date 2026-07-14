import { Navigate, Link } from 'react-router-dom'
import { useQuery } from 'convex/react'
import { api } from '@convex/_generated/api'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'

export default function TeacherIndex() {
  const groups = useQuery(api.attendance.listMyGroups)

  if (groups === undefined) {
    return (
      <div className="p-6">
        <Skeleton className="h-24 w-full max-w-md" />
      </div>
    )
  }

  if (groups.length === 0) {
    return (
      <div className="p-6 text-muted-foreground">
        Sizga hali guruh biriktirilmagan. Superadmin bilan bog'laning.
      </div>
    )
  }

  if (groups.length === 1) {
    return <Navigate to={`/teacher/groups/${groups[0]._id}`} replace />
  }

  return (
    <div className="grid gap-3 p-6 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((g) => (
        <Link key={g._id} to={`/teacher/groups/${g._id}`}>
          <Card className="transition-colors hover:bg-muted/40">
            <CardContent className="py-2 font-medium">{g.name}</CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
