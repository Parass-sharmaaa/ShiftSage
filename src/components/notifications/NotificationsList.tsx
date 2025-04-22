import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/auth/AuthContext';
import { NotificationService } from '@/services/notificationService';
import { NotificationItem } from './NotificationItem';
import type { Database } from '@/types/supabase-types'
import { logger } from '@/utils/logger';;

type Notification = Database['public']['Tables']['notifications']['Row'];

/**
 * Component to display a list of notifications for the current user
 */
export const NotificationsList: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const data = showUnreadOnly
        ? await NotificationService.getUnreadNotifications(user.id)
        : await NotificationService.getAllNotifications(user.id);
      
      setNotifications(data);
    } catch (error) {
      logger.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [user, showUnreadOnly]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleNotificationAction = () => {
    fetchNotifications();
  };

  if (!user) {
    return <div className="p-4 text-center">Please log in to view notifications</div>;
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Notifications</h2>
        <div>
          <label className="inline-flex items-center">
            <input
              type="checkbox"
              className="form-checkbox h-5 w-5 text-blue-600"
              checked={showUnreadOnly}
              onChange={() => setShowUnreadOnly(!showUnreadOnly)}
            />
            <span className="ml-2 text-sm text-gray-700">Show unread only</span>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          {showUnreadOnly ? 'No unread notifications' : 'No notifications found'}
        </div>
      ) : (
        <div>
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onNotificationAction={handleNotificationAction}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsList; 