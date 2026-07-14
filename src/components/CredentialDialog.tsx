import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export type Credential = { username: string; password: string } | null

export function CredentialDialog({
  credential,
  onClose,
}: {
  credential: Credential
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    if (!credential) return
    await navigator.clipboard.writeText(
      `Login: ${credential.username}\nParol: ${credential.password}`,
    )
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Dialog open={credential !== null} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Kirish ma'lumotlari</DialogTitle>
          <DialogDescription>
            Bu ma'lumotlarni saqlab qo'ying va tegishli shaxsga bering — parol qayta ko'rsatilmaydi.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 rounded-lg border bg-muted/40 p-4 font-mono text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Login</span>
            <span className="font-semibold">{credential?.username}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Parol</span>
            <span className="font-semibold">{credential?.password}</span>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={copy} className="gap-1.5">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? 'Nusxalandi' : 'Nusxalash'}
          </Button>
          <Button onClick={onClose}>Yopish</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
