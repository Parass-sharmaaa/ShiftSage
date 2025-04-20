import { useState } from 'react'
import { NotificationsList } from '@/components/notifications/NotificationsList'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RefreshCw } from 'lucide-react'

/**
 * Page for displaying user notifications with options to manage them
 */
const NotificationsPage = () => {
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = async () => {
    setRefreshing(true)
    // Force re-render of NotificationsList
    setTimeout(() => {
      setRefreshing(false)
    }, 500)
  }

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
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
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