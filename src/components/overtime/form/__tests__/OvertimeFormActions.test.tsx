
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { OvertimeFormActions } from '../OvertimeFormActions';

describe('OvertimeFormActions', () => {
  const mockOnCancel = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  test('renders cancel and submit buttons', () => {
    render(
      <OvertimeFormActions 
        isLoading={false}
        onCancel={mockOnCancel}
      />
    );
    
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit Request' })).toBeInTheDocument();
  });
  
  test('shows loading state when isLoading is true', () => {
    render(
      <OvertimeFormActions 
        isLoading={true}
        onCancel={mockOnCancel}
      />
    );
    
    expect(screen.getByRole('button', { name: 'Submitting...' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submitting...' })).toBeDisabled();
  });
  
  test('calls onCancel when cancel button is clicked', () => {
    render(
      <OvertimeFormActions 
        isLoading={false}
        onCancel={mockOnCancel}
      />
    );
    
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });
});
