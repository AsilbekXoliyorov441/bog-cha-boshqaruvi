import { useMutation, useQuery } from 'convex/react'
import { api } from '@convex/_generated/api'
import type { Id } from '@convex/_generated/dataModel'
import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { formatDateUz } from '@/lib/dates'

export function NotificationBell() {
  const unreadCount = useQuery(api.notifications.unreadNotificationCount)
  const notifications = useQuery(api.notifications.listNotifications)
  const markRead = useMutation(api.notifications.markNotificationRead)
  const markAllRead = useMutation(api.notifications.markAllNotificationsRead)

  return (
    <Popover
      onOpenChange={(open) => {
        if (open && unreadCount && unreadCount > 0) void markAllRead()
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="size-4" />
          {!!unreadCount && unreadCount > 0 && (
            <Badge className="absolute -right-1.5 -top-1.5 size-5 justify-center rounded-full p-0 text-[10px]">
              {unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="border-b px-4 py-3">
          <p className="text-sm font-semibold">Bildirishnomalar</p>
        </div>
        <ScrollArea className="max-h-80">
          {notifications?.length === 0 && (
            <p className="p-4 text-sm text-muted-foreground">Bildirishnomalar yo'q</p>
          )}
          {notifications?.map((n) => (
            <button
              key={n._id}
              type="button"
              onClick={() => !n.read && markRead({ notificationId: n._id as Id<'notifications'> })}
              className="flex w-full flex-col gap-0.5 border-b px-4 py-3 text-left last:border-b-0 hover:bg-muted/50"
            >
              <div className="flex items-center gap-2">
                {!n.read && <span className="size-1.5 rounded-full bg-status-critical" />}
                <p className="text-sm font-medium">{n.title}</p>
              </div>
              <p className="text-xs text-muted-foreground">{n.body}</p>
              <p className="text-[11px] text-muted-foreground/70">
                {formatDateUz(new Date(n.createdAt).toISOString().slice(0, 10))}
              </p>
            </button>
          ))}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}
