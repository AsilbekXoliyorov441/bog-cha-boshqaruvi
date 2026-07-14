import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useMutation, useQuery } from 'convex/react'
import { api } from '@convex/_generated/api'
import type { Id } from '@convex/_generated/dataModel'
import { daysInMonth, isWeekday, todayISO } from '@convex/lib/dates'
import { formatDateUz } from '@/lib/dates'
import { toast } from 'sonner'
import { AttendanceGrid } from './AttendanceGrid'
import type { CellStatus } from './AttendanceCell'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { CalendarCheck, CircleCheckBig } from 'lucide-react'

export default function AttendanceGridPage() {
  const { groupId } = useParams<{ groupId: string }>()
  const gid = groupId as Id<'groups'> | undefined

  const roster = useQuery(api.attendance.getGroupRoster, gid ? { groupId: gid } : 'skip')

  const today = todayISO()
  const [y, m] = today.split('-').map(Number)
  const month = useQuery(
    api.attendance.getGroupAttendanceMonth,
    gid ? { groupId: gid, year: y, month: m } : 'skip',
  )
  const openDay = useMutation(api.attendance.openOrGetAttendanceDay)
  const markAttendance = useMutation(api.attendance.markAttendance)
  const closeDay = useMutation(api.attendance.closeAttendanceDay)

  const [opening, setOpening] = useState(false)
  const [confirmClose, setConfirmClose] = useState(false)
  const [closing, setClosing] = useState(false)

  const weekdays = useMemo(() => daysInMonth(y, m).filter(isWeekday), [y, m])

  useEffect(() => {
    const el = document.querySelector('[data-today-col="1"]')
    el?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [month])

  if (roster === undefined || month === undefined) {
    return (
      <div className="p-6">
        <Skeleton className="mb-4 h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  const todayDay = month.days.find((d) => d.date === today)
  const recordsByKey = new Map(month.records.map((r) => [`${r.studentId}:${r.date}`, r]))
  const todayRecords = month.records.filter((r) => r.date === today)
  const unmarkedCount = todayRecords.filter((r) => r.status === 'unmarked').length
  const isTodayWeekday = isWeekday(today)
  const dayIsOpen = todayDay?.status === 'open'
  const interactiveDate = dayIsOpen ? today : null

  function getCell(studentId: string, date: string): { status: CellStatus; comment?: string | null } {
    const rec = recordsByKey.get(`${studentId}:${date}`)
    if (!rec) return { status: 'none' }
    return { status: rec.status, comment: rec.comment }
  }

  async function handleOpenDay() {
    if (!gid) return
    setOpening(true)
    try {
      await openDay({ groupId: gid })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xatolik yuz berdi')
    } finally {
      setOpening(false)
    }
  }

  async function handleMark(
    studentId: string,
    date: string,
    status: 'present' | 'absent',
    comment?: string,
  ) {
    const rec = recordsByKey.get(`${studentId}:${date}`)
    if (!rec) return
    try {
      await markAttendance({
        attendanceRecordId: rec._id as Id<'attendanceRecords'>,
        status,
        comment,
      })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xatolik yuz berdi')
    }
  }

  async function handleClose() {
    if (!todayDay) return
    setClosing(true)
    try {
      await closeDay({ attendanceDayId: todayDay._id })
      toast.success("Bugungi yo'qlama yakunlandi")
      setConfirmClose(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xatolik yuz berdi')
    } finally {
      setClosing(false)
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">{roster.group.name}</h1>
          <p className="text-sm text-muted-foreground">{formatDateUz(today)}</p>
        </div>

        {isTodayWeekday && !todayDay && (
          <Button onClick={handleOpenDay} disabled={opening} className="gap-1.5">
            <CalendarCheck className="size-4" />
            {opening ? 'Ochilmoqda...' : "Bugungi yo'qlamani boshlash"}
          </Button>
        )}

        {dayIsOpen && (
          <Button
            onClick={() => setConfirmClose(true)}
            disabled={unmarkedCount > 0}
            className="gap-1.5"
          >
            <CircleCheckBig className="size-4" />
            Yakunlash {unmarkedCount > 0 && `(${unmarkedCount} qoldi)`}
          </Button>
        )}

        {todayDay?.status === 'closed' && (
          <p className="text-sm text-muted-foreground">Bugungi yo'qlama yakunlangan</p>
        )}
      </div>

      <AttendanceGrid
        students={roster.students}
        weekdays={weekdays}
        todayDate={today}
        interactiveDate={interactiveDate}
        getCell={getCell}
        onMark={handleMark}
      />

      <AlertDialog open={confirmClose} onOpenChange={setConfirmClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bugungi yo'qlamani yakunlaysizmi?</AlertDialogTitle>
            <AlertDialogDescription>
              Yakunlagandan so'ng bugungi kunni o'zgartirib bo'lmaydi. Kelmagan o'quvchilar
              ota-onalariga bildirishnoma yuboriladi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Bekor qilish</AlertDialogCancel>
            <AlertDialogAction onClick={handleClose} disabled={closing}>
              {closing ? 'Yakunlanmoqda...' : 'Yakunlash'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

