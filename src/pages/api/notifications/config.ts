// Use 'unknown' for req and res for compatibility. If Next.js types are available, use NextApiRequest/NextApiResponse.
import { supabase } from '@/integrations/supabase/client'
import { NotificationService } from '@/services/notificationService'

// If Next.js types are available, use: (req: NextApiRequest, res: NextApiResponse)
export default async function handler(
  req: unknown,
  res: unknown // Use 'unknown' for compatibility; if types are available, use NextApiResponse.
) {
  // Type assertion for req
  const request = req as { method?: string; query?: unknown; body?: unknown };

  // TODO: Replace with real session logic
  const session: unknown = null;
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const userId = session as string; // Assuming session is a string user ID

  try {
    // Get user's compunknown and role
    const { data: profile } = await supabase
      .from('profiles')
      .select('compunknown_id, role')
      .eq('id', userId)
      .single()

    if (!profile || profile.role !== 'super-admin') {
      return res.status(403).json({ error: 'Forbidden' })
    }

    switch (request.method) {
      case 'GET': {
        if (typeof NotificationService.getNotificationConfig === 'function') {
          const config = await NotificationService.getNotificationConfig(request.query.compunknownId as string)
          return res.status(200).json(config)
        } else {
          return res.status(500).json({ error: 'Notification config method not implemented' })
        }
      }
      case 'POST': {
        return res.status(405).json({ error: 'Method Not Allowed' })
      }
      default: {
        res.setHeader('Allow', ['GET', 'POST'])
        return res.status(405).json({ error: `Method ${request.method} Not Allowed` })
      }
    }
  } catch {
    return res.status(500).json({ error: 'Internal Server Error' })
  }
} 