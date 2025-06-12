# ShiftSage Overtime Management Test Suite

This directory contains the test suite for the ShiftSage Overtime Management application. The tests are organized into unit tests and integration tests to ensure comprehensive coverage of application functionality.

## Test Structure

```
src/tests/
├── unit/                     # Unit tests for individual components and functions
│   ├── auth/                 # Authentication & Authorization tests
│   ├── employees/            # Employee Management tests
│   ├── overtime/             # Overtime Request Creation tests
│   ├── dashboard/            # Dashboard Analytics tests
│   ├── profile/              # User Profile Management tests
│   ├── departments/          # Department Management tests
│   ├── shifts/               # Shift Management tests
│   ├── notifications/        # Notification System tests
│   ├── reports/              # Reports & Analytics tests
│   ├── settings/             # Settings & Configuration tests
│   ├── rbac/                 # Role-Based Access Control tests
│   ├── forms/                # Form Validation & Handlers tests
│   ├── api/                  # API Integration & Error Handling tests
│   ├── ui/                   # UI Components & Interactions tests
│   ├── data/                 # Data Export & Import tests
│   ├── performance/          # Performance & Edge Cases tests
│   ├── responsiveness/       # Mobile Responsiveness tests
│   ├── accessibility/        # Accessibility Compliance tests
│   └── browsers/             # Browser Compatibility tests
├── integration/              # Integration tests for end-to-end flows
├── critical/                 # Critical path tests
├── mocks/                    # Mock objects and data
└── helpers/                  # Test helper functions
```

## Running Tests

To run all tests:

```bash
npm test
```

To run tests with coverage:

```bash
npm run coverage
```

To run specific test categories:

```bash
npm test -- --testPathPattern=auth
```

## Test Coverage

The test suite aims to achieve the following coverage targets:
- Unit Test Coverage: 85%+
- Integration Test Coverage: 75%+
- Functional Test Coverage: 90%+
- Edge Case Coverage: 70%+

## Test Categories

### Authentication & Authorization
- Login validation
- Logout flow
- Session management
- Role verification
- Password reset
- Account lockout
- Session timeout
- Multi-factor authentication

### Employee Management
- CRUD operations
- Validation
- Search functionality
- Filtering
- Employee bulk import
- Photo upload
- Advanced search
- Audit trail

### Overtime Request Creation
- Form validation
- Time calculations
- Employee selection
- Submission logic
- Bulk request creation
- Time zone handling
- Recurring requests
- Draft saving

### Dashboard Analytics
- Data aggregation
- Chart rendering
- Filter logic
- Export functionality
- Real-time updates
- Performance with large datasets
- Cross-tab consistency

### User Profile Management
- Profile updates
- Password changes
- Preference settings
- Validation
- Profile sync across sessions
- Theme persistence
- Notification preferences

### Form Validation & Handlers
- Input validation
- Error messaging
- Form submission
- Data normalization
- Cross-field validation
- Conditional validation
- Async validation

### Role-Based Access Control
- Role permissions
- Access control
- Permission checking
- Role switching
- Admin privileges
- Department-specific permissions

## Mocking

Tests use the following mocking strategies:
- Supabase client mocking
- Auth context mocking
- Component mocking
- API response mocking
- External service mocking

## Best Practices

1. Each test should be independent and not rely on the state of other tests
2. Use descriptive test names that explain what is being tested
3. Follow the AAA pattern (Arrange, Act, Assert)
4. Mock external dependencies
5. Test both happy paths and error cases
6. Keep tests focused on a single piece of functionality
7. Maintain test readability with helper functions for common patterns

## Updating Tests

When adding new functionality to the application, corresponding tests should be added to maintain test coverage. When modifying existing functionality, ensure that corresponding tests are updated to reflect the changes. 