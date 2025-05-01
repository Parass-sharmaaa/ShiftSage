// import { NextApiRequest, NextApiResponse } from 'next'
import { NotificationService } from '@/services/notificationService'
// import { getSession } from '@supabase/auth-helpers-nextjs'
import logger from '@/lib/logger';

interface MinimalRequest {
  query: { id?: string };
  method?: string;
}

interface MinimalResponse {
  status: (code: number) => MinimalResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string[]) => void;
}

export default async function handler(
  req: MinimalRequest,
  res: MinimalResponse
) {
  // const session = await getSession({ req })
  // if (!session) {
  //   return res.status(401).json({ error: 'Unauthorized' })
  // }

  const notificationId = req.query.id as string
  if (!notificationId) {
    return res.status(400).json({ error: 'Notification ID is required' })
  }

  try {
    switch (req.method) {
      case 'DELETE':
        await NotificationService.deleteNotification(notificationId)
        return res.status(200).json({ success: true })

      default:
        res.setHeader('Allow', ['DELETE'])
        return res.status(405).json({ error: `Method ${req.method} Not Allowed` })
    }
  } catch (error) {
    logger.error('Notification delete API error:', error)
    return res.status(500).json({ error: 'Internal Server Error' })
  }
} 