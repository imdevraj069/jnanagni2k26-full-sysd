# Jnanagni - Complete System Overview

## 📋 Table of Contents
1. [Executive Summary](#executive-summary)
2. [System Architecture](#system-architecture)
3. [Technology Stack](#technology-stack)
4. [Key Components](#key-components)
5. [System Capabilities](#system-capabilities)

---

## Executive Summary

**Jnanagni** is a comprehensive **Event Management Platform** designed for organizing, managing, and executing technical events at institutional level. It provides a complete ecosystem for event coordinators, administrators, volunteers, and participants to collaborate seamlessly.

### Core Purpose
- **Event Management**: Create, configure, and manage events with custom registration forms
- **User Management**: Comprehensive user system with role-based access control
- **Team Management**: Support for solo and team-based event participation
- **Payment Processing**: Integrate pass purchases and payment verification
- **Results & Certificates**: Generate and manage event results and certificates
- **Attendance Tracking**: QR-based attendance marking system
- **Admin Dashboard**: Centralized management interface for all operations

---

## System Architecture

### Three-Tier Architecture

```
┌─────────────────────────┐
│   Client Applications   │
│  (Frontend - Next.js)   │
├─────────────────────────┤
│   1. Admin Dashboard    │ (Admin Panel - Port 3002)
│   2. Client Website     │ (User-facing - Port 3000)
│   3. QR Scanner App     │ (Attendance marking)
├─────────────────────────┤
│    Backend API Server   │
│  (Express.js - Port 8001)
├─────────────────────────┤
│      MongoDB Database   │
└─────────────────────────┘
```

### Deployment Architecture

```
Docker Compose Environment
├── admin-service (Next.js - Port 3002)
├── server-service (Node.js - Port 8001)
├── mongodb-service (Port 27017)
└── nginx-proxy (Port 80/443)
```

---

## Technology Stack

### Frontend
- **Framework**: Next.js 16+ (React 19)
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand, React Context API
- **HTTP Client**: Native Fetch API
- **QR Code**: html5-qrcode, jsqr
- **Icons**: React Icons

### Backend
- **Framework**: Express.js 5
- **Runtime**: Node.js (ES Modules)
- **Database**: MongoDB 9 with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer
- **Email Service**: Nodemailer (SMTP)
- **Validation**: Custom middleware
- **Error Handling**: Centralized error middleware
- **Rate Limiting**: express-rate-limit
- **Security**: Helmet, CORS, bcryptjs

### DevOps
- **Containerization**: Docker & Docker Compose
- **Package Manager**: pnpm
- **Linting**: ESLint
- **Environment Management**: dotenv

---

## Key Components

### 1. **Server Backend** (/server)
- **13 API Modules** with 80+ endpoints
- **12 Controllers** for business logic
- **11 MongoDB Models** for data structure
- **4 Middleware Layers** for security and validation
- **Email Services** for notifications
- **File Upload** handling

### 2. **Admin Dashboard** (/admin)
- **15+ Pages** for comprehensive management
- **50+ Components** for UI
- **Dynamic Form Builder** for event configurations
- **Analytics Dashboard** with real-time statistics
- **User Management Interface** with role assignments
- **Event Configuration** with custom fields
- **Registration Management** with filtering
- **Certificate & Result Management**
- **Pass Configuration** interface
- **Payment Verification** system

### 3. **Client Website** (/client)
- **9+ Pages** for user interactions
- **Event Discovery** and browsing
- **User Registration** (solo/team)
- **Team Management** with member invitations
- **Pass Purchasing** with QR codes
- **Certificate Lookup** and viewing
- **User Dashboard** with registration tracking
- **Volunteer Applications**
- **Payment Gateway** integration

### 4. **Database** (MongoDB)
- **11 Collections** with relationships
- **Indexing** for performance optimization
- **Schema Validation** with Mongoose

---

## System Capabilities

### User Management
- ✅ User Registration with email verification
- ✅ Role-based access control (8 user types)
- ✅ Special roles assignment (admin, coordinator, category_lead, etc.)
- ✅ User payment verification
- ✅ Password reset with OTP
- ✅ User profile management

### Event Management
- ✅ Event CRUD operations
- ✅ Event categorization with category leads
- ✅ Dynamic registration form creation
- ✅ Custom form fields (text, number, URL, etc.)
- ✅ Event media uploads (posters, rulesets)
- ✅ Team-based event participation
- ✅ Solo participation option
- ✅ Team member invitations with acceptance/rejection
- ✅ Event status tracking (upcoming, ongoing, completed)

### Registration Management
- ✅ Individual and team registrations
- ✅ Team leader assignment
- ✅ Member invitation workflow
- ✅ Registration form submission with custom fields
- ✅ Registration status updates
- ✅ Registration deletion/cancellation
- ✅ Bulk registration filtering

### Results & Scoring
- ✅ Multi-round event support
- ✅ Dynamic result creation (rankings, scores, qualifying status)
- ✅ Public and private result views
- ✅ Round activation and publishing
- ✅ Qualified teams tracking
- ✅ Result bulk operations
- ✅ Winner identification

### Certificates
- ✅ 4 Certificate types (participation, excellence, winner, completion)
- ✅ Unique certificate ID generation
- ✅ Certificate lookup by ID
- ✅ User certificate history
- ✅ Category-wise certificates
- ✅ Bulk certificate generation from results

### Attendance System
- ✅ QR code-based marking
- ✅ Jnanagni ID scanning
- ✅ Round-wise attendance tracking
- ✅ Manual attendance marking
- ✅ Attendance statistics generation
- ✅ Undo/correction functionality

### Pass & Payment System
- ✅ 4 Pass types (egames, workshop, edm, supersaver)
- ✅ Pass pricing configuration
- ✅ Pass purchase ordering
- ✅ UPI payment with QR codes
- ✅ Payment status verification
- ✅ Pass assignment to users
- ✅ Pass removal functionality

### Volunteer Management
- ✅ Volunteer request submissions
- ✅ Volunteer request status tracking
- ✅ Event-wise volunteer assignment
- ✅ Bulk volunteer management

### Analytics & Reporting
- ✅ Dashboard statistics (events, users, registrations)
- ✅ Event analytics (participation rates, completion rates)
- ✅ Payment analytics
- ✅ Category-wise breakdowns
- ✅ Real-time statistics

---

## Data Flow Overview

### User Registration Flow
```
User Registration → Email Verification → Welcome Email → Login
           ↓
    Unique Jnanagni ID Generated
    JWT Token Created
    User Dashboard Accessible
```

### Event Registration Flow
```
Browse Events → Register (Solo/Team) → Custom Form Submission
         ↓
    Create Registration Record
    Assign Jnanagni IDs to Team Members
    Send Registration Confirmation
```

### Results & Certificates Flow
```
Event Completion → Create Round → Upload Results
         ↓
    Publish Results → Mark Qualified Teams
         ↓
    Auto-generate Certificates → User Accessible Certificates
```

### Payment & Pass Flow
```
Browse Passes → Add to Cart → Generate UPI QR
         ↓
    Payment Verification → Assign Pass
         ↓
    Pass Active in User Account
```

### Attendance Tracking Flow
```
Scan QR Code / Enter Jnanagni ID → Verify ID
         ↓
    Mark Attendance Record
    Update Event Participation Stats
    Access Attendance Reports
```

---

## Security Features

### Authentication
- JWT-based token generation (7-day expiry)
- Email verification before account activation
- Password hashing with bcryptjs (salt rounds: 10)
- Password reset with OTP verification

### Authorization
- Role-based access control (RBAC)
- Resource ownership verification
- Middleware-based permission checks
- Function-level access control

### Data Protection
- CORS enabled for trusted origins
- Helmet for HTTP headers security
- Rate limiting on sensitive endpoints
- Input validation on all routes

### Audit & Logging
- Timestamp tracking for all records
- User action logging
- Error logging with stack traces

---

## Performance Considerations

### Database Optimization
- Strategic indexing on frequently queried fields
- Relationship management with MongoDB references
- Pagination for large result sets
- Query optimization with lean() for read-only operations

### Caching Strategies
- Frontend client-side caching
- Static file serving optimization
- API response caching for read operations

### Scalability
- Stateless backend design (horizontal scaling ready)
- Database connection pooling
- File upload handling with Multer
- Async operations with Redis-ready architecture

---

## Integration Points

### Third-Party Services
1. **Email Service**: Gmail SMTP for notifications
2. **Payment Gateway**: UPI integration for passes
3. **File Storage**: Local filesystem with structured organization
4. **QR Code Generation**: Client-side QR generation

---

## Monitoring & Maintenance

### Health Checks
- Endpoint availability monitoring
- Database connection verification
- File upload directory permissions

### Logging
- Application error logs
- Access logs with Morgan
- Email delivery logs
- Database operation logs

### Backup Strategy
- MongoDB backup recommendations
- File upload backup procedures
- Environment variable backup security

