
import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { EmployeeSelect } from '../EmployeeSelect'

describe('EmployeeSelect', () => {
  const mockEmployees = [
    { id: 'emp1', name: 'Employee 1', department: 'Engineering' },
    { id: 'emp2', name: 'Employee 2', position: 'Developer' }
  ]
  const mockOnEmployeeSelect = jest.fn()
  
  beforeEach(() => {
    jest.clearAllMocks()
  })
  
  test('renders employee dropdown with correct label for managers', () => {
    render(
      <EmployeeSelect
        employees={mockEmployees}
        selectedEmployeeId=""
        onEmployeeSelect={mockOnEmployeeSelect}
        isManager={true}
      />
    )
    
    expect(screen.getByText('Select Employee')).toBeInTheDocument()
  })
  
  test('renders employee dropdown with correct label for regular employees', () => {
    render(
      <EmployeeSelect
        employees={mockEmployees}
        selectedEmployeeId=""
        onEmployeeSelect={mockOnEmployeeSelect}
        isManager={false}
      />
    )
    
    expect(screen.getByText('Employee')).toBeInTheDocument()
  })
  
  test('calls onEmployeeSelect with correct values when option selected', () => {
    render(
      <EmployeeSelect
        employees={mockEmployees}
        selectedEmployeeId=""
        onEmployeeSelect={mockOnEmployeeSelect}
        isManager={true}
      />
    )
    
    // This is simplified - actual implementation would need to mock the Select component behavior
    // which is more complex due to the shadcn/ui implementation
    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: 'emp1' } })
    
    // This assertion might need to be adapted based on how your Select component works
    expect(mockOnEmployeeSelect).toHaveBeenCalledWith('emp1', 'Employee 1')
  })
})
