# Overtime Approval Tool

A modern, mobile-first web application for managing and approving employee overtime requests. Built with React, TypeScript, Shadcn UI, Tailwind CSS, and Supabase for authentication and backend.

## Key Features

- **Email Authentication**: Secure login with Supabase email authentication.
- **Employee Overtime Requests**: Employees can submit overtime requests specifying date, shift, hours, and justification.
- **Manager & Super Admin Review**: Requests are routed to managers and super admins for approval based on configurable rules.
- **Dynamic Shift Selection**: Employees can select from available shifts; shift times are auto-filled.
- **Real-time Overtime Analytics**: View overtime usage and trends by employee, department, and company-wide.
- **Role-based Access**: Different dashboards and permissions for employees, managers, and admins.
- **Responsive Design**: Fully mobile-friendly, with dialogs and bottom sheets for small screens.
- **Notifications**: Toasts and alerts provide feedback for actions and approvals.
- **Audit Trail**: All requests and approvals are timestamped and tracked.

## Tech Stack
- **Frontend**: React + TypeScript, Shadcn UI, Tailwind CSS
- **Backend/Auth**: Supabase (PostgreSQL, Edge Functions)
- **Testing**: Jest, React Testing Library
- **Deployment**: Supabase/Vercel ready

## Quick Start
1. `npm install`
2. `npm run dev`
