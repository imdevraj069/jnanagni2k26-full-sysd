# Jnanagni Codebase - Comprehensive Documentation

**Project**: Jnanagni Event Management & Pass System  
**Date**: May 3, 2026  
**Structure**: MERN Stack (MongoDB, Express, React/Next.js, Node.js)

---

## Table of Contents

1. [System Architecture Overview](#1-system-architecture-overview)
2. [User Roles & Permissions](#2-user-roles--permissions)
3. [Data Models & Relationships](#3-data-models--relationships)
4. [Server-Side API Structure](#4-server-side-api-structure)
5. [Admin Dashboard Features](#5-admin-dashboard-features)
6. [Client Application Features](#6-client-application-features)
7. [Authentication & Authorization](#7-authentication--authorization)
8. [Utilities & Helpers](#8-utilities--helpers)

---

## 1. System Architecture Overview

### Project Structure

```
/server       - Node.js/Express backend (REST API)
  /src
    /apis          - API route handlers
    /controllers   - Business logic
    /models        - MongoDB schemas
    /services      - Email, external services
    /middlewares   - Auth, access control, error handling
    /utils         - Helper functions
    /templates     - Email templates
    /configs       - Configuration files

/admin        - Next.js Admin Dashboard (Server Components)
  /src
    /app         - Next.js pages (dashboard routes)
    /components  - Reusable UI components
    /actions     - Server actions for data fetching
    /store       - Zustand auth store
    /lib         - API client
    /utils       - Helpers & validators

/client       - Next.js Public Website & Student Portal
  /src
    /app         - Next.js pages (public routes)
    /components  - Reusable UI components
    /lib         - API client
    /store       - Zustand auth store
```

### Core Technologies

- **Backend**: Express.js, Mongoose (MongoDB ODM), JWT, bcryptjs
- **Frontend**: Next.js 14+, React, Zustand (state management), Tailwind CSS
- **Security**: Helmet.js, CORS, Rate Limiting, JWT tokens (7-day expiry)
- **Email**: Nodemailer
- **File Upload**: Multer
- **Utilities**: Axios, Morgan (logging), UUID

---

## 2. User Roles & Permissions

### User Model Structure

```javascript
{
  // Personal Info
  name, email, contactNo, whatsappNo, college, branch, campus,
  
  // Primary Role (student, gkvian, fetian, faculty)
  role: String,
  
  // Special Roles (Multiple allowed)
  specialRoles: [
    "event_coordinator",     // Can coordinate specific events
    "volunteer",            // Can help at events
    "category_lead",        // Manages all events in a category
    "admin",                // Full system access
    "finance_team",         // Handles payments & passes
    "None"                  // No special role
  ],
  
  // Authentication
  password, jnanagniId (unique identifier),
  
  // Verification & Payment
  isVerified, verificationToken, verificationExpire,
  paymentStatus: "none" | "pending" | "verified" | "failed",
  resetPasswordToken, resetPasswordExpire,
  
  // Passes
  purchasedPasses: [RefId to Pass],
  
  // Timestamps
  createdAt, updatedAt
}
```

### Role Capabilities Matrix

| Role | Description | Capabilities |
|------|-------------|--------------|
| **student** | Default primary role | Register for events, purchase passes, volunteer, view certificates |
| **gkvian** | GKV Intern | Standard student capabilities, internal access |
| **fetian** | FET Intern | Standard student capabilities, internal access |
| **faculty** | Faculty/Staff | Can view attendance, supervise events |
| **event_coordinator** | Event Staff | Manage single event, scan attendance, mark results, add volunteers |
| **volunteer** | Event Helper | Scan attendance, assist at events |
| **category_lead** | Category Manager | Create/manage all events in category, assign coordinators, publish results |
| **admin** | System Admin | Full access - all user management, event controls, analytics, finance |
| **finance_team** | Finance Admin | User payments, pass verification, gender-specific reports |

### Authorization Middleware
- `protect`: Validates JWT token, loads user
- `authorize(...roles)`: Checks if user has ANY of specified special roles
- `verifyEventAuthority`: Ensures user has rights to event (coordinator/lead/admin)
- `verifyEventStaffAccess`: Validates user assigned to event (admin/lead/coord/volunteer)
- `verifyCategoryOwnership`: Ensures category lead owns the category

---

## 3. Data Models & Relationships

### 3.1 User Model
**Collection**: `users`
```javascript
{
  _id: ObjectId,
  name, email, contactNo, whatsappNo,
  college, branch, campus: String,
  password: String (hashed),
  role: "student" | "gkvian" | "fetian" | "faculty",
  specialRoles: ["event_coordinator", "volunteer", "category_lead", "admin", "finance_team"],
  jnanagniId: String (format: JGN26-XXXX),
  isVerified: Boolean,
  paymentStatus: "none" | "pending" | "verified" | "failed",
  purchasedPasses: [ObjectId → Pass],
  verificationToken, verificationExpire, resetPasswordToken, resetPasswordExpire,
  timestamps
}
```

### 3.2 EventCategory Model
**Collection**: `eventcategories`
```javascript
{
  _id: ObjectId,
  name: String (unique, e.g., "Technical", "Cultural"),
  slug: String (unique, e.g., "technical"),
  lead: ObjectId → User (Category Lead),
  description, banner: String,
  createdby: ObjectId → User,
  timestamps
}
```

### 3.3 Event Model
**Collection**: `events`
```javascript
{
  _id: ObjectId,
  name, description, slug: String (unique),
  category: ObjectId → EventCategory,
  
  // Dynamic Rounds System
  rounds: [{
    _id: ObjectId,
    name: String (e.g., "Preliminary", "Semi-Final", "Final"),
    sequenceNumber: Number (1, 2, 3, ...),
    isActive: Boolean,
    resultsPublished: Boolean,
    createdAt: Date
  }],
  currentRoundIndex: Number,
  
  // Registration Config
  participationType: "solo" | "group",
  minTeamSize, maxTeamSize, maxRegistrations: Number,
  isRegistrationOpen: Boolean,
  registrationFields, memberFields, volunteerFields: [{ fieldLabel, fieldType, fieldName, required, options }],
  
  // Requirements
  requiredPassType: "none" | "egames" | "workshop" | "edm" | "supersaver",
  
  // Media & Resources
  poster, images: [String],
  rulesetFile, rulesetUrl: String,
  
  // Staff
  coordinators: [ObjectId → User],
  volunteers: [ObjectId → User],
  
  // Details
  venue, date: Date, time: String, prize: String,
  createdby: ObjectId → User,
  timestamps
}
```

### 3.4 Registration Model
**Collection**: `registrations`
```javascript
{
  _id: ObjectId,
  registeredBy: ObjectId → User (Team Leader or Solo User),
  event: ObjectId → Event,
  teamName: String,
  
  // Team Members (excluding leader)
  teamMembers: [{
    user: ObjectId → User (linked when accepted),
    email: String (for invitation),
    status: "pending" | "accepted" | "rejected",
    invitedAt: Date,
    submissionData: {}
  }],
  
  // Submission Data
  submissionData: Map (key-value form responses),
  
  // Status
  status: "active" | "cancelled" | "disqualified",
  timestamps
}
// Unique Index: { registeredBy: 1, event: 1 }
```

### 3.5 Result Model
**Collection**: `results`
```javascript
{
  _id: ObjectId,
  event: ObjectId → Event,
  roundId: ObjectId (references Event.rounds[].\_id),
  roundName, roundSequenceNumber: String/Number,
  
  // Round Winners/Results
  results: [{
    rank: Number,
    registration: ObjectId → Registration,
    score: String,
    won: Boolean (top 3)
  }],
  
  // Qualifications for Next Round
  qualifiedForNextRound: [ObjectId → Registration],
  
  // Publishing
  published: Boolean,
  publishedBy: ObjectId → User,
  publishedAt: Date,
  
  // Creation
  createdBy: ObjectId → User,
  createdAt: Date,
  timestamps
}
// Unique Index: { event: 1, roundId: 1 }
```

### 3.6 Certificate Model
**Collection**: `certificates`
```javascript
{
  _id: ObjectId,
  user: ObjectId → User,
  type: "participation" | "excellence" | "completion" | "winner",
  event: ObjectId → Event,
  registration: ObjectId → Registration,
  
  rank, teamName: Number/String (for winners),
  roundReached: String (e.g., "Check-In", "Preliminary"),
  isWinner: Boolean,
  winnerRank: Number (1, 2, 3 for final winners),
  
  certificateId: String (unique),
  isGenerated: Boolean,
  issuedAt: Date,
  timestamps
}
```

### 3.7 Pass Model
**Collection**: `passes`
```javascript
{
  _id: ObjectId,
  name: String (e.g., "E-Games Pass"),
  type: "egames" | "workshop" | "edm" | "supersaver" (unique),
  price: Number (in INR),
  description: String,
  upiId: String (payment recipient),
  paymentUrl: String (UPI intent: upi://pay?pa={upiId}&am={price}),
  isActive: Boolean,
  timestamps
}
```

### 3.8 PassOrder Model
**Collection**: `passorders`
```javascript
{
  _id: ObjectId,
  userId: ObjectId → User,
  passId: ObjectId → Pass,
  amountPaid: Number,
  transactionType: "purchase" | "upgrade",
  previousPassId: ObjectId → Pass (for upgrades),
  creditedAmount: Number,
  
  // Payment Details
  paymentMethod: "card" | "upi" | "netbanking" | "wallet" | "cash",
  paymentStatus: "pending" | "completed" | "rejected",
  transactionId: String (UTR - unique),
  remarks, adminComments: String,
  
  status: "pending" | "verified" | "rejected",
  timestamps
}
```

### 3.9 VolunteerRequest Model
**Collection**: `volunteerrequests`
```javascript
{
  _id: ObjectId,
  user: ObjectId → User,
  event: ObjectId → Event,
  formData: Map (dynamic form responses),
  status: "pending" | "approved" | "rejected",
  adminNote: String,
  timestamps
}
// Unique Index: { user: 1, event: 1 }
```

### 3.10 Attendance Model
**Collection**: `attendances`
```javascript
{
  _id: ObjectId,
  event: ObjectId → Event,
  roundId: ObjectId (references Event.rounds[].\_id),
  roundName: String,
  registration: ObjectId → Registration (Team entry),
  user: ObjectId → User (Individual student scanned),
  scannedBy: ObjectId → User (Who marked attendance),
  timestamps
}
// Unique Index: { event: 1, roundId: 1, user: 1 }
```

### 3.11 Query Model
**Collection**: `queries`
```javascript
{
  _id: ObjectId,
  name, email, mobile, subject, message: String,
  status: "open" | "in-progress" | "closed",
  resolved: Boolean,
  resolvedAt: {
    date: Date,
    by: ObjectId → User,
    note: String
  },
  timestamps
}
```

### Data Model Relationships
```
User (1) ──┬─→ (M) EventCategory [lead]
           ├─→ (M) Event [createdby, coordinators, volunteers]
           ├─→ (M) Registration [registeredBy, teamMembers.user]
           ├─→ (M) Result [createdBy, publishedBy]
           ├─→ (M) Certificate [user]
           ├─→ (M) PassOrder [userId]
           ├─→ (M) Attendance [user, scannedBy]
           ├─→ (M) VolunteerRequest [user]
           └─→ (M) Pass [purchasedPasses]

Event (1) ──┬─→ (M) Registration [event]
            ├─→ (M) Result [event]
            ├─→ (M) Certificate [event]
            ├─→ (M) Attendance [event]
            ├─→ (M) VolunteerRequest [event]
            └─→ (1) EventCategory [category]

EventCategory (1) ─→ (M) Event [category]

Pass (1) ──┬─→ (M) PassOrder [passId]
           ├─→ (M) User [purchasedPasses]
           └─→ (M) PassOrder [previousPassId]

Registration (1) ──┬─→ (M) Result [results.registration]
                    ├─→ (M) Certificate [registration]
                    └─→ (M) Attendance [registration]
```

---

## 4. Server-Side API Structure

Base URL: `http://localhost:5000/api/v1`

### 4.1 Authentication API (`/auth`)

| Method | Endpoint | Protected | Role | Purpose |
|--------|----------|-----------|------|---------|
| POST | `/register` | No | Public | Register new user with email verification |
| POST | `/login` | No | Public | Login with email/password, returns JWT |
| POST | `/verify-email` | No | Public | Verify email with token |
| POST | `/resend-verification` | No | Public | Resend verification email |
| POST | `/forgot-password` | No | Public | Generate password reset OTP |
| POST | `/reset-password` | No | Public | Reset password with OTP |
| GET | `/me` | Yes | Any | Get current user profile |

**Request/Response Examples**:
```javascript
// Register
POST /auth/register
{
  name, email, password, contactNo, whatsappNo,
  college, branch, campus, role, adminSecret (for admin)
}
→ { jnanagniId, message }

// Login
POST /auth/login
{ email, password }
→ { user, token }

// Verify Email
POST /auth/verify-email
{ jnanagniId, token }
→ { user, token, authToken }
```

### 4.2 User API (`/user`)

| Method | Endpoint | Protected | Role | Purpose |
|--------|----------|-----------|------|---------|
| GET | `/scan/:jnanagniId` | Yes | Coord/Vol | Scan user by ID |
| GET | `/payment-status/:jnanagniId` | Yes | Finance/Coord | Check payment status |
| GET | `/:id` | Yes | Admin/Coord | Get user by database ID |
| GET | `/payments/pending` | Yes | Admin/Finance | Get all pending payments |
| PUT | `/payments/verify/:id` | Yes | Admin/Finance | Verify user payment |
| GET | `/all/users` | Yes | Admin | Get all users (paginated) |
| GET | `/all/unverified` | Yes | Admin | Get unverified users |
| GET | `/role/:role` | Yes | Admin | Filter by primary role |
| GET | `/special-role/:specialRole` | Yes | Admin | Filter by special role |
| PUT | `/role/:id` | Yes | Admin | Change user role |
| DELETE | `/:id` | Yes | Admin | Delete user |

### 4.3 Event API (`/event`)

#### Public Routes (No Auth Required)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/categories` | Get all event categories |
| GET | `/categories/:id` | Get single category details |
| GET | `/` | Get all events (paginated) |
| GET | `/find/:id` | Get event by ID |
| GET | `/slug/:slug` | Get event by slug |
| GET | `/category/:categoryId` | Get events in category |

#### Protected Routes (Student/User)
| Method | Endpoint | Role | Purpose |
|--------|----------|------|---------|
| POST | `/register` | Any | Register for event (solo/group) |
| POST | `/team/:registrationId/invite` | Any | Invite member to team |
| DELETE | `/team/:registrationId/remove/:memberId` | Any | Remove team member |
| DELETE | `/registrations/:id` | Any | Dissolve team/cancel registration |
| GET | `/my-invites` | Any | View pending team invites |
| POST | `/team/:registrationId/respond` | Any | Accept/reject team invite |
| GET | `/registrations/me/:userId` | Any | Get user's registrations |
| GET | `/registrations/:id` | Any | Get registration details |
| PUT | `/registrations/:id/submission` | Any | Update submission data |
| POST | `/:eventId/volunteer-requests` | Any | Apply to volunteer |
| GET | `/my-volunteer-requests` | Any | Get volunteer applications |

### 4.4 Admin API (`/admin`)

#### Dashboard & Analytics
| Method | Endpoint | Role | Purpose |
|--------|----------|------|---------|
| GET | `/stats/overview` | Admin/Finance | Dashboard stats (users, events, regs, payments) |
| GET | `/stats/analytics` | Admin | Detailed analytics data |

#### User Management
| Method | Endpoint | Role | Purpose |
|--------|----------|------|---------|
| POST | `/users/verify-email` | Admin | Verify user email manually |

#### Event Category Management
| Method | Endpoint | Role | Purpose |
|--------|----------|------|---------|
| POST | `/categories` | Admin/CategoryLead | Create event category with banner |
| PUT | `/categories/:id` | Admin/CategoryLead | Update category (verify ownership) |
| DELETE | `/categories/:id` | Admin | Delete category |
| GET | `/events` | Admin/CategoryLead/Coord | Get all events |
| GET | `/events/:id` | Admin/CategoryLead/Coord | Get event details |

#### Event Management
| Method | Endpoint | Role | Purpose |
|--------|----------|------|---------|
| POST | `/events` | Admin/CategoryLead | Create event (verify category ownership) |
| PUT | `/events/:id` | Admin/CategoryLead/Coord | Update event (verify authority) |
| DELETE | `/events/:id` | Admin/CategoryLead | Delete event |
| POST | `/events/:id/coordinator` | Admin/CategoryLead | Assign event coordinator |
| POST | `/events/:id/volunteer` | Admin/CategoryLead/Coord | Assign volunteer |

#### Registration Management
| Method | Endpoint | Role | Purpose |
|--------|----------|------|---------|
| GET | `/events/:eventId/registrations` | Admin/CategoryLead/Coord/Vol | Get event registrations (verify staff access) |
| PUT | `/registrations/:id/status` | Admin/CategoryLead/Coord | Update registration status |
| DELETE | `/registrations/:id` | Admin | Delete registration |
| GET | `/registrations` | Admin | Get all registrations |

#### Volunteer Requests
| Method | Endpoint | Role | Purpose |
|--------|----------|------|---------|
| GET | `/events/:eventId/volunteer-requests` | Admin/CategoryLead/Coord/Vol | Get volunteer requests for event |
| PUT | `/volunteer-requests/:id` | Admin/CategoryLead/Coord/Vol | Approve/reject volunteer |

### 4.5 Result API (`/result`)

#### Public Routes
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/:eventId/round/:roundId` | Get published results |
| GET | `/:eventId/round/:roundId/qualified` | Get qualified teams for next round |

#### Protected Routes (Admin/Coord/Lead/Faculty)
| Method | Endpoint | Role | Purpose |
|--------|----------|------|---------|
| POST | `/:eventId/rounds` | Admin/Lead/Coord | Create new round |
| GET | `/:eventId/rounds` | All | Get all rounds |
| PUT | `/:eventId/rounds/:roundId/activate` | Admin/Lead/Coord | Activate round |
| DELETE | `/:eventId/rounds/:roundId` | Admin/Lead/Coord | Delete round |
| POST | `/:eventId/round/:roundId` | Admin/Lead/Coord | Create results (draft) |
| PUT | `/:eventId/round/:roundId/publish` | Admin/Lead/Coord | Publish results |
| PUT | `/:eventId/round/:roundId/unpublish` | Admin/Lead/Coord | Unpublish results |
| GET | `/:eventId/round/:roundId/admin` | Admin/Lead/Coord | Get draft results |
| GET | `/:eventId/all-results` | Admin/Lead/Coord | Get all results for event |
| DELETE | `/:eventId/round/:roundId` | Admin/Lead/Coord | Delete results |

### 4.6 Certificate API (`/certificate`)

#### Public Routes
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/certificate/:certificateId` | Get certificate by ID |
| GET | `/event/:eventId/winners` | Get event winners |
| GET | `/event/:eventId/all` | Get all certificates for event |
| GET | `/event/:eventId/winners-certificates` | Get winner certificates |
| GET | `/event/:eventId/participation` | Get participation certificates |
| GET | `/event/:eventId/completion` | Get completion certificates |

#### Protected Routes
| Method | Endpoint | Role | Purpose |
|--------|----------|------|---------|
| GET | `/user/:userId` | Auth | Get user's certificates |

### 4.7 Pass API (`/pass`)

| Method | Endpoint | Protected | Role | Purpose |
|--------|----------|-----------|------|---------|
| GET | `/` | No | Public | View available passes |
| POST | `/config` | Yes | Admin/Finance | Create/update pass configuration |
| POST | `/assign` | Yes | Admin/Finance | Manually assign pass to user |
| POST | `/remove` | Yes | Admin | Remove pass from user |
| DELETE | `/delete` | Yes | Admin/Finance | Delete pass configuration |

**Pass Types**: egames, workshop, edm, supersaver

### 4.8 PassOrder API (`/pass-orders`)

| Method | Endpoint | Protected | Role | Purpose |
|--------|----------|-----------|------|---------|
| POST | `/purchase` | Yes | Any | Request pass purchase |
| POST | `/upgrade` | Yes | Any | Request pass upgrade |
| GET | `/status/:userId` | Yes | Any | Get pass status & eligibility |
| GET | `/user/:userId` | Yes | Any | Get user's pass orders |
| GET | `/orders/:orderId` | Yes | Any | Get order details |
| GET | `/` | Yes | Admin/Finance | Get all orders |
| PUT | `/verify/:orderId` | Yes | Admin/Finance | Verify/approve order |
| PUT | `/reject/:orderId` | Yes | Admin/Finance | Reject order |

**Payment Methods**: card, upi, netbanking, wallet, cash  
**Status Flow**: pending → verified | rejected

### 4.9 Attendance API (`/attendance`)

| Method | Endpoint | Role | Purpose |
|--------|----------|------|---------|
| POST | `/mark` | Coord/Vol/Lead | Mark user present |
| POST | `/unmark` | Admin/Coord | Mark absent/undo marking |
| GET | `/stats/:eventId/:roundId` | Admin/Coord/Lead | Get attendance statistics |
| GET | `/:eventId/:roundId/list` | Admin/Coord/Lead/Faculty | Get attendance list |

### 4.10 VolunteerRequest API (`/volunteer-requests`)

| Method | Endpoint | Protected | Role | Purpose |
|--------|----------|-----------|------|---------|
| POST | `/submit/:eventId` | Yes | Any | Student submits volunteer request |
| GET | `/event/:eventId` | Yes | Staff | Get volunteer requests for event |
| PUT | `/:id` | Yes | Staff | Update request status (approve/reject) |
| GET | `/my-requests` | Yes | Any | Student gets their requests |

### Error Response Format
```javascript
{
  success: false,
  statusCode: number,
  message: string,
  data: null
}
```

### Success Response Format
```javascript
{
  success: true,
  statusCode: number,
  message: string,
  data: { /* payload */ }
}
```

---

## 5. Admin Dashboard Features

### 5.1 Architecture
- **Framework**: Next.js 14+ with App Router (Server Components)
- **State Management**: Zustand (auth store)
- **API Client**: Custom axios-based client in `/lib/api.js`
- **Authentication**: JWT token stored in localStorage

### 5.2 Pages & Routes

#### Main Pages
| Route | File | Purpose | Roles |
|-------|------|---------|-------|
| `/` | `app/page.js` | Login page (redirects to dashboard if authenticated) | Any |
| `/dashboard` | `app/dashboard/page.js` | Main dashboard with stats & quick links | Authenticated |

#### User Management
| Route | File | Purpose | Roles |
|-------|------|---------|-------|
| `/dashboard/users` | `app/dashboard/users/page.js` | List all users with search/filter | Admin |
| `/dashboard/users/[id]` | `app/dashboard/users/[id]/page.js` | View/edit user details | Admin |
| `/dashboard/users/by-role` | `app/dashboard/users/by-role/page.js` | Filter users by primary or special role | Admin |
| `/dashboard/users/payments` | `app/dashboard/users/payments/page.js` | Finance dashboard - pending payments | Admin/Finance |
| `/dashboard/users/unverified` | `app/dashboard/users/unverified/page.js` | List unverified users (email not verified) | Admin |

#### Event Management
| Route | File | Purpose | Roles |
|-------|------|---------|-------|
| `/dashboard/categories` | `app/dashboard/categories/page.js` | List event categories | Admin/CategoryLead |
| `/dashboard/categories/create` | `app/dashboard/categories/create/page.js` | Create new category | Admin/CategoryLead |
| `/dashboard/categories/[id]` | `app/dashboard/categories/[id]/page.js` | Edit category details & banner | Admin/CategoryLead |
| `/dashboard/events` | `app/dashboard/events/page.js` | List all events | Admin/CategoryLead/Coord |
| `/dashboard/events/create` | `app/dashboard/events/create/page.js` | Create new event | Admin/CategoryLead |
| `/dashboard/events/[id]` | `app/dashboard/events/[id]/page.js` | Edit event details, staff assignments | Admin/CategoryLead/Coord |

#### Registration Management
| Route | File | Purpose | Roles |
|-------|------|---------|-------|
| `/dashboard/registrations` | `app/dashboard/registrations/page.js` | View all registrations | Admin/CategoryLead/Coord |
| `/dashboard/events/[id]/registrations` | `app/dashboard/events/[id]/registrations/page.js` | View registrations for specific event | Admin/CategoryLead/Coord/Vol |

#### Results & Attendance
| Route | File | Purpose | Roles |
|-------|------|---------|-------|
| `/dashboard/results` | `app/dashboard/results/page.js` | Event results management | Admin/CategoryLead/Coord |
| `/dashboard/results/[eventId]` | `app/dashboard/results/[eventId]/page.js` | Create/manage round results | Admin/CategoryLead/Coord |

#### Analytics
| Route | File | Purpose | Roles |
|-------|------|---------|-------|
| `/dashboard/analytics` | `app/dashboard/analytics/page.js` | System analytics & reports | Admin |

#### Pass Management
| Route | File | Purpose | Roles |
|-------|------|---------|-------|
| `/dashboard/passes` | `app/dashboard/passes/page.js` | Configure pass types & prices | Admin/Finance |
| `/dashboard/pass-orders` | `app/dashboard/pass-orders/page.js` | View & verify pass orders | Admin/Finance |

#### Settings
| Route | File | Purpose | Roles |
|-------|------|---------|-------|
| `/dashboard/settings` | `app/dashboard/settings/page.js` | Admin settings & configuration | Admin |

### 5.3 Dashboard Components

**Core Components**:
- `AuthProvider.js` - Wraps app with Zustand auth store provider
- `Sidebar.js` - Navigation sidebar with role-based menu items
- `Navbar.js` - Top navigation with user profile & logout
- `LoginModal.js` - Authentication form
- `Loading.js` - Loading spinner component
- `Card.js` - Stat card component (title, value, icon, trend)
- `Table.js` - Data table with sorting/pagination
- `Modal.js` - Generic modal wrapper
- `Badge.js` - User role/status badge component
- `Select.js` - Dropdown input component
- `Input.js` - Text input component
- `Button.js` - Button component with variants
- `UserSearchModal.js` - User search/selection modal
- `ChangeRoleModal.js` - Bulk role assignment modal
- `QRCodeScanner.jsx` - QR code scanner for attendance
- `PassAnalyticsCard.jsx` - Pass statistics component

**Modal Components** (`modals/`):
- `RegistrationResponsesModal.jsx` - Show team responses to invites
- `TransactionDetailsModal.jsx` - Display payment transaction details
- `VolunteerRequestsModal.jsx` - Show volunteer requests for event

### 5.4 Admin Actions (Server Actions)

File: `/admin/src/actions/`

**Auth Actions** (`auth.actions.js`):
- `loginAction(email, password)` - User login
- `logoutAction()` - User logout
- `getCurrentUserAction()` - Fetch current user
- `resendVerificationAction()` - Resend email verification

**Dashboard Actions** (`dashboard.actions.js`):
- `getDashboardStats()` - Fetch overview stats
- `getAnalytics()` - Fetch analytics data
- `getUsers(page, limit)` - Get paginated users
- `getPendingPayments()` - Get unverified payments
- `getUnverifiedUsers()` - Get non-verified users

**Event Actions** (`event.actions.js`):
- `getAllEvents()` - Get all events
- `getEventById(id)` - Get single event details
- `createEvent(data)` - Create new event
- `updateEvent(id, data)` - Update event
- `deleteEvent(id)` - Delete event
- `getAllCategories()` - Get all categories
- `createCategory(data)` - Create category
- `updateCategory(id, data)` - Update category
- `deleteCategory(id)` - Delete category
- `addCoordinator(eventId, userId)` - Assign event coordinator
- `addVolunteer(eventId, userId)` - Assign volunteer

**User/Registration Actions** (`pass.actions.js`):
- `changeUserRole(userId, roles)` - Update user special roles
- `getEventRegistrations(eventId)` - Get registrations for event
- `updateRegistrationStatus(regId, status)` - Update registration status

**Result Actions**:
- `getRounds(eventId)` - Get all rounds for event
- `createRound(eventId, name)` - Create new round
- `activateRound(eventId, roundId)` - Set round as active
- `createResults(eventId, roundId, results)` - Create draft results
- `publishResults(eventId, roundId)` - Publish results
- `deleteResults(eventId, roundId)` - Delete results

**Certificate Actions**:
- `getUserCertificates(userId)` - Get user certificates
- `getCertificateById(certificateId)` - View certificate
- `getFinalWinners(eventId)` - Get event winners

### 5.5 Dashboard Features Summary

**Dashboard Stats**:
- Total Users (with trend)
- Total Events (with trend)
- Registrations (with trend)
- Pending Payments (with count)

**Admin Features**:
1. **User Management**
   - View all users with pagination
   - Search users by email/name
   - Filter by role (student, faculty, etc.)
   - Filter by special role (volunteer, coordinator, etc.)
   - Change user roles and permissions
   - Verify user emails manually
   - View payment status
   - Delete users

2. **Event Management**
   - Create/edit/delete event categories
   - Create events with:
     - Dynamic form fields (registration, member, volunteer)
     - Pass requirements (egames, workshop, edm, supersaver, none)
     - Poster & ruleset uploads
     - Solo/group participation
     - Team size constraints
   - Assign coordinators & volunteers
   - View event details & registrations
   - Manage event rounds
   - Publish/unpublish results

3. **Registration Management**
   - View all event registrations
   - See team composition & member status
   - Update registration status (active/cancelled/disqualified)
   - Remove registrations
   - Export registration data

4. **Results & Attendance**
   - Create round structure for events
   - Input results (rank, score, winners)
   - Mark team/individual participants for next round
   - Publish results publicly
   - QR-based attendance scanning
   - Mark attendance by round
   - View attendance statistics

5. **Pass Management**
   - Configure pass types (egames, workshop, edm, supersaver)
   - Set pricing and UPI payment details
   - View pass orders
   - Verify payment orders
   - Reject orders with comments
   - Generate pass analytics

6. **Finance & Payments**
   - View all pending payments
   - Mark payments as verified
   - View payment transactions
   - Handle pass order verification
   - Track payment status by user

7. **Analytics**
   - User registration trends
   - Event performance metrics
   - Pass sales analytics
   - Volunteer statistics
   - Gender diversity reports

---

## 6. Client Application Features

### 6.1 Architecture
- **Framework**: Next.js 14+ with App Router
- **State Management**: Zustand (auth store)
- **Styling**: Tailwind CSS
- **Authentication**: JWT token in localStorage

### 6.2 Pages & Routes

#### Public Pages
| Route | File | Purpose |
|-------|------|---------|
| `/` | `app/page.js` | Landing/home page with countdown, hero, categories, timeline |
| `/about` | `app/about/page.js` | About Jnanagni event |
| `/contact` | `app/contact/page.js` | Contact form for queries |
| `/team` | `app/team/page.js` | Team members list |
| `/verify` | `app/verify/page.js` | Email verification page |
| `/certificates` | `app/certificates/page.js` | Browse/search certificates |
| `/certificates/[certificateId]` | `app/certificates/[certificateId]/page.js` | View single certificate |

#### User Portal (Protected)
| Route | File | Purpose |
|-------|------|---------|
| `/dashboard` | `app/dashboard/page.js` | User dashboard - my registrations, passes, certificates |
| `/events` | `app/events/page.js` | Browse all events |
| `/events/[slug]` | `app/events/[slug]/page.js` | Event details & registration modal |
| `/passes` | `app/passes/page.js` | Buy passes (egames, workshop, edm, supersaver) |

### 6.3 Client Components

**Layout Components**:
- `Navbar.js` - Navigation header with login/profile
- `Footer.js` - Footer with links
- `page-ui/HeroSection` - Hero banner with countdown
- `page-ui/AboutSection` - Event description
- `page-ui/CategoriesSection` - Event categories grid
- `page-ui/TimelineSection` - Event timeline/schedule

**Feature Components**:
- `EventRegistrationModal.js` - Event registration form (solo/group)
- `MemberAcceptanceForm.js` - Accept/reject team invites
- `PasswordResetModal.js` - Password reset form
- `PaymentModal.js` - Payment modal (pass purchase)
- `PassPurchaseModal.js` - Pass purchase workflow
- `RegisterModal.js` - User registration form
- `LoginModal.js` - User login form
- `CertificateCard.js` - Certificate preview card
- `CertificateDetails.js` - Full certificate view
- `CertificateDisplay.js` - Certificate renderer

### 6.4 Client Features

**1. User Authentication**
   - Email/password registration
   - Email verification with token
   - Login with JWT
   - Password reset via email OTP
   - Profile view
   - Logout

**2. Event Browsing**
   - View all event categories
   - View events by category
   - View event details (poster, description, rules, timezone info)
   - Event requirements display (pass needed, team size, etc.)
   - Dynamic event registration form

**3. Event Registration**
   - Solo registration
   - Group registration with team members
   - Invite team members by email
   - Accept/reject team invites
   - Submit form fields (team data)
   - View my registrations
   - Withdraw registration
   - Update submission data

**4. Volunteer System**
   - Apply to volunteer for events
   - Dynamic volunteer form
   - View volunteer applications
   - Track volunteer status (pending/approved/rejected)

**5. Pass Management**
   - View available passes (egames, workshop, edm, supersaver)
   - Generate UPI QR codes
   - Submit payment with transaction ID
   - View pass purchase history
   - Upgrade pass (with credit calculation)
   - Track pass eligibility

**6. Certificates**
   - View personal certificates
   - Search certificates by event
   - Certificate types (participation, excellence, winner, completion)
   - Display certificate details
   - Certificate ID lookup
   - Filter by event

**7. User Dashboard**
   - View registered events
   - View team members and invites
   - View certificate collection
   - View pass status
   - Manage payments

**8. Additional Pages**
   - About page with event info
   - Contact form (submit queries)
   - Team page with member profiles
   - FAQ/Timeline

### 6.5 Client Store (Zustand)

**Auth Store** (`store/authStore.js`):
```javascript
{
  // User Data
  user: { id, name, email, role, specialRoles, jnanagniId, ... },
  token: String,
  
  // UI State
  openLoginModal: Boolean,
  openRegisterModal: Boolean,
  openPasswordResetModal: Boolean,
  isHydrated: Boolean,
  
  // Actions
  setUser(user),
  setToken(token),
  openLoginModal(),
  closeLoginModal(),
  openRegisterModal(),
  closeRegisterModal(),
  openPasswordResetModal(),
  closePasswordResetModal(),
  logout(),
  hydrate() // Load from localStorage
}
```

---

## 7. Authentication & Authorization

### 7.1 Authentication Flow

**Registration Flow**:
```
User fills form
  ↓
POST /auth/register
  ↓
Generate Jnanagni ID (JGN26-XXXX)
  ↓
Hash password (bcrypt)
  ↓
Generate verification token (64-byte hex)
  ↓
Set token expiry (30 mins)
  ↓
Send verification email
  ↓
User receives email with link
  ↓
Clicks link → /verify page
  ↓
POST /auth/verify-email with token
  ↓
Verify token, set isVerified: true
  ↓
Send welcome email
  ↓
Return auth token (7-day JWT)
  ↓
User logged in
```

**Login Flow**:
```
User enters email/password
  ↓
POST /auth/login
  ↓
Find user by email
  ↓
Compare password with bcrypt
  ↓
Generate JWT token (7 days)
  ↓
Return user + token
  ↓
Frontend stores in localStorage
  ↓
Include token in all subsequent requests
```

**Password Reset Flow**:
```
User clicks "forgot password"
  ↓
POST /auth/forgot-password with email
  ↓
Generate reset OTP (6-digit)
  ↓
Hash OTP and save with 10-min expiry
  ↓
Send OTP via email
  ↓
User enters OTP on reset page
  ↓
POST /auth/reset-password with OTP + newPassword
  ↓
Verify OTP hash and expiry
  ↓
Update password
  ↓
Clear reset token
  ↓
User can now login
```

### 7.2 JWT Token Structure

```javascript
{
  iss: 'jnanagni-server',
  id: ObjectId,              // User ID
  email: String,             // User email
  role: String,              // Primary role
  iat: Number,               // Issued at
  exp: Number                // Expires in 7 days
}

// Secret: process.env.JWT_SECRET || "BLACKBIRDCODELABS"
// Expiry: 7 days
```

### 7.3 Authorization Middleware

**protect** - Validates JWT and loads user
```javascript
// Checks: Authorization header for "Bearer {token}"
// Verifies JWT signature
// Loads user from DB
// Passes user to req.user
```

**authorize(...roles)** - Checks if user has specific special roles
```javascript
// Checks: Is req.user.specialRoles populated?
// Does user have ANY of the allowed roles?
// Array intersection: user.specialRoles ∩ allowedRoles
```

**verifyEventAuthority** - Ensures user can modify event
```javascript
// Checks:
//   - User is admin? → Allow
//   - User is coordinator of event? → Allow
//   - User is category lead of event's category? → Allow
//   - Otherwise → Deny
```

**verifyEventStaffAccess** - Ensures user is assigned to event
```javascript
// Checks:
//   - User is admin? → Allow
//   - User is category lead of event's category? → Allow
//   - User is coordinator of event? → Allow
//   - User is volunteer of event? → Allow
//   - Otherwise → Deny
```

**verifyCategoryOwnership** - Ensures category lead owns category
```javascript
// For POST /events (creating event)
// Checks: Is requestBody.categoryId owned by user?
// For PUT /categories (updating category)
// Checks: Is paramId category owned by user?
```

**ownership.middleware.js** - Full ownership verification
```javascript
export verifyEventAuthority - Check event permissions
export verifyEventStaffAccess - Check event staff access
export verifyCategoryOwnership - Check category lead ownership
```

### 7.4 Permission Matrix

| Action | student | gkvian | fetian | volume | coordinator | category_lead | admin | finance |
|--------|---------|--------|--------|--------|-------------|---------------|-------|---------|
| Register for event | ✓ | ✓ | ✓ | - | ✓ | ✓ | ✓ | - |
| Invite to team | ✓ | ✓ | ✓ | - | ✓ | ✓ | ✓ | - |
| Apply volunteer | ✓ | ✓ | ✓ | - | ✓ | ✓ | ✓ | - |
| Scan attendance | - | - | - | ✓ | ✓ | ✓ | ✓ | - |
| Create event | - | - | - | - | - | ✓ | ✓ | - |
| Edit event | - | - | - | - | ✓* | ✓ | ✓ | - |
| Delete event | - | - | - | - | - | ✓ | ✓ | - |
| Create category | - | - | - | - | - | ✓ | ✓ | - |
| Assign coordinator | - | - | - | - | - | ✓ | ✓ | - |
| Publish results | - | - | - | - | ✓ | ✓ | ✓ | - |
| View all users | - | - | - | - | - | - | ✓ | - |
| Change user roles | - | - | - | - | - | - | ✓ | - |
| Verify payments | - | - | - | - | - | - | ✓ | ✓ |
| Configure passes | - | - | - | - | - | - | ✓ | ✓ |
| View analytics | - | - | - | - | - | - | ✓ | - |

(*Coordinator can only edit their own events)

---

## 8. Utilities & Helpers

### 8.1 Error Handling

**ApiError** (`utils/ApiError.js`):
```javascript
class ApiError extends Error {
  constructor(statusCode, message, data = null) {
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
  }
}
```

**Error Middleware** (`middlewares/error.middleware.js`):
```javascript
// Catches all errors and returns standardized response
// Returns { success: false, statusCode, message, data }
```

### 8.2 Response Handling

**ApiResponse** (`utils/ApiResponse.js`):
```javascript
class ApiResponse {
  constructor(statusCode, data, message) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
  }
}
```

### 8.3 Async Handler

**asyncHandler** (`utils/asyncHandler.js`):
```javascript
// Wraps async route handlers to catch errors
// Automatically calls next(error) for Express error handling
```

### 8.4 Email Service

**sendVerificationEmail**:
- Sends verification token
- 30-minute expiry
- Contains verification link

**sendWelcomeEmail**:
- Sent after successful email verification
- Contains Jnanagni ID

**sendOtpEmail**:
- Sends password reset OTP
- 10-minute expiry

**sendRegistrationConfirmation**:
- Confirms event registration
- Includes registration details

**sendTeamInviteEmail**:
- Invites user to join team
- Contains acceptance link

**sendRoleAssignmentEmail**:
- Notifies of special role assignment
- Includes role details

**sendPaymentVerificationEmail**:
- Confirms payment verification
- Includes pass details

### 8.5 File Upload

**Upload Middleware** (`middlewares/upload.middleware.js`):
```javascript
// Multer configuration for file uploads
// Supports: poster, rulesetFile, banner images
// File size limit: 50MB (configurable)
// Storage: Local filesystem in /uploads directory
```

### 8.6 API Client

**Admin API Client** (`admin/lib/api.js`):
```javascript
// Axios instance with:
// - Base URL: process.env.NEXT_PUBLIC_API_URL
// - Request interceptor (adds Bearer token)
// - Response interceptor (handles errors)
// - Auto-retry on network errors

// Main methods:
login(email, password)
logout()
getCurrentUser()
getAllUsers(page, limit)
getPendingPayments()
// ... plus all endpoint methods
```

**Client API Client** (`client/lib/api.js`):
```javascript
// Similar structure to admin API client
// Used for event registration, pass purchase, certificates
```

### 8.7 Form Utilities

**validationHandler** (`utils/validationHandler.js`):
```javascript
// Validates registration form fields
// Handles dynamic field validation
// Email, phone, password validation
// Required field checking
```

### 8.8 Constants

**errorCodes** (`constants/errorCodes.js`):
```javascript
// Standard error codes:
INVALID_EMAIL, INVALID_PASSWORD, USER_EXISTS,
USER_NOT_FOUND, UNAUTHORIZED, FORBIDDEN,
INVALID_TOKEN, TOKEN_EXPIRED, etc.
```

### 8.9 Hooks (Admin)

**useAuthValidation** (`hooks/useAuthValidation.js`):
```javascript
// Validates user authentication
// Checks token expiry
// Auto-logout on expiry
// Redirects unauthenticated users
```

---

## Additional Information

### 6. Event Lifecycle

```
Event Created
  ├─→ Open for Registration
  ├─→ Create Rounds (Preliminary, Semi-Final, Final)
  ├─→ Activate Round 1
  │   ├─→ Mark Attendance via QR code
  │   ├─→ Input Results (draft)
  │   ├─→ Publish Results
  │   └─→ Disqualify Teams (if needed)
  ├─→ Activate Round 2 (if applicable)
  │   └─→ Repeat marking & publishing
  ├─→ Final Results Published
  ├─→ Generate Certificates
  │   ├─→ Winner Certificates (Top 3)
  │   ├─→ Participation Certificates
  │   └─→ Completion Certificates
  └─→ Event Closed
```

### Pass Purchase Workflow

```
User Purchases Pass
  ↓
POST /pass-orders/purchase
  ↓
Create PassOrder with status: pending
  ↓
Return UPI payment link
  ↓
User scans QR / transfers amount
  ↓
Frontend submits Transaction ID
  ↓
Admin verifies payment
  ↓
PUT /pass-orders/verify
  ↓
Add pass to user.purchasedPasses
  ↓
Set user.paymentStatus: verified
  ↓
User can now register for pass-required events
```

### Performance Considerations

1. **Indexing**:
   - User email (unique, fast login)
   - Registration: { registeredBy, event } (unique per team)
   - Result: { event, roundId } (unique per event per round)
   - Attendance: { event, roundId, user } (unique mark per person per round)
   - VolunteerRequest: { user, event } (unique per volunteer per event)

2. **Pagination**:
   - All list endpoints support pagination
   - Default limit: 10, max: 100
   - Page-based pagination using skip/limit

3. **Population**:
   - Selective field population to reduce data transfer
   - User queries: exclude password, tokens
   - Category/Event queries: populate lead/creator names only

4. **Rate Limiting**:
   - Commented out in current production config
   - Can enable: 30 requests per 5 minutes per IP

---

## Deployment Notes

### Environment Variables Required

**Server (.env)**:
```
PORT=5000
MONGODB_URI=mongodb://...
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
ADMIN_SECRET=admin-registration-secret
DEFAULT_UPI_ID=upi-id@bank
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
LIMIT=50mb
```

**Admin (.env.local)**:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

**Client (.env.local)**:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

---

## Summary Statistics

- **Total API Endpoints**: 80+
- **Database Collections**: 11
- **Admin Pages**: 15+
- **Client Pages**: 9+
- **User Roles**: 8
- **Components**: 50+
- **Pass Types**: 4
- **Certificate Types**: 4

---

## Document Version

- **Version**: 1.0
- **Generated**: May 3, 2026
- **Last Updated**: Comprehensive exploration
- **Status**: Complete & Production-Ready

---

*This documentation covers all features, endpoints, models, and functionality of the Jnanagni Event Management System as of the exploration date.*
