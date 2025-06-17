/**
 * Render helpers for testing with providers
 */

import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthContext } from '@/contexts/auth/AuthContext.helpers';
import { OvertimeContext } from '@/contexts/overtime/OvertimeContext';
import { AuthContextType } from '@/contexts/auth/types';
import { OvertimeContextType } from '@/contexts/overtime/OvertimeContextTypes';
import { createMockAuthContext, createMockOvertimeContext, createTestQueryClient } from './testUtils';

/**
 * Interface for renderWithProviders options
 */
interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  authContext?: AuthContextType;
  overtimeContext?: OvertimeContextType;
  queryClient?: QueryClient;
}

/**
 * Render a component with all providers
 */
export const renderWithProviders = (
  ui: React.ReactElement,
  options: RenderWithProvidersOptions = {}
) => {
  const {
    authContext = createMockAuthContext(),
    overtimeContext = createMockOvertimeContext(),
    queryClient = createTestQueryClient(),
    ...renderOptions
  } = options;

  const Wrapper = ({ children }: { children: React.ReactNode }) => {
    return (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthContext.Provider value={authContext}>
            <OvertimeContext.Provider value={overtimeContext}>
              {children}
            </OvertimeContext.Provider>
          </AuthContext.Provider>
        </BrowserRouter>
      </QueryClientProvider>
    );
  };

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}; 