'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Bell, Check, Trash2, Info, ShoppingBag, KanbanSquare, AtSign } from 'lucide-react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import Link from 'next/link'

interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'task' | 'order' | 'mention'
  link: string | null
  is_read: boolean
  created_at: string
}

export function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const handleSubscription = (payload: any) => {
    const newNotification = payload.new as Notification
    setNotifications(prev => [newNotification, ...prev])
    setUnreadCount(prev => prev + 1)
  }

  useEffect(() => {
    fetchNotifications()

    // Real-time subscription
    const channel = supabase
      .channel('notifications-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications'
        },
        handleSubscription
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  async function fetchNotifications() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)

    if (data) {
      setNotifications(data as Notification[])
      setUnreadCount(data.filter((n: Notification) => !n.is_read).length)
    }
  }

  async function markAsRead(id: string) {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)

    if (!error) {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
      setUnreadCount(prev => Math.max(0, prev - 1))
    }
  }

  async function markAllAsRead() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false)

    if (!error) {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
      setUnreadCount(0)
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'task': return <KanbanSquare className="w-4 h-4 text-accent" />
      case 'order': return <ShoppingBag className="w-4 h-4 text-primary" />
      case 'mention': return <AtSign className="w-4 h-4 text-secondary" />
      default: return <Info className="w-4 h-4 text-muted-foreground" />
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full">
          <Bell className="w-5 h-5 text-muted-foreground" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-primary text-[10px] animate-in zoom-in border-2 border-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 rounded-[1.5rem] shadow-2xl border-none bg-white overflow-hidden" align="end">
        <div className="p-4 border-b flex items-center justify-between bg-secondary/5">
          <h3 className="font-bold text-sm">Notifications</h3>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="h-7 text-xs text-primary font-bold hover:bg-primary/5" onClick={markAllAsRead}>
              Mark all as read
            </Button>
          )}
        </div>
        <ScrollArea className="h-[350px]">
          <div className="divide-y">
            {notifications.map((n) => (
              <div 
                key={n.id} 
                className={cn(
                  "p-4 transition-colors group relative",
                  !n.is_read ? "bg-primary/5" : "hover:bg-muted/30"
                )}
              >
                <div className="flex gap-3">
                  <div className="mt-1 shrink-0 bg-white p-2 rounded-xl shadow-sm border">
                    {getTypeIcon(n.type)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                       <p className={cn("text-xs font-bold", !n.is_read ? "text-primary" : "text-foreground")}>
                         {n.title}
                       </p>
                       <span className="text-[10px] text-muted-foreground">
                         {format(new Date(n.created_at), 'MMM d, h:mm a')}
                       </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-snug">
                      {n.message}
                    </p>
                    {n.link && (
                      <Link 
                        href={n.link} 
                        className="text-[10px] font-bold text-primary hover:underline block pt-1"
                        onClick={() => markAsRead(n.id)}
                      >
                        View details
                      </Link>
                    )}
                  </div>
                </div>
                {!n.is_read && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute top-2 right-2 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity rounded-full bg-white shadow-sm border"
                    onClick={() => markAsRead(n.id)}
                  >
                    <Check className="w-3 h-3" />
                  </Button>
                )}
              </div>
            ))}
            {notifications.length === 0 && (
              <div className="py-20 text-center opacity-50">
                <Bell className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-xs">No notifications yet</p>
              </div>
            )}
          </div>
        </ScrollArea>
        <div className="p-3 border-t bg-muted/20 text-center">
            <Link href="/admin/notifications" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
              See All Notifications
            </Link>
        </div>
      </PopoverContent>
    </Popover>
  )
}
