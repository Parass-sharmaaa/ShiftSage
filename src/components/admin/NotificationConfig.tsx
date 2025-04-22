import React, { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { supabase } from '@/integrations/supabase/client'
import { logger } from '@/utils/logger';

interface NotificationRecipient {
  type: 'role' | 'user'
  id: string
}

interface NotificationConfig {
  threshold_hours: number
  recipients: NotificationRecipient[]
}

interface User {
  id: string
  name: string
  role: string
  selected?: boolean
}

export function NotificationConfig() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, setValue, watch } = useForm<NotificationConfig>({
    defaultValues: {
      threshold_hours: 0,
      recipients: []
    }
  })

  const companyId = 'your_company_id'; // Replace with actual company ID

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, name, email, role, department')
        .eq('company_id', companyId);
      if (error) throw error;
      setUsers(data || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  const loadConfig = useCallback(async () => {
    const { data } = await supabase
      .from('notification_configurations')
      .select('*')
      .eq('is_active', true)
      .single()

    if (data) {
      setValue('threshold_hours', data.threshold_hours)

      const { data: recipients } = await supabase
        .from('notification_recipients')
        .select('*')
        .eq('configuration_id', data.id)

      if (recipients) {
        setValue('recipients', recipients.map(r => ({
          type: r.recipient_type,
          id: r.recipient_id
        })))
      }
    }
  }, [setValue]);

  useEffect(() => {
    loadUsers()
    loadConfig()
  }, [loadUsers, loadConfig])

  const onSubmit = async (data: NotificationConfig) => {
    setLoading(true)
    try {
      await fetch('/api/notifications/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })
      // Show success message
    } catch (error) {
      logger.error('Error saving config:', error)
      // Show error message
    } finally {
      setLoading(false)
    }
  }

  const handleRecipientChange = (user: User, checked: boolean) => {
    const currentRecipients = watch('recipients') || []
    
    if (checked) {
      setValue('recipients', [
        ...currentRecipients,
        { type: 'user', id: user.id }
      ])
    } else {
      setValue('recipients', currentRecipients.filter(r => r.id !== user.id))
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Notification Configuration</h2>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Threshold Hours (per month)
          </label>
          <input
            type="number"
            {...register('threshold_hours', { required: true })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notification Recipients
          </label>
          <div className="space-y-4">
            {users.map(user => (
              <div key={user.id} className="flex items-center">
                <input
                  type="checkbox"
                  onChange={(e) => handleRecipientChange(user, e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-900">
                  {user.name} ({user.role})
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            {loading ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>
    </div>
  )
} 