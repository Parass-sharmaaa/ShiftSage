import { NotificationCenter } from '@/components/notifications/NotificationCenter'
import { useSession } from '@supabase/auth-helpers-nextjs'
import { useRouter } from 'next/router'

export default function NotificationsPage() {
  const session = useSession()
  const router = useRouter()

  if (!session) {
    router.push('/login')
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <NotificationCenter />
      </div>
    </div>
  )
} 