# User Roles & Permissions Matrix

## 📋 Table of Contents
1. [Role Hierarchy](#role-hierarchy)
2. [Primary Roles](#primary-roles)
3. [Special Roles](#special-roles)
4. [Permission Matrix](#permission-matrix)
5. [Role Assignment](#role-assignment)

---

## Role Hierarchy

```
┌─────────────────────┐
│   Admin (Root)      │  - Full system access
│                     │  - Can assign roles
│                     │  - Can delete resources
└──────────┬──────────┘
           │
   ┌───────┴────────┬───────────────┬──────────────────┐
   │                │               │                  │
   v                v               v                  v
Admin      Finance Team      Category Lead     Event Coordinator
                        (Can manage categories)  (Can manage events)
           │                          │                  │
           │                   Volunteer Support    Volunteer Support
           │
Category Leads & Event Coordinators
(Assign Volunteers/Faculty)
           │
           v
       Faculty
  (View Results & Attendance)
       │
       v
     Students
   (Core Users)


Primary Roles (Base User Type):
├── Student (default)
├── GKVian (Alumni)
├── FETian (Faculty)
└── Faculty

Special Roles (Can be assigned to any primary role):
├── admin (Full access)
├── finance_team (Payment management)
├── category_lead (Category owner)
├── event_coordinator (Event manager)
├── volunteer (Event volunteer)
└── None (Regular user)
```

---

## Primary Roles

### 1. **Student** (Default Role)
- General platform user
- Can register for events
- Can join teams
- Can apply as volunteer
- Can purchase passes
- Can view certificates

### 2. **GKVian** (Alumni)
- Extended privileges
- Can organize events (with admin approval)
- Networking access
- Job portal access

### 3. **FETian** (Faculty)
- Teaching staff designation
- Can monitor event results
- Can view attendance
- Can access analytics

### 4. **Faculty**
- Educational staff
- Can supervise events
- Can verify certifications
- Can view participant statistics

---

## Special Roles

### 1. **Admin** 🔐 (Highest Privilege)

**Capabilities:**
- ✅ Full system access
- ✅ Create, update, delete events
- ✅ Create, update, delete categories
- ✅ Manage all users
- ✅ Assign roles to anyone
- ✅ Verify user payments
- ✅ View analytics dashboard
- ✅ Publish/unpublish results
- ✅ Generate certificates
- ✅ Delete any resource
- ✅ Manage passes

**Limited to:**
- ❌ Cannot be removed by others
- ❌ Admin operations are audited

### 2. **Finance Team** 💰

**Capabilities:**
- ✅ Verify user payments
- ✅ View payment history
- ✅ Mark payments as verified/failed
- ✅ Generate payment reports
- ✅ Assign passes to users
- ✅ View dashboard statistics
- ✅ Configure passes and pricing

**Limited to:**
- ❌ Cannot modify user roles
- ❌ Cannot delete events
- ❌ Cannot create new events (read-only on most)

### 3. **Category Lead** 📚

**Capabilities:**
- ✅ Create categories
- ✅ Update own categories
- ✅ Manage events under own categories
- ✅ Create events
- ✅ Upload event media (posters, rulesets)
- ✅ Assign coordinators to events
- ✅ View registrations for own events
- ✅ Create and publish results for own events
- ✅ Manage certificates for own events

**Limited to:**
- ❌ Can only edit own categories
- ❌ Cannot edit other category leads' content
- ❌ Cannot delete categories
- ❌ Cannot modify user roles (except coordinators)
- ❌ Cannot view payment details

### 4. **Event Coordinator** 👥

**Capabilities:**
- ✅ View event details
- ✅ Mark attendance (scan QR codes)
- ✅ View registrations
- ✅ Update registration status
- ✅ View attendance statistics
- ✅ Assign volunteers to tasks
- ✅ View event analytics
- ✅ Generate attendance reports

**Limited to:**
- ❌ Cannot create events
- ❌ Cannot modify event details
- ❌ Cannot delete events
- ❌ Cannot modify registration details
- ❌ Cannot publish results
- ❌ Cannot manage categories

### 5. **Volunteer** 🤝

**Capabilities:**
- ✅ View assigned event details
- ✅ Mark attendance (basic permissions)
- ✅ View participant lists
- ✅ Submit volunteer requests
- ✅ View own volunteer assignments
- ✅ Access volunteer portal

**Limited to:**
- ❌ Cannot create events
- ❌ Cannot modify events
- ❌ Cannot delete registrations
- ❌ Cannot publish results
- ❌ Cannot mark payments
- ❌ Cannot assign other volunteers

---

## Permission Matrix

| Operation | Student | GKVian | Faculty | Student+Admin | Finance | Lead | Coordinator | Volunteer |
|-----------|---------|--------|---------|---------------|---------|------|-------------|-----------|
| **AUTH** |
| Register | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Login | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Verify Email | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Reset Password | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **CATEGORY** |
| View Categories | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create Category | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Update Category | ❌ | ❌ | ❌ | ✅ | ❌ | Own | ❌ | ❌ |
| Delete Category | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **EVENTS** |
| View Events | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create Event | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Update Event | ❌ | ❌ | ❌ | ✅ | ❌ | Own | ❌ | ❌ |
| Delete Event | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Add Coordinator | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| **REGISTRATION** |
| Register for Event | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View Own Registrations | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View All Registrations | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ | ❌ |
| Update Registration Status | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ | ❌ |
| Delete Registration | Own | Own | Own | ✅ | ❌ | ✅ | ✅ | ❌ |
| **TEAM** |
| Invite Team Members | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Respond to Invite | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Remove Team Member | Own | Own | Own | ✅ | ❌ | ✅ | ✅ | ❌ |
| **RESULTS** |
| View Public Results | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create Round | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Create Results | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | Lead | ❌ |
| Publish Results | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| View All Results | ❌ | ❌ | Faculty | ✅ | ❌ | ✅ | ✅ | ❌ |
| **ATTENDANCE** |
| Mark Attendance | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ | ✅ |
| View Attendance | ❌ | ❌ | Faculty | ✅ | ❌ | ✅ | ✅ | ❌ |
| **CERTIFICATES** |
| View Own Certificates | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View All Certificates | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Generate Certificates | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| **PAYMENTS & PASSES** |
| Purchase Pass | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View Payment Status | Own | Own | Own | ✅ | ✅ | ✅ | ❌ | ❌ |
| Verify Payment | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Assign Pass | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Configure Pass | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **USER MANAGEMENT** |
| View User Profile | Own | Own | Own | ✅ | ❌ | ❌ | ❌ | ❌ |
| View All Users | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Assign Role | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Delete User | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **VOLUNTEERS** |
| Submit Volunteer Request | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View Own Requests | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View All Requests | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ | ❌ |
| Update Request Status | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ | ❌ |

---

## Role Assignment

### How Roles Are Assigned

#### 1. **Primary Role** (Assigned at Registration)
- Default: `student`
- Options: `student`, `gkvian`, `fetian`, `faculty`
- Set during user registration
- Can be changed by admin

#### 2. **Special Role** (Assigned by Admin)
- Default: `None` (regular user)
- Options: 
  - `admin` - Full system access via secret code at registration
  - `finance_team` - Payment management
  - `category_lead` - Category ownership
  - `event_coordinator` - Event management
  - `volunteer` - Event volunteer

### Assignment Process

#### Via Admin Secret (At Registration)
```javascript
// In registration request body
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secure123",
  "adminSecret": "ADMIN_SECRET_KEY" // If matches env var, user becomes admin
}
```

#### Via Admin Dashboard (Post-Registration)
```javascript
PUT /api/v1/admin/users/:id/role
{
  "specialRoles": ["event_coordinator", "volunteer"]
}
```

### Role Combinations

Users can have:
1. **One Primary Role** + **One or More Special Roles**
   - Example: `student` with `event_coordinator` + `volunteer`
   - Example: `faculty` with `category_lead`

2. **Multiple Special Roles**
   - Example: `admin` + `finance_team` (`admin` is umbrella)

### Role Inheritance

```
Admin inherits all permissions from:
├── Finance Team
├── Category Lead
├── Event Coordinator
└── Volunteer
```

---

## Access Control Middleware

### Implementation

```javascript
// Middleware checks role during route access
middleware.authorize('admin', 'category_lead', 'event_coordinator')

// Verifies user has at least one of the listed roles
// If not, returns 403 Forbidden
```

### Common Authorization Patterns

#### Admin Only
```
authorize('admin')
```

#### Event Organizers
```
authorize('admin', 'category_lead', 'event_coordinator')
```

#### Event Staff
```
authorize('admin', 'event_coordinator', 'volunteer', 'category_lead')
```

#### Finance & Admin
```
authorize('admin', 'finance_team')
```

---

## Best Practices

### 1. Principle of Least Privilege
- Assign only necessary roles
- Regular audits of role assignments
- Remove roles when no longer needed

### 2. Role Segregation
- Finance team members stay separate from event coordination
- Category leads don't have event coordinator authority by default
- Volunteers have limited permissions

### 3. Audit Trail
- Log all role assignments
- Track role changes over time
- Monitor unusual access patterns

### 4. Cross-Role Collaboration
- Events can have multiple coordinators
- Categories can have multiple leads
- Finance team can assist coordinators

---

## Glossary

- **Primary Role**: User's main designation (student, alumni, etc.)
- **Special Role**: Additional privilege role (admin, coordinator, etc.)
- **RBAC**: Role-Based Access Control
- **Ownership**: User resource belongs to them (category, event, etc.)
- **Authorization**: Permission to perform an action
- **Authentication**: Verification of user identity

