import React, { ReactNode, FC } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/contexts/auth';
import { OvertimeProvider } from '@/contexts/overtime';
import { render, RenderOptions } from '@testing-library/react';

interface ProvidersProps {
  children: ReactNode;
}

export const AllProviders: FC<ProvidersProps> = ({ children }) => (
  <BrowserRouter>
    <AuthProvider>
      <OvertimeProvider>{children}</OvertimeProvider>
    </AuthProvider>
  </BrowserRouter>
);


export function renderWithProviders(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, { wrapper: AllProviders, ...options });
}