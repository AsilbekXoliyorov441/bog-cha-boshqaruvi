import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '@convex/_generated/api'
import type { Id } from '@convex/_generated/dataModel'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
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
import { Plus } from 'lucide-react'

export default function GroupsPage() {
  const groups = useQuery(api.groups.listGroups)
  const teachers = useQuery(api.teachers.listTeachers)
  const createGroup = useMutation(api.groups.createGroup)
  const assignTeacher = useMutation(api.groups.assignTeacherToGroup)

  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await createGroup({ name })
      toast.success("Guruh yaratildi")
      setName('')
      setOpen(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Xatolik yuz berdi")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleAssign(groupId: Id<'groups'>, teacherUserId: string) {
    try {
      await assignTeacher({
        groupId,
        teacherUserId: teacherUserId === 'none' ? undefined : (teacherUserId as Id<'users'>),
      })
      toast.success("Yangilandi")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Xatolik yuz berdi")
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Guruhlar</h1>
          <p className="text-sm text-muted-foreground">Bog'cha guruhlarini boshqarish</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5">
              <Plus className="size-4" />
              Yangi guruh
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreate}>
              <DialogHeader>
                <DialogTitle>Yangi guruh</DialogTitle>
                <DialogDescription>Guruh uchun nom kiriting, masalan "F-6 (B)"</DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <Label htmlFor="group-name" className="mb-2 block">
                  Guruh nomi
                </Label>
                <Input
                  id="group-name"
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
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
              <TableHead>Nomi</TableHead>
              <TableHead>Bog'cha opa</TableHead>
              <TableHead className="text-right">O'quvchilar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {groups?.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="py-10 text-center text-muted-foreground">
                  Hali guruh yo'q
                </TableCell>
              </TableRow>
            )}
            {groups?.map((g) => (
              <TableRow key={g._id}>
                <TableCell className="font-medium">{g.name}</TableCell>
                <TableCell>
                  <Select
                    value={g.teacherId ?? 'none'}
                    onValueChange={(v) => handleAssign(g._id, v)}
                  >
                    <SelectTrigger size="sm" className="w-56">
                      <SelectValue placeholder="Tayinlanmagan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Tayinlanmagan</SelectItem>
                      {teachers?.map((t) => (
                        <SelectItem key={t._id} value={t._id}>
                          {t.name} (@{t.username})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant="secondary">{g.studentCount}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
