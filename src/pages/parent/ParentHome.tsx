import { useMemo } from 'react'
import { useQuery } from 'convex/react'
import { useAuthActions } from '@convex-dev/auth/react'
import { useNavigate } from 'react-router-dom'
import { api } from '@convex/_generated/api'
import { daysInMonth, isWeekday, todayISO } from '@convex/lib/dates'
import { AttendanceGrid } from '@/features/attendance/AttendanceGrid'
import type { CellStatus } from '@/features/attendance/AttendanceCell'
import { NotificationBell } from '@/components/NotificationBell'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDateUz } from '@/lib/dates'

export default function ParentHome() {
  const { signOut } = useAuthActions()
  const navigate = useNavigate()

  const today = todayISO()
  const [y, m] = today.split('-').map(Number)
  const data = useQuery(api.parent.getMyChildAttendanceMonth, { year: y, month: m })
  const weekdays = useMemo(() => daysInMonth(y, m).filter(isWeekday), [y, m])

  if (data === undefined) {
    return (
      <div className="p-6">
        <Skeleton className="mb-4 h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (data.student === null) {
    return (
      <div className="p-6 text-muted-foreground">
        Sizga hali farzand biriktirilmagan. Superadmin bilan bog'laning.
      </div>
    )
  }

  const { student, records } = data
  const presentCount = records.filter((r) => r.status === 'present').length
  const absentCount = records.filter((r) => r.status === 'absent').length
  const markedCount = presentCount + absentCount
  const attendancePct = markedCount > 0 ? Math.round((presentCount / markedCount) * 100) : null

  function getCell(_studentId: string, date: string): { status: CellStatus; comment?: string | null } {
    const rec = records.find((r) => r.date === date)
    if (!rec) return { status: 'none' }
    return { status: rec.status, comment: rec.comment }
  }

  return (
    <div>
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold">{student.fullName}</h1>
          <p className="text-sm text-muted-foreground">{formatDateUz(today)}</p>
        </div>
        <div className="flex items-center gap-2">
          <NotificationBell />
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
        </div>
      </header>

      <div className="grid gap-4 p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="py-2">
              <p className="text-xs text-muted-foreground">Shu oy davomat</p>
              <p className="text-2xl font-semibold">{attendancePct ?? '—'}%</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-2">
              <p className="text-xs text-muted-foreground">Kelgan kunlar</p>
              <p className="text-2xl font-semibold">{presentCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-2">
              <p className="text-xs text-muted-foreground">Kelmagan kunlar</p>
              <p className="text-2xl font-semibold">{absentCount}</p>
            </CardContent>
          </Card>
        </div>

        <AttendanceGrid
          students={[{ _id: student._id, fullName: student.fullName }]}
          weekdays={weekdays}
          todayDate={today}
          interactiveDate={null}
          getCell={getCell}
          onMark={async () => {}}
        />
      </div>
    </div>
  )
}
