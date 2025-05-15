import { supabase } from '@/integrations/supabase/client'
import { NotificationService } from '@/services/notificationService'

type MinimalRequest = {
  method?: string;
  headers?: { [key: string]: string | string[] | undefined };
  query?: { [key: string]: string | string[] | undefined };
};

type MinimalResponse = {
  status: (code: number) => MinimalResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string[]) => void;
};

export default async function handler(
  req: unknown,
  res: unknown
) {
  const request = req as MinimalRequest;
  const response = res as MinimalResponse;

  // Get the JWT from the Authorization header
  const authHeader = request.headers?.authorization || request.headers?.Authorization;
  let token: string | undefined;
  if (typeof authHeader === 'string') {
    token = authHeader.split(' ')[1];
  } else if (Array.isArray(authHeader)) {
    token = authHeader[0]?.split(' ')[1];
  }

  if (!token) {
    return response.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  // Get the user from the JWT
  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) {
    return response.status(401).json({ error: 'Unauthorized: Invalid token' });
  }

  const userId = user.id;

  try {
    // Get user's company and role
    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id, role')
      .eq('id', userId)
      .single();

    if (!profile || profile.role !== 'super-admin') {
      return response.status(403).json({ error: 'Forbidden' });
    }

    switch (request.method) {
      case 'GET': {
        if (typeof NotificationService.getNotificationConfig === 'function') {
          const config = await NotificationService.getNotificationConfig(request.query?.companyId as string);
          return response.status(200).json(config);
        } else {
          return response.status(500).json({ error: 'Notification config method not implemented' });
        }
      }
      case 'POST': {
        return response.status(405).json({ error: 'Method Not Allowed' });
      }
      default: {
        response.setHeader('Allow', ['GET', 'POST']);
        return response.status(405).json({ error: `Method ${request.method} Not Allowed` });
      }
    }
  } catch {
    return response.status(500).json({ error: 'Internal Server Error' });
  }
} 