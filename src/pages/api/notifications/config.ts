// If you see type errors below, install @types/next: npm install --save-dev @types/next
// Fallback to 'any' if NextApiRequest/NextApiResponse are not available
// @ts-expect-error - Next.js types may be missing in some environments
import type { NextApiRequest, NextApiResponse } from 'next'
import { supabase } from '@/integrations/supabase/client'
import { NotificationService } from '@/services/notificationService'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // TODO: Replace with real session logic
  const session: unknown = null;
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const userId = session as string; // Assuming session is a string user ID

  try {
    // Get user's company and role
    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id, role')
      .eq('id', userId)
      .single()

    if (!profile || profile.role !== 'super-admin') {
      return res.status(403).json({ error: 'Forbidden' })
    }

    switch (req.method) {
      case 'GET': {
        if (typeof NotificationService.getNotificationConfig === 'function') {
          const config = await NotificationService.getNotificationConfig(req.query.companyId as string)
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
        return res.status(405).json({ error: `Method ${req.method} Not Allowed` })
      }
    }
  } catch (err) {
    return res.status(500).json({ error: 'Internal Server Error' })
  }
} 