import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAction, useQuery } from 'convex/react'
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
import { Plus, KeyRound } from 'lucide-react'

export default function TeachersPage() {
  const teachers = useQuery(api.teachers.listTeachers)
  const createTeacher = useAction(api.teachers.createTeacher)
  const resetPassword = useAction(api.teachers.resetTeacherPassword)

  const [open, setOpen] = useState(false)
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [credential, setCredential] = useState<Credential>(null)

  function openCreateDialog() {
    setFullName('')
    setUsername('')
    setOpen(true)
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const result = await createTeacher({ fullName, username })
      toast.success("Bog'cha opa yaratildi")
      setOpen(false)
      setCredential({ username: result.username, password: result.password })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xatolik yuz berdi')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleReset(userId: Id<'users'>) {
    try {
      const result = await resetPassword({ userId })
      setCredential({ username: result.username ?? '', password: result.password })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xatolik yuz berdi')
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">O'qituvchilar</h1>
          <p className="text-sm text-muted-foreground">Bog'cha opalarni boshqarish</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5" onClick={openCreateDialog}>
              <Plus className="size-4" />
              Yangi o'qituvchi
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreate}>
              <DialogHeader>
                <DialogTitle>Yangi bog'cha opa</DialogTitle>
                <DialogDescription>Login va parol avtomatik yaratiladi</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div>
                  <Label htmlFor="teacher-name" className="mb-2 block">
                    F.I.O
                  </Label>
                  <Input
                    id="teacher-name"
                    autoFocus
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value)
                      if (!username) setUsername(suggestUsername(e.target.value))
                    }}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="teacher-username" className="mb-2 block">
                    Login
                  </Label>
                  <Input
                    id="teacher-username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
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
              <TableHead>Login</TableHead>
              <TableHead>Guruh</TableHead>
              <TableHead className="text-right">Amallar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {teachers?.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  Hali o'qituvchi yo'q
                </TableCell>
              </TableRow>
            )}
            {teachers?.map((t) => (
              <TableRow key={t._id}>
                <TableCell className="font-medium">{t.name}</TableCell>
                <TableCell className="font-mono text-sm text-muted-foreground">
                  @{t.username}
                </TableCell>
                <TableCell>{t.groupName ?? '—'}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => handleReset(t._id)}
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
