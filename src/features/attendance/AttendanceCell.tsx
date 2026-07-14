import { useState } from 'react'
import type { ReactNode } from 'react'
import { Check, X, Pencil } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export type CellStatus = 'present' | 'absent' | 'unmarked' | 'none'

export function AttendanceCell({
  status,
  comment,
  interactive,
  onMark,
}: {
  status: CellStatus
  comment?: string | null
  interactive: boolean
  onMark?: (status: 'present' | 'absent', comment?: string) => Promise<void>
}) {
  const base = 'flex size-8 items-center justify-center rounded-md text-sm font-medium'

  const visual = (
    <div
      className={cn(
        base,
        status === 'present' && 'bg-status-good-bg text-status-good',
        status === 'absent' && 'bg-status-critical-bg text-status-critical',
        status === 'unmarked' && 'border border-dashed border-muted-foreground/40 text-muted-foreground',
        status === 'none' && 'text-muted-foreground/30',
      )}
    >
      {status === 'present' && <Check className="size-4" />}
      {status === 'absent' && <X className="size-4" />}
      {status === 'unmarked' && interactive && <Pencil className="size-3.5" />}
      {status === 'none' && '·'}
    </div>
  )

  if (!interactive || !onMark) {
    if (status === 'absent' && comment) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>{visual}</TooltipTrigger>
          <TooltipContent>{comment}</TooltipContent>
        </Tooltip>
      )
    }
    return visual
  }

  return <InteractiveCell comment={comment} onMark={onMark} trigger={visual} />
}

function InteractiveCell({
  comment,
  onMark,
  trigger,
}: {
  comment?: string | null
  onMark: (status: 'present' | 'absent', comment?: string) => Promise<void>
  trigger: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'choose' | 'absent-reason'>('choose')
  const [reason, setReason] = useState(comment ?? '')
  const [saving, setSaving] = useState(false)

  async function markPresent() {
    setSaving(true)
    try {
      await onMark('present')
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  async function saveAbsent() {
    if (!reason.trim()) return
    setSaving(true)
    try {
      await onMark('absent', reason.trim())
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        setOpen(v)
        if (v) setMode('choose')
      }}
    >
      <PopoverTrigger asChild>
        <button type="button" className="cursor-pointer transition-transform hover:scale-110">
          {trigger}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64" align="center">
        {mode === 'choose' ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Bugun keldimi?</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                className="flex-1 gap-1.5 bg-status-good text-white hover:opacity-90"
                disabled={saving}
                onClick={markPresent}
              >
                <Check className="size-4" />
                Keldi
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="flex-1 gap-1.5"
                disabled={saving}
                onClick={() => setMode('absent-reason')}
              >
                <X className="size-4" />
                Kelmadi
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Sababi</p>
            <Textarea
              autoFocus
              rows={3}
              placeholder="Masalan: kasal bo'lib qoldi"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" className="flex-1" onClick={() => setMode('choose')}>
                Orqaga
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="flex-1"
                disabled={saving || !reason.trim()}
                onClick={saveAbsent}
              >
                Saqlash
              </Button>
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
