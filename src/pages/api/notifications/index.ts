// NOTE: Using 'any' for req and res to avoid type errors if Next.js types are not installed
// Use dynamic import for NotificationService to avoid require() lint error
import { NotificationService } from '@/services/notificationService';

export default async function handler(
  req: unknown,
  res: any
) {
  // TODO: Replace with real session logic
  const session: unknown = null;
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    switch ((req as { method?: string }).method) {
      case 'GET': {
        const notifications = await NotificationService.getAllNotifications('')
        return res.status(200).json(notifications)
      }
      case 'POST': {
        const notification = await NotificationService.createNotification((req as { body: any }).body)
        return res.status(201).json(notification)
      }
      default: {
        if (typeof res.setHeader === 'function') {
          res.setHeader('Allow', ['GET', 'POST'])
        }
        return res.status(405).json({ error: `Method ${(req as { method?: string }).method} Not Allowed` })
      }
    }
  } catch {
    return res.status(500).json({ error: 'Internal Server Error' })
  }
} 