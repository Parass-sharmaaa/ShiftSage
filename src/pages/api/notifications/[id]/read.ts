// If you see a linter error about 'next' types, run: npm install --save-dev @types/next
// NOTE: Using 'unknown' for req and res to avoid type errors if Next.js types are not installed
import { NotificationService } from '@/services/notificationService'

// If Next.js types are available, use: (req: NextApiRequest, res: NextApiResponse)
export default async function handler(
  req: unknown,
  res: unknown // Use 'unknown' for compatibility; if types are available, use NextApiResponse.
) {
import type { NextApiResponse } from 'next';

// Type assertion for req/res
  const request = req as { method?: string; query?: { id?: string } };
const response = res as NextApiResponse;

  // TODO: Replace with real session logic
  const session: unknown = null;

  if (!session) {
    if (typeof response.status === 'function') {
      response.status(401).json({ error: "Unauthorized" });
    }
    return;
  }

  const { id } = request.query || {};

  if (!id) {
    if (typeof response.status === 'function') {
      response.status(400).json({ error: "Missing notification ID" });
    }
    return;
  }

  if (request.method !== "POST") {
    if (typeof response.setHeader === 'function') {
      response.setHeader("Allow", "POST");
    }
    if (typeof response.status === 'function') {
      response.status(405).json({ error: `Method ${request.method} Not Allowed` });
    }
    return;
  }

  try {
    switch (request.method) {
      case 'POST':
        await NotificationService.markAsRead(id);
        if (typeof response.status === 'function') {
          response.status(200).json({ success: true });
        }
        return;
      default:
        if (typeof response.setHeader === 'function') {
          response.setHeader('Allow', 'POST');
        }
        if (typeof response.status === 'function') {
          response.status(405).json({ error: `Method ${request.method} Not Allowed` });
        }
        return;
    }
  } catch {
    if (typeof response.status === 'function') {
      response.status(500).json({ error: 'Internal Server Error' });
    }
    return;
  }
} 