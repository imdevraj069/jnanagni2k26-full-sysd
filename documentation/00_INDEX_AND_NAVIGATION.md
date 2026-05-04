# Documentation Index & Navigation Guide

Welcome to the Jnanagni Event Management Platform documentation. This is your complete reference guide.

## 📞 Quick Navigation

### For First-Time Setup
1. **Read**: [System Overview](01_SYSTEM_OVERVIEW.md) - Understand architecture
2. **Setup**: Follow environment variables checklist
3. **Deploy**: Follow deployment guide

### For API Developers
- **Client APIs**: [Client API Documentation](04_CLIENT_API_DOCUMENTATION.md)
- **Admin APIs**: [Admin API Documentation](05_ADMIN_API_DOCUMENTATION.md)
- **Data Models**: [Database Models & Schema](06_DATA_MODELS_AND_SCHEMA.md)

### For Project Managers
- **Features List**: [Complete Features Documentation](03_FEATURES_DOCUMENTATION.md)
- **User Roles**: [Roles & Permissions Matrix](02_ROLES_AND_PERMISSIONS.md)
- **Statistics**: See System Overview for key metrics

### For DevOps/System Admin
- **Architecture**: [System Overview - Architecture Section](01_SYSTEM_OVERVIEW.md#system-architecture)
- **Deployment**: See deployment documentation
- **Database**: [Database Models - Indexing Strategy](06_DATA_MODELS_AND_SCHEMA.md#indexing-strategy)

---

## 📚 Documentation Files

### 1. **System Overview** (`01_SYSTEM_OVERVIEW.md`)
**What it covers**:
- Executive summary of the platform
- System architecture (three-tier, deployment)
- Technology stack (frontend, backend, DevOps)
- Key components overview
- System capabilities checklist
- Data flow diagrams
- Security features
- Performance considerations
- Integration points
- Monitoring & maintenance

**Read this if**: You're new to the project or need to understand the big picture

**Key Sections**:
- System Architecture (tech stack)
- Key Components (13 APIs, 15+ pages, 11 collections)
- System Capabilities (80+ features)

---

### 2. **Roles & Permissions** (`02_ROLES_AND_PERMISSIONS.md`)
**What it covers**:
- 8 user types (4 primary + 4 special roles)
- Detailed capability matrix
- Permission breakdown by role
- Role assignment process
- Role inheritance model
- Access control middleware
- Best practices for role management

**Read this if**: You're managing user access or understanding authorization

**Key Sections**:
- Role Hierarchy (visual diagram)
- Permission Matrix (80+ operations)
- Role Assignment (automatic and manual)

---

### 3. **Features Documentation** (`03_FEATURES_DOCUMENTATION.md`)
**What it covers**:
- Every feature in the system
- User registration and profile
- Authentication & security flows
- Event management (categories, creation, forms)
- Registration system (solo/team)
- Team management
- Results & multi-round events
- Certificate generation
- Attendance tracking
- Pass & payment system
- Volunteer management
- Analytics & reporting

**Read this if**: You need to understand what the system does

**Key Sections**:
- 11 major feature areas
- Feature matrix showing role access
- Data models for each feature

---

### 4. **Client API Documentation** (`04_CLIENT_API_DOCUMENTATION.md`)
**What it covers**:
- All public and user-facing APIs
- 7 API categories (50+ endpoints)
- Request/response examples
- Error handling
- Authentication requirements
- Payloads and parameters

**API Categories**:
1. Authentication (register, login, password reset, email verification)
2. User Management (profile, payment status, scanner lookup)
3. Events (browse categories, view events, filter)
4. Registration (register for event, team management)
5. Certificates (view, lookup, download)
6. Pass & Payment (purchase passes, order creation)
7. Volunteer (apply, manage requests)

**Read this if**: You're building a client application

**Format for each API**:
- Endpoint path and HTTP method
- Access level (public/protected)
- Request payload with parameter details
- Response with example data
- Error codes
- Use cases

---

### 5. **Admin API Documentation** (`05_ADMIN_API_DOCUMENTATION.md`)
**What it covers**:
- All admin and staff-facing APIs
- 11 API categories (80+ endpoints)
- Role-based access control patterns
- Advanced operations (bulk updates, analytics)

**API Categories**:
1. User Management (view, verify, role assignment)
2. Category Management (create, update, delete)
3. Event Management (create, configure, assign staff)
4. Registration Management (view, update status, delete)
5. Results Management (create rounds, enter results, publish)
6. Attendance Tracking (mark attendance, statistics)
7. Certificate Management (generate, assign types)
8. Pass Management (configure, assign, remove)
9. Volunteer Management (review requests, assign roles)
10. Analytics (dashboard, detailed analytics)

**Read this if**: Building admin dashboard or management tools

**Format**: Same as Client API Documentation

---

### 6. **Data Models & Schema** (`06_DATA_MODELS_AND_SCHEMA.md`)
**What it covers**:
- 11 MongoDB collections
- Complete schema definitions for each model
- Field descriptions and types
- Indexed fields for performance
- Data relationships & ERD
- Indexing strategy
- Data retention policy
- Validation rules

**Collections**:
1. Users
2. EventCategories
3. Events
4. Registrations
5. Results
6. Certificates
7. Attendance
8. Passes
9. PassOrders
10. VolunteerRequests
11. Queries

**Read this if**: Building database queries or understanding data structure

---

## 🔍 Find Information By Topic

### Authentication & Security
- **Concepts**: [Features - Authentication & Security](03_FEATURES_DOCUMENTATION.md#authentication--security)
- **Implementation**: [Client API - Auth Endpoints](04_CLIENT_API_DOCUMENTATION.md#authentication-apis)
- **Database**: [Data Models - User Model](06_DATA_MODELS_AND_SCHEMA.md#user-model)

### Event Management
- **Concept**: [Features - Event Management](03_FEATURES_DOCUMENTATION.md#event-management)
- **APIs Client**: [Client API - Event APIs](04_CLIENT_API_DOCUMENTATION.md#event-apis)
- **APIs Admin**: [Admin API - Event Management](05_ADMIN_API_DOCUMENTATION.md#event-management-apis)
- **Database**: [Data Models - Event Model](06_DATA_MODELS_AND_SCHEMA.md#event-model)

### Registrations & Teams
- **Concept**: [Features - Registration](03_FEATURES_DOCUMENTATION.md#registration-system) + [Teams](03_FEATURES_DOCUMENTATION.md#team-management)
- **APIs Client**: [Client API - Registration](04_CLIENT_API_DOCUMENTATION.md#registration-apis)
- **APIs Admin**: [Admin API - Registration Mgmt](05_ADMIN_API_DOCUMENTATION.md#registration-management-apis)
- **Database**: [Data Models - Registration Model](06_DATA_MODELS_AND_SCHEMA.md#registration-model)

### Results & Certificates
- **Concepts**: [Features - Results](03_FEATURES_DOCUMENTATION.md#results--scoring) + [Certificates](03_FEATURES_DOCUMENTATION.md#certificate-system)
- **APIs Client**: [Client API - Certificates](04_CLIENT_API_DOCUMENTATION.md#certificate-apis)
- **APIs Admin**: [Admin API - Results & Certificates](05_ADMIN_API_DOCUMENTATION.md#results-management-apis)
- **Database**: [Data Models - Result & Certificate](06_DATA_MODELS_AND_SCHEMA.md#result-model)

### Attendance Tracking
- **Concept**: [Features - Attendance](03_FEATURES_DOCUMENTATION.md#attendance-tracking)
- **APIs**: [Admin API - Attendance](05_ADMIN_API_DOCUMENTATION.md#attendance-apis)
- **Database**: [Data Models - Attendance](06_DATA_MODELS_AND_SCHEMA.md#attendance-model)

### Payments & Passes
- **Concepts**: [Features - Pass & Payment](03_FEATURES_DOCUMENTATION.md#pass--payment-system)
- **APIs Client**: [Client API - Pass APIs](04_CLIENT_API_DOCUMENTATION.md#pass--payment-apis)
- **APIs Admin**: [Admin API - Pass Management](05_ADMIN_API_DOCUMENTATION.md#pass-management-apis)
- **Database**: [Data Models - Pass Models](06_DATA_MODELS_AND_SCHEMA.md#pass-model)

### User Management & Roles
- **Roles**: [Roles & Permissions](02_ROLES_AND_PERMISSIONS.md)
- **User Features**: [Features - User Management](03_FEATURES_DOCUMENTATION.md#user-management)
- **APIs Admin**: [Admin API - User Mgmt](05_ADMIN_API_DOCUMENTATION.md#user-management-apis)
- **Database**: [Data Models - User](06_DATA_MODELS_AND_SCHEMA.md#user-model)

### Analytics & Reporting
- **Features**: [Features - Analytics](03_FEATURES_DOCUMENTATION.md#analytics--reporting)
- **APIs Admin**: [Admin API - Analytics](05_ADMIN_API_DOCUMENTATION.md#analytics-apis)

### Volunteer Management
- **Features**: [Features - Volunteers](03_FEATURES_DOCUMENTATION.md#volunteer-management)
- **APIs Client**: [Client API - Volunteer APIs](04_CLIENT_API_DOCUMENTATION.md#volunteer-apis)
- **APIs Admin**: [Admin API - Volunteer Mgmt](05_ADMIN_API_DOCUMENTATION.md#volunteer-management-apis)
- **Database**: [Data Models - Volunteer Request](06_DATA_MODELS_AND_SCHEMA.md#volunteer-request-model)

---

## 📊 Quick Reference

### API Quick Links

| Operation | Endpoint | Method | Auth | Doc |
|-----------|----------|--------|------|-----|
| User Registration | `/auth/register` | POST | Public | Client |
| User Login | `/auth/login` | POST | Public | Client |
| Verify Email | `/auth/verify-email` | POST | Public | Client |
| Browse Events | `/events` | GET | Public | Client |
| Register for Event | `/events/register` | POST | Protected | Client |
| View Certificates | `/certificates/user/:userId` | GET | Protected | Client |
| Create Event | `/admin/events` | POST | Admin | Admin |
| Create Round | `/admin/results/:eventId/rounds` | POST | Admin | Admin |
| Upload Results | `/admin/results/:eventId/round/:roundId` | POST | Admin | Admin |
| Mark Attendance | `/admin/attendance/mark` | POST | Protected | Admin |
| Get Analytics | `/admin/stats/overview` | GET | Admin | Admin |

### Role Access Quick Chart

| Feature | Student | Admin | Lead | Coordinator |
|---------|---------|-------|------|-------------|
| Browse Events | ✅ | ✅ | ✅ | ✅ |
| Register | ✅ | ✅ | ✅ | ✅ |
| Create Event | ❌ | ✅ | ✅ | ❌ |
| Manage Event | ❌ | ✅ | ✅ | ✅ |
| Mark Attendance | ❌ | ✅ | ✅ | ✅ |
| Upload Results | ❌ | ✅ | ✅ | ❌ |
| Verify Payments | ❌ | ✅ | ❌ | ❌ |
| View Analytics | ❌ | ✅ | Own | Own |

### Database Collections Overview

| Collection | Documents | Primary Purpose |
|-----------|-----------|-----------------|
| users | ~5000 | User accounts & auth |
| events | ~25 | Event definitions |
| eventcategories | ~5 | Event organization |
| registrations | ~3500 | Event participation |
| results | ~5000 | Event scoring |
| certificates | ~2100 | Achievement records |
| attendance | ~10000 | Entry tracking |
| passes | ~4 | Pass offerings |
| passorders | ~2000 | Payment records |
| volunteerrequests | ~200 | Volunteer apps |
| queries | ~500 | Support tickets |

---

## 🎯 Common Tasks

### I want to...

**Register a new user**
→ See: [Client API - User Registration](04_CLIENT_API_DOCUMENTATION.md#1-user-registration)

**Create an event**
→ See: [Admin API - Create Event](05_ADMIN_API_DOCUMENTATION.md#1-create-event)

**Set up event registration form fields**
→ See: [Features - Custom Registration Forms](03_FEATURES_DOCUMENTATION.md#33-custom-registration-forms)

**Assign user roles**
→ See: [Admin API - Change User Role](05_ADMIN_API_DOCUMENTATION.md#5-change-user-role)

**View event registrations**
→ See: [Admin API - Get Registrations by Event](05_ADMIN_API_DOCUMENTATION.md#1-get-registrations-by-event)

**Upload event results**
→ See: [Admin API - Create Results](05_ADMIN_API_DOCUMENTATION.md#3-create-results)

**Mark attendance**
→ See: [Admin API - Mark Attendance](05_ADMIN_API_DOCUMENTATION.md#1-mark-attendance)

**Generate certificates**
→ See: [Admin API - Create/Update Operation](05_ADMIN_API_DOCUMENTATION.md) (Auto-generated from results)

**Configure passes**
→ See: [Admin API - Create/Update Pass](05_ADMIN_API_DOCUMENTATION.md#1-createupdate-pass)

**View analytics**
→ See: [Admin API - Dashboard Statistics](05_ADMIN_API_DOCUMENTATION.md#1-get-dashboard-statistics)

**Manage volunteers**
→ See: [Admin API - Volunteer Management](05_ADMIN_API_DOCUMENTATION.md#volunteer-management-apis)

---

## 📈 Statistics & Metrics

### System Scale
- **Users**: ~5000 (growing monthly)
- **Events**: ~25 (2-3 per month)
- **Registrations**: ~3500 (70% team-based)
- **Certificates**: ~2100 issued
- **Pass Revenue**: ~₹500,000 annually

### Performance Targets
- **API Response Time**: < 200ms (p95)
- **Database Query Time**: < 50ms (p95)
- **Availability**: 99.9% (SLA)
- **Concurrent Users**: 500+

### Growth Projections
- **Monthly User Growth**: 15%
- **Events Growth**: 20% YoY
- **Data Growth**: ~500 MB/year

---

## 🔧 Troubleshooting

### "User not found" error
→ Check: [User Model](06_DATA_MODELS_AND_SCHEMA.md#user-model) + Email verification status

### "Unauthorized - Invalid token"
→ Check: [Client API - Error Handling](04_CLIENT_API_DOCUMENTATION.md#error-handling)

### "Registration closed"
→ Check: Event registration deadline and status

### "Payment verification failed"
→ Check: [Pass & Payment APIs](05_ADMIN_API_DOCUMENTATION.md#pass-management-apis)

### "Certificate not found"
→ Check: Results published and certificates generated

### Database performance issues
→ Check: [Indexing Strategy](06_DATA_MODELS_AND_SCHEMA.md#indexing-strategy)

---

## 📝 Documentation Maintenance

### Last Updated
- System Overview: January 2024
- API Documentation: January 2024
- Database Schema: January 2024
- Features List: January 2024

### Version
- Documentation Version: 1.0
- Platform Version: 1.0
- API Version: v1

### Feedback & Updates
For documentation updates or corrections, contact the development team.

---

## 📞 Support & Resources

### Development Setup
1. Read [System Overview](01_SYSTEM_OVERVIEW.md)
2. Check `.env` files (provided separately)
3. Follow deployment guide

### Common Questions Answered In

**"How do I...?"**
- User registration? → Client API Docs
- Create an event? → Admin API Docs
- Manage event? → Features + Admin API
- Understand data flow? → System Overview
- Fix permissions? → Roles & Permissions

**"What is...?"**
- The data structure? → Database Schema
- A specific API? → API Documentation
- A feature? → Features Documentation

**"How do I ensure...?"**
- Security? → System Overview - Security Features
- Performance? → System Overview - Performance
- Scalability? → System Overview - Scalability

---

## 🎓 Learning Path

### For Backend Developer
1. System Overview - understand architecture
2. Data Models - understand database
3. Admin API - implement endpoints
4. Features - verify completeness

### For Frontend Developer
1. System Overview - understand architecture
2. Roles & Permissions - understand access control
3. Features - understand what to build
4. Client API - implement frontend calls

### For DevOps Engineer
1. System Overview - architecture & deployment
2. Environment variables - setup
3. Database setup - MongoDB config
4. Monitoring - health checks

### For Product Manager
1. System Overview - executive summary
2. Features - complete feature list
3. Roles & Permissions - user types
4. Statistics - metrics & analytics

---

## ✅ Documentation Checklist

This documentation includes:
- ✅ System architecture and overview
- ✅ Complete user roles & permissions
- ✅ All features (100+ items)
- ✅ Client API (50+ endpoints)
- ✅ Admin API (80+ endpoints)
- ✅ Database schema (11 collections)
- ✅ Data relationships & ERD
- ✅ Request/response examples
- ✅ Error handling guide
- ✅ Performance considerations
- ✅ Security features
- ✅ Index strategy

**Missing sections**: Deployment guide, Docker setup, monitoring dashboards (available separately)

