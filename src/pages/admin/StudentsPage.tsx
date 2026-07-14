import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAction, useMutation, useQuery } from 'convex/react'
import { api } from '@convex/_generated/api'
import type { Id } from '@convex/_generated/dataModel'
import { toast } from 'sonner'
import { suggestUsername } from '@/lib/username'
import { CredentialDialog, type Credential } from '@/components/CredentialDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, KeyRound } from 'lucide-react'

export default function StudentsPage() {
  const groups = useQuery(api.groups.listGroups)
  const students = useQuery(api.students.listStudents, {})
  const createStudent = useAction(api.students.createStudent)
  const resetParentPassword = useAction(api.students.resetParentPassword)
  const updateStudentGroup = useMutation(api.students.updateStudentGroup)

  const [open, setOpen] = useState(false)
  const [fullName, setFullName] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [groupId, setGroupId] = useState<string>('none')
  const [parentFullName, setParentFullName] = useState('')
  const [parentUsername, setParentUsername] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [credential, setCredential] = useState<Credential>(null)

  function openCreateDialog() {
    setFullName('')
    setBirthDate('')
    setGroupId('none')
    setParentFullName('')
    setParentUsername('')
    setOpen(true)
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const result = await createStudent({
        fullName,
        birthDate: birthDate || undefined,
        groupId: groupId === 'none' ? undefined : (groupId as Id<'groups'>),
        parentFullName,
        parentUsername,
      })
      toast.success("O'quvchi yaratildi")
      setOpen(false)
      setCredential({ username: result.username, password: result.password })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xatolik yuz berdi')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleReset(studentId: Id<'students'>) {
    try {
      const result = await resetParentPassword({ studentId })
      setCredential({ username: result.username ?? '', password: result.password })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xatolik yuz berdi')
    }
  }

  async function handleGroupChange(studentId: Id<'students'>, newGroupId: string) {
    try {
      await updateStudentGroup({
        studentId,
        groupId: newGroupId === 'none' ? undefined : (newGroupId as Id<'groups'>),
      })
      toast.success('Yangilandi')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xatolik yuz berdi')
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">O'quvchilar</h1>
          <p className="text-sm text-muted-foreground">O'quvchilar va ota-onalar hisoblari</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5" onClick={openCreateDialog}>
              <Plus className="size-4" />
              Yangi o'quvchi
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreate}>
              <DialogHeader>
                <DialogTitle>Yangi o'quvchi</DialogTitle>
                <DialogDescription>
                  Ota-ona uchun login va parol avtomatik yaratiladi
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div>
                  <Label htmlFor="student-name" className="mb-2 block">
                    O'quvchi F.I.O
                  </Label>
                  <Input
                    id="student-name"
                    autoFocus
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="student-birth" className="mb-2 block">
                      Tug'ilgan sana
                    </Label>
                    <Input
                      id="student-birth"
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label className="mb-2 block">Guruh</Label>
                    <Select value={groupId} onValueChange={setGroupId}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Tanlanmagan</SelectItem>
                        {groups?.map((g) => (
                          <SelectItem key={g._id} value={g._id}>
                            {g.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="parent-name" className="mb-2 block">
                    Ota-ona F.I.O
                  </Label>
                  <Input
                    id="parent-name"
                    value={parentFullName}
                    onChange={(e) => {
                      setParentFullName(e.target.value)
                      if (!parentUsername) setParentUsername(suggestUsername(e.target.value))
                    }}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="parent-username" className="mb-2 block">
                    Ota-ona login
                  </Label>
                  <Input
                    id="parent-username"
                    value={parentUsername}
                    onChange={(e) => setParentUsername(e.target.value)}
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Yaratilmoqda...' : 'Yaratish'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>F.I.O</TableHead>
              <TableHead>Guruh</TableHead>
              <TableHead>Ota-ona</TableHead>
              <TableHead className="text-right">Amallar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students?.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  Hali o'quvchi yo'q
                </TableCell>
              </TableRow>
            )}
            {students?.map((s) => (
              <TableRow key={s._id}>
                <TableCell className="font-medium">{s.fullName}</TableCell>
                <TableCell>
                  <Select
                    value={s.groupId ?? 'none'}
                    onValueChange={(v) => handleGroupChange(s._id, v)}
                  >
                    <SelectTrigger size="sm" className="w-48">
                      <SelectValue placeholder="Tanlanmagan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Tanlanmagan</SelectItem>
                      {groups?.map((g) => (
                        <SelectItem key={g._id} value={g._id}>
                          {g.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {s.parentName} <span className="font-mono">(@{s.parentUsername})</span>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => handleReset(s._id)}
                  >
                    <KeyRound className="size-3.5" />
                    Parolni tiklash
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <CredentialDialog credential={credential} onClose={() => setCredential(null)} />
    </div>
  )
}
