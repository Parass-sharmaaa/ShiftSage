import React from 'react'
import { render } from '@testing-library/react'

import { AllProviders } from './test-utils-helpers';

const customRender = (
  ui: React.ReactElement,
  options?: Omit<import('@testing-library/react').RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllProviders, ...options });

export { customRender as render };

