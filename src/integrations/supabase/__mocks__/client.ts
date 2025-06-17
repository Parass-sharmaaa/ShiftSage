const mockSubscription = {
  id: 'mock-subscription-id',
  callback: jest.fn(),
  unsubscribe: jest.fn(),
  severity: 'error'
};

const supabase = {
  auth: {
    refreshSession: jest.fn().mockResolvedValue({ data: {}, error: null }),
    signOut: jest.fn().mockResolvedValue({ error: null }),
    getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
    getSession: jest.fn().mockResolvedValue({ 
      data: { 
        session: { 
          user: { 
            id: 'test-user-id',
            email: 'test@example.com',
            user_metadata: {
              name: 'Test User'
            }
          } 
        } 
      }, 
      error: null 
    }),
    onAuthStateChange: jest.fn((callback) => {
      // Store the callback to simulate auth events later if needed
      mockSubscription.callback = callback;
      
      // Return the expected shape with data.subscription
      return { 
        data: { 
          subscription: mockSubscription
        } 
      };
    }),
    signInWithPassword: jest.fn().mockResolvedValue({
      data: { 
        user: { 
          id: 'test-user-id',
          email: 'test@example.com' 
        },
        session: { 
          access_token: 'mock-token',
          user: { 
            id: 'test-user-id',
            email: 'test@example.com',
            user_metadata: {
              name: 'Test User'
            }
          }
        }
      },
      error: null
    }),
  },
  from: jest.fn(() => ({
    select: jest.fn().mockResolvedValue({ data: [], error: null }),
    insert: jest.fn().mockResolvedValue({ data: [], error: null }),
    update: jest.fn().mockResolvedValue({ data: [], error: null }),
    delete: jest.fn().mockResolvedValue({ data: [], error: null }),
    eq: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis()
  })),
  rpc: jest.fn().mockResolvedValue({ data: null, error: null })
};

export { supabase };
export default supabase; 