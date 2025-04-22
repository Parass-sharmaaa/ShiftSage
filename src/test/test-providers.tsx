import React, { ReactNode, FC } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/contexts/auth';
import { OvertimeProvider } from '@/contexts/overtime';
// Imports moved to test-utils.tsx

/**
 * Props for the AllProviders component
 */
interface ProvidersProps {
  children: ReactNode;
}

/**
 * Wraps components with all necessary providers for testing
 */
export const AllProviders: FC<ProvidersProps> = ({ children }) => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <OvertimeProvider>{children}</OvertimeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

/**
 * Helper function to render components with all providers for testing
 * @param ui The React component to render
 * @param options Additional render options
 * @returns The rendered component with testing utilities
 */

