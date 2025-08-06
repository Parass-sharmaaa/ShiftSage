# ShiftSage - Overtime Management System

A modern, mobile-first web application for managing and approving employee overtime requests. Built with React, TypeScript, Shadcn UI, Tailwind CSS, and Supabase.

## Key Features

- **Email Authentication**: Secure login with Supabase email authentication
- **Employee Overtime Requests**: Submit overtime requests with date, shift, hours, and justification
- **Manager & Super Admin Review**: Role-based approval workflows with configurable thresholds
- **Dynamic Shift Selection**: Auto-filled shift times based on employee assignments
- **Real-time Analytics**: Overtime usage and trends by employee, department, and company-wide
- **Role-based Access**: Different dashboards for employees, managers, and admins
- **Responsive Design**: Mobile-friendly with dialogs and bottom sheets
- **Notifications**: Toast alerts and real-time feedback
- **Audit Trail**: Timestamped tracking of all requests and approvals

## Tech Stack

- **Frontend**: React + TypeScript, Shadcn UI, Tailwind CSS
- **Backend/Auth**: Supabase (PostgreSQL, Edge Functions)
- **Testing**: Jest, React Testing Library
- **Deployment**: Supabase/Vercel ready

## Quick Start

1. `npm install`
2. `npm run dev`

## Documentation

- [Critical Test Cases](Critical%20Testcases.md) - Essential test scenarios
- [Functionality Breakdowns](functionality-breakdowns.md) - Feature implementation status
- [Test Cases](shiftsage_test_cases.md) - Comprehensive test documentation
- [Changelog](CHANGELOG.md) - Recent updates and fixes
