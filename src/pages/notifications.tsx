
import { NotificationsList } from '@/components/notifications/NotificationsList'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'


/**
 * Page for displaying user notifications with options to manage them
 */
const NotificationsPage = () => {
  


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground">
            View and manage your notifications
          </p>
        </div>
        <div className="flex gap-2">
          
        </div>
      </div>
      
      <Card>
        <CardHeader className="pb-0">
          <CardTitle>Your Notifications</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <NotificationsList key={refreshing ? 'refreshing' : 'idle'} />
        </CardContent>
      </Card>
    </div>
  )
}

export default NotificationsPage 