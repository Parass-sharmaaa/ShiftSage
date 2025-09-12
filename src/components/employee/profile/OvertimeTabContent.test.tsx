import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { OvertimeTabContent } from './OvertimeTabContent';
import { OvertimeStatus } from '@/types/enums';
// import { useOvertimeRequests } from '@/hooks/useQueryHooks';
// import { OvertimeRequest } from '@/types';
// import { EmployeeStatus, ResidencyType } from '@/contexts/employees/EmployeesContext';

// Mock supabase client - must be done before importing
jest.mock('@/integrations/supabase/client', () => ({
    supabase: {
      from: jest.fn(),
      channel: jest.fn(),
      removeChannel: jest.fn(),
    },
}));

// Import the mocked supabase
import { supabase } from '@/integrations/supabase/client';

describe('OvertimeTabContent (realtime)', () => {
  const mockFetchData = [
    {
      id: '1',
      date: '2025-04-01',
      hours: 5,
      justification: 'Project delivery',
      status: OvertimeStatus.APPROVED,
      start_time: '10:00',
      end_time: '15:00',
      approver_name: 'Manager',
      approver_comment: 'Good job',
      submitted_at: '2025-04-01T09:00:00Z',
      updated_at: '2025-04-01T10:00:00Z',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders overtime records and updates on realtime event', async () => {
    const mockSelect = jest.fn().mockReturnThis();
    const mockEq = jest.fn().mockReturnThis();
    const mockOrder = jest.fn().mockResolvedValue({ data: mockFetchData, error: null });
    (supabase.from as jest.Mock).mockReturnValue({
      select: mockSelect,
      eq: mockEq,
      order: mockOrder,
    });

    // Mock channel subscription
    let realtimeHandler: (() => void) | undefined;
    const mockSubscribe = jest.fn().mockReturnValue('SUBSCRIBED');
    // Define a more specific type for the config parameter
    type PostgresChangesConfig = {
      event: string;
      schema: string;
      table: string;
      filter?: string;
    };
    (supabase.channel as jest.Mock).mockImplementation(() => ({
      on: (event: string, config: PostgresChangesConfig, callback: () => void) => {
        // Store the callback to trigger it manually later
        realtimeHandler = callback;
        return { subscribe: mockSubscribe };
      },
    }));
    (supabase.removeChannel as jest.Mock).mockReturnValue(undefined);

    await act(async () => {
      render(<OvertimeTabContent employeeId="emp-1" />);
    });

    // Wait for initial data load
    expect(await screen.findByText('Project delivery')).toBeInTheDocument();
    expect(screen.getByText('Approved')).toBeInTheDocument();

    // Simulate a realtime event
    await act(async () => {
      // Trigger the realtime handler to fetch data again
      if (realtimeHandler) realtimeHandler();
    });
    
    // Wait for the second data fetch to complete
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    // Verify data refetch after realtime event
    expect(mockOrder).toHaveBeenCalledTimes(2);
  });
});
