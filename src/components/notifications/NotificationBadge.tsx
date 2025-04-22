import { useState, useEffect, useCallback } from 'react'
import { NotificationService } from '@/services/notificationService'
import { BellIcon } from '@heroicons/react/24/outline'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/auth'
import { logger } from '@/utils/logger';

export function NotificationBadge() {
  const [unreadCount, setUnreadCount] = useState(0)
  const { user } = useAuth()

  const loadUnreadCount = useCallback(async () => {
    if (!user?.id) return
    try {
      const notifications = await NotificationService.getUnreadNotifications(user.id)
      setUnreadCount(notifications.length)
    } catch (error) {
      logger.error('Error loading unread count:', error)
    }
  }, [user?.id])

  useEffect(() => {
    if (!user?.id) return
    loadUnreadCount()
    // Set up real-time subscription
    const channel = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications'
        },
        () => {
          loadUnreadCount()
        }
      )
      .subscribe()
    return () => {
      channel.unsubscribe()
    }
  }, [user?.id, loadUnreadCount])

  return (
    <div className="relative">
      <BellIcon className="h-6 w-6 text-gray-400" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white">
          {unreadCount}
        </span>
      )}
    </div>
  )
} 