import { NotificationService } from '@/services/notificationService';

// NOTE: Use NextApiRequest/NextApiResponse if Next.js types are available
// If Next.js types are available, use: (req: NextApiRequest, res: NextApiResponse)
export default async function handler(
  req: unknown,
  res: unknown // Use 'unknown' for compatibility; if types are available, use NextApiResponse.
) {
  const request = req as { method?: string; body?: unknown };
  // TODO: Replace with real session logic
  const session: unknown = null;
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    switch (request.method) {
      case 'GET': {
        const notifications = await NotificationService.getAllNotifications('')
        return res.status(200).json(notifications)
      }
      case 'POST': {
        const notification = await NotificationService.createNotification(request.body)
        return res.status(201).json(notification)
      }
      default: {
        if (typeof res.setHeader === 'function') {
          res.setHeader('Allow', ['GET', 'POST'])
        }
        return res.status(405).json({ error: `Method ${request.method} Not Allowed` })
      }
    }
  } catch {
    return res.status(500).json({ error: 'Internal Server Error' })
  }
} 