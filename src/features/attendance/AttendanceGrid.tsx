import { AttendanceCell, type CellStatus } from './AttendanceCell'
import { cn } from '@/lib/utils'

export type GridStudent = { _id: string; fullName: string }

export function AttendanceGrid({
  students,
  weekdays,
  todayDate,
  interactiveDate,
  getCell,
  onMark,
}: {
  students: GridStudent[]
  weekdays: string[]
  todayDate: string
  interactiveDate: string | null
  getCell: (studentId: string, date: string) => { status: CellStatus; comment?: string | null }
  onMark: (studentId: string, date: string, status: 'present' | 'absent', comment?: string) => Promise<void>
}) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b bg-muted/40">
            <th className="sticky left-0 z-10 min-w-48 border-r bg-muted/40 px-4 py-2.5 text-left font-medium text-muted-foreground">
              O'quvchi
            </th>
            {weekdays.map((date) => {
              const d = new Date(`${date}T12:00:00Z`)
              const isToday = date === todayDate
              return (
                <th
                  key={date}
                  data-today-col={isToday ? '1' : undefined}
                  className={cn(
                    'w-12 min-w-12 px-1 py-2 text-center font-medium text-muted-foreground',
                    isToday && 'bg-primary/5 text-foreground',
                  )}
                >
                  <div className={cn('text-xs', isToday && 'font-semibold')}>{d.getUTCDate()}</div>
                  <div className="text-[10px] uppercase text-muted-foreground/70">
                    {WEEKDAY_LABEL[d.getUTCDay()]}
                  </div>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {students.length === 0 && (
            <tr>
              <td colSpan={weekdays.length + 1} className="py-10 text-center text-muted-foreground">
                Bu guruhda o'quvchi yo'q
              </td>
            </tr>
          )}
          {students.map((s) => (
            <tr key={s._id} className="border-b last:border-b-0">
              <td className="sticky left-0 z-10 min-w-48 border-r bg-background px-4 py-2 font-medium">
                {s.fullName}
              </td>
              {weekdays.map((date) => {
                const cell = getCell(s._id, date)
                const interactive = date === interactiveDate
                return (
                  <td key={date} className="px-1 py-1.5 text-center">
                    <div className="flex items-center justify-center">
                      <AttendanceCell
                        status={cell.status}
                        comment={cell.comment}
                        interactive={interactive}
                        onMark={
                          interactive
                            ? (status, comment) => onMark(s._id, date, status, comment)
                            : undefined
                        }
                      />
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const WEEKDAY_LABEL: Record<number, string> = {
  1: 'Du',
  2: 'Se',
  3: 'Cho',
  4: 'Pa',
  5: 'Ju',
}
