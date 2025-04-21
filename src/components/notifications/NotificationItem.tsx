import React from 'react';
import { toast } from 'sonner';
import { Trash, Check } from 'lucide-react';
import { NotificationService } from '@/services/notificationService';
import type { Database } from '@/types/supabase-types';

type Notification = Database['public']['Tables']['notifications']['Row'];

interface NotificationItemProps {
  notification: Notification;
  onNotificationAction: () => void;
}

/**
 * Component that displays a single notification with options to mark as read or delete
 */
export const NotificationItem: React.FC<NotificationItemProps> = ({ 
  notification, 
  onNotificationAction 
}) => {
  const handleMarkAsRead = async () => {
    try {
      const success = await NotificationService.markAsRead(notification.id);
      if (success) {
        toast.success('Notification marked as read', {
          id: `mark-read-${notification.id}`
        });
        onNotificationAction();
      } else {
        toast.error('Failed to mark notification as read', {
          id: `mark-read-error-${notification.id}`
        });
      }
    } catch (error) {
      toast.error('An error occurred', {
        id: `mark-read-exception-${notification.id}`
      });
    }
  };

  const handleDelete = async () => {
    try {
      const success = await NotificationService.deleteNotification(notification.id);
      if (success) {
        toast.success('Notification deleted', {
          id: `delete-${notification.id}`
        });
        onNotificationAction();
      } else {
        toast.error('Failed to delete notification', {
          id: `delete-error-${notification.id}`
        });
      }
    } catch (error) {
      toast.error('An error occurred', {
        id: `delete-exception-${notification.id}`
      });
    }
  };

  return (
    <div className={`p-4 mb-2 rounded-md border ${notification.read ? 'bg-gray-50' : 'bg-white shadow-sm border-blue-200'}`}>
      <div className="flex justify-between">
        <div>
          <h3 className="font-medium text-gray-900">{notification.title}</h3>
          <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
          <p className="text-xs text-gray-400 mt-2">
            {new Date(notification.created_at).toLocaleString()}
          </p>
          {notification.metadata && (
            <div className="mt-2 text-xs text-gray-500">
              <pre className="whitespace-pre-wrap">{JSON.stringify(notification.metadata, null, 2)}</pre>
            </div>
          )}
        </div>
        <div className="flex space-x-2">
          {!notification.read && (
            <button
              onClick={handleMarkAsRead}
              className="p-1 text-green-600 hover:bg-green-50 rounded"
              title="Mark as read"
            >
              <Check size={16} />
            </button>
          )}
          <button
            onClick={handleDelete}
            className="p-1 text-red-600 hover:bg-red-50 rounded"
            title="Delete notification"
          >
            <Trash size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationItem; 