# Jnanagni Admin Dashboard - Next.js Application

A powerful admin dashboard for managing Jnanagni events, categories, users, and registrations. Built with Next.js 14+, featuring role-based access control and comprehensive event management tools.


## 📋 Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Setup & Installation](#setup--installation)
5. [Environment Variables](#environment-variables)
6. [Features](#features)
7. [Admin Roles & Permissions](#admin-roles--permissions)
8. [Key Pages](#key-pages)
9. [Development](#development)
10. [Docker Deployment](#docker-deployment)

---

## Overview

The Jnanagni Admin Dashboard provides comprehensive management tools for:

- **Event Management** - Create, edit, delete events with custom registration forms
- **Category Management** - Manage event categories and assign category leads
- **User Management** - View users, verify payments, assign special roles
- **Registration Management** - View and manage event registrations, update statuses
- **Coordinator/Volunteer Management** - Assign coordinators and volunteers to events
- **Analytics Dashboard** - View event statistics and user metrics
- **File Management** - Upload event posters and ruleset documents
- **Role-Based Access** - Different features based on user role (admin, coordinator, category_lead)

---

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: JavaScript/JSX
- **Styling**: Tailwind CSS + custom components
- **HTTP Client**: Fetch API with server actions
- **Authentication**: JWT tokens with httpOnly cookies
- **State Management**: React hooks + Context API
- **Form Building**: Dynamic form builder for event registrations
- **Package Manager**: pnpm

---

## Project Structure

```
admin/
├── src/
│   ├── app/
│   │   ├── layout.js              # Root layout with sidebar
│   │   ├── page.js                # Dashboard home page
│   │   ├── globals.css            # Global styles
│   │   └── dashboard/
│   │       ├── page.js            # Dashboard overview
│   │       ├── layout.js          # Dashboard layout
│   │       ├── events/
│   │       │   ├── page.js        # Events list
│   │       │   ├── create/
│   │       │   │   └── page.js    # Create event form
│   │       │   └── [id]/
│   │       │       ├── edit/
│   │       │       │   └── page.js # Edit event with form builder
│   │       │       └── registrations/
│   │       │           └── page.js # View event registrations
│   │       ├── categories/
│   │       │   ├── page.js        # Categories list
│   │       │   └── [id]/
│   │       │       └── edit/page.js # Edit category
│   │       ├── users/
│   │       │   ├── page.js        # Users management
│   │       │   └── [id]/page.js   # User details
│   │       ├── analytics/
│   │       │   └── page.js        # Analytics dashboard
│   │       └── settings/
│   │           └── page.js        # Settings page
│   │
│   ├── components/
│   │   ├── Button.js              # Reusable button component
│   │   ├── Input.js               # Form input component
│   │   ├── Badge.js               # Status badge
│   │   ├── Card.js                # Card wrapper
│   │   ├── Select.js              # Select dropdown
│   │   ├── Table.js               # Data table
│   │   ├── Modal.js               # Modal component
│   │   ├── Sidebar.js             # Navigation sidebar
│   │   ├── Loading.js             # Loading spinner
│   │   ├── UserSearchModal.js      # User search/selection
│   │   ├── AuthProvider.js         # Auth context provider
│   │   └── LoginModal.js           # Login modal for protected pages
│   │
│   ├── actions/
│   │   ├── auth.actions.js        # Authentication server actions
│   │   ├── dashboard.actions.js   # Dashboard API calls
│   │   └── index.js               # Barrel export
│   │
│   ├── lib/
│   │   ├── api.js                 # API client for server actions
│   │   └── utils.js               # Helper functions
│   │
│   ├── hooks/
│   │   ├── useAuthValidation.js   # Auth validation hook
│   │   └── ...
│   │
│   └── store/
│       └── authStore.js           # Zustand auth store
│
├── public/
│   └── photos/                    # Static assets
│
├── middleware.js                  # Next.js middleware
├── next.config.mjs                # Next.js configuration
├── tailwind.config.js             # Tailwind CSS configuration
├── postcss.config.mjs             # PostCSS configuration
├── jsconfig.json                  # JavaScript path aliases
├── package.json
├── pnpm-lock.yaml
├── Dockerfile
└── README.md
```

---

## Setup & Installation

### Prerequisites

- **Node.js** v18+
- **pnpm** or npm
- **Backend** running on `http://backend:8001/api/v1` (Docker)
- **MongoDB** (for backend)

### Installation Steps

```bash
# Navigate to admin directory
cd /srv/containers/jnanagni-full/admin

# Install dependencies
pnpm install

# Create environment file
cp .env.example .env.local

# Run development server
pnpm dev
```

The application will be available at `http://localhost:3001` (or next available port).

---

## Environment Variables

Create a `.env.local` file:

```env
# Backend API URL (Internal Docker)
NEXT_PUBLIC_API_URL=http://backend:8001/api/v1

# Admin Frontend URL
NEXT_PUBLIC_ADMIN_URL=http://localhost:3001

# Node Environment
NODE_ENV=development
```

**For Production:**

```env
NEXT_PUBLIC_API_URL=https://node.jnanagni.in/api/v1
NEXT_PUBLIC_ADMIN_URL=https://admin.jnanagni.in
NODE_ENV=production
```

---

## Features

### 1. **Event Management**

- **Create Events** - Full form with date, venue, category selection
- **Edit Events** - Modify all event details including custom registration fields
- **Upload Media** - Event poster and ruleset documents
- **Form Builder** - Create custom registration form fields dynamically
- **Team Settings** - Configure solo/team participation, team size limits
- **Coordinator Assignment** - Add event coordinators and volunteers

### 2. **Registration Form Builder**

Dynamic form creation for event registration:

```javascript
{
  fieldLabel: "GitHub Profile",      // Display label
  fieldType: "text|number|url",      // Field type
  required: true|false,              // Required field
}
```

**Supported Field Types:**
- `text` - Short text input
- `number` - Numeric input
- `url` - URL validation
- More can be added

### 3. **User Management**

- **View All Users** - Paginated list with filters
- **User Details** - Profile information and registration history
- **Payment Verification** - Mark users as payment verified
- **Role Assignment** - Assign special roles (coordinator, volunteer, admin)
- **Account Status** - View verification status

### 4. **Analytics Dashboard**

- **Event Statistics** - Registration counts and participation data
- **User Metrics** - Total users, verified, payment status
- **Category Performance** - Events per category
- **Real-time Updates** - Live registration counts

### 5. **Role-Based Access Control**

Different features based on user role:

| Role | Can Create Events | Can Edit All Events | Can View All Registrations | Can Manage Users |
|------|------------------|--------------------|-----------------------------|------------------|
| Admin | ✅ | ✅ | ✅ | ✅ |
| Category Lead | ✅ (own category) | ✅ (own category) | ✅ (own category) | ❌ |
| Event Coordinator | ❌ | ✅ (assigned events) | ✅ (assigned events) | ❌ |
| Volunteer | ❌ | ❌ (view only) | ✅ (assigned events) | ❌ |

---

## Admin Roles & Permissions

### Admin
- Full system access
- Can create and manage all events/categories
- Can manage all users
- Can assign roles

### Category Lead
- Create/edit events in their category
- Manage registrations for their category
- Assign coordinators/volunteers to their events
- Cannot manage users or other categories

### Event Coordinator
- View and edit assigned events
- Manage registrations for their events
- Add volunteers to their events
- Cannot delete events

### Volunteer
- View registrations (read-only) for assigned events
- Cannot edit events
- Cannot delete registrations

---

## Key Pages

### Dashboard (`/dashboard`)

Main overview page showing:
- Statistics (events, users, registrations)
- Recent events
- Quick links to management areas

### Events Management (`/dashboard/events`)

- **List View** - All events with status indicators
- **Create Event** - Full event creation form
- **Edit Event** - Complete event editor with form builder
- **Registrations** - View registrations for each event

### Event Edit Page (`/dashboard/events/[id]/edit`)

Comprehensive event editor featuring:
- **Event Details** - Name, description, date, venue
- **Registration Form Builder** - Add/remove/customize form fields
- **Media Upload** - Event poster and ruleset documents
- **Team Configuration** - Solo/group settings
- **Coordinator/Volunteer Assignment** - Manage event team
- **Save/Delete Options** - Update or delete event

### Categories (`/dashboard/categories`)

Manage event categories:
- Create new categories
- Edit category details
- Assign category leads

### Users (`/dashboard/users`)

User management:
- View all users
- Check verification status
- Verify payments
- Assign/modify special roles

---

## Development

### Start Development Server

```bash
pnpm dev
```

Runs on `http://localhost:3001` with hot reload.

### Build for Production

```bash
pnpm build
pnpm start
```

### Linting

```bash
pnpm lint
```

---

## Authentication Flow

```
1. User visits admin dashboard
2. Check for token in cookies
3. If no token → Show LoginModal
4. User logs in with credentials
5. Token stored in httpOnly cookies
6. Redirected to dashboard
7. Server actions use token automatically
8. If token expires → Redirect to login
```

### Protected Pages

The layout checks authentication:

```javascript
// src/app/dashboard/layout.js
if (!user) {
  return <LoginModal />;
}
```

---

## API Integration

All API calls go through server actions (`src/actions/`):

```javascript
// src/actions/dashboard.actions.js
export async function getEventById(eventId) {
  const response = await apiClient.get(`/admin/events/${eventId}`);
  return response.data;
}
```

Used in page components:

```javascript
// src/app/dashboard/events/[id]/edit/page.js
const event = await getEventById(eventId);
return <EditEventPage initialData={event} />;
```

---

## Docker Deployment

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .

RUN pnpm build

EXPOSE 3001

CMD ["pnpm", "start"]
```

### Docker Compose

```yaml
services:
  admin:
    build:
      context: ./admin
      dockerfile: Dockerfile
    container_name: jnanagni-admin
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_API_URL=http://backend:8001/api/v1
      - NEXT_PUBLIC_ADMIN_URL=http://localhost:3001
    depends_on:
      - backend
    networks:
      - jnanagni-network
    restart: unless-stopped
```

---

## Common Tasks

### Create a New Event

1. Go to **Dashboard → Events → Create Event**
2. Fill in event details (name, description, date, venue, category)
3. Configure registration fields using **Form Builder**
4. Upload event poster and ruleset
5. Assign coordinators and volunteers
6. Click **Save Event**

### Add Registration Form Field

In event edit page:

1. Click **Add Field** button
2. Enter field label (e.g., "GitHub Profile")
3. Select field type (text, number, url)
4. Check if required
5. Repeat for additional fields

### Verify User Payment

1. Go to **Dashboard → Users**
2. Find user and click to view details
3. Click **Verify Payment** button
4. User's `paymentStatus` changes to "verified"

### Assign Event Coordinator

1. In event edit page
2. Scroll to **Coordinators & Volunteers**
3. Search and select coordinator
4. Click **Add Coordinator**
5. Coordinator gets email notification
6. Can now manage event registrations

---

## Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
```

---

## Troubleshooting

### "Cannot find module" Error

```
Cannot find module '@/actions/dashboard.actions'
```

**Solution**: Check `jsconfig.json` has correct path aliases:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### Login Page Stuck

**Solution**: Check:
- Backend is running on `http://backend:8001`
- `NEXT_PUBLIC_API_URL` is set correctly
- JWT token is valid

### Event Edit Shows No Data

**Solution**: Check:
- Event ID is valid
- User has permission to edit event
- Backend endpoint returns data

---

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Requires JavaScript enabled

---

## Performance Tips

- Images are optimized with Next.js Image component
- Server actions reduce client-side JavaScript
- Forms use progressive enhancement
- Pagination prevents loading all data at once

---

## Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes and test
3. Commit: `git commit -am 'Add feature'`
4. Push: `git push origin feature/your-feature`
5. Create Pull Request

---

## Support

For issues or questions:
- Check existing documentation
- Open an issue on GitHub
- Email: devraj@blackbirdcodelabs.com

---

**Last Updated**: January 6, 2026  
**Maintainer**: Devraj @ Blackbird Code Labs  
**License**: ISC
````
