
import { supabase } from "@/integrations/supabase/client";

export const useNotificationActions = (
  setNotifications: React.Dispatch<React.SetStateAction<any[]>>
) => {
  const markNotificationAsRead = async (id: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', id);
        
      if (error) {
        console.error('Error updating notification:', error);
        return;
      }
      
      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === id ? { ...notification, read: true } : notification
        )
      );
    } catch (error) {
      console.error('Exception when updating notification:', error);
    }
  };

  return { markNotificationAsRead };
};
