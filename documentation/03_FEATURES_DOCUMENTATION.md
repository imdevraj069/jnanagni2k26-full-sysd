# Complete Features Documentation

## 📋 Table of Contents
1. [User Management](#user-management)
2. [Authentication & Security](#authentication--security)
3. [Event Management](#event-management)
4. [Registration System](#registration-system)
5. [Team Management](#team-management)
6. [Results & Scoring](#results--scoring)
7. [Certificate System](#certificate-system)
8. [Attendance Tracking](#attendance-tracking)
9. [Pass & Payment System](#pass--payment-system)
10. [Volunteer Management](#volunteer-management)
11. [Analytics & Reporting](#analytics--reporting)

---

## User Management

### 1.1 User Registration
**Feature**: Complete user registration with email verification

**Capabilities**:
- User registration with email verification
- Automatic Jnanagni ID generation (Format: JGN26-XXXX)
- Role selection during registration (student, gkvian, fetian, faculty)
- Admin secret-based admin account creation
- Profile information capture (name, email, contact, college, branch, campus)

**Data Captured**:
- Name, Email, Password (hashed)
- Contact number, WhatsApp number
- College, Branch, Campus (FET/University/KGC)
- Role (Primary designation)
- Special roles (None by default)
- Unique Jnanagni ID

**Verification Process**:
```
Registration → Send Email → Verify Link → Account Activated → Welcome Email
```

**Email Templates**:
- Verification email with 10-minute token expiry
- Welcome email upon verification
- Password reset OTP emails
- Notification emails

### 1.2 User Profile Management
**Feature**: View and manage user information

**Capabilities**:
- View profile details
- Update personal information
- Download payment receipts
- View event participation history
- Track certificates
- View purchased passes

### 1.3 Payment Status Management
**Feature**: Track and verify payment status

**Types of User Payment Statuses**:
- `none` - No payment made
- `pending` - Payment submitted, awaiting verification
- `verified` - Payment confirmed
- `failed` - Payment failed or rejected

**Capabilities**:
- Check payment status via Jnanagni ID
- Finance team verification of payments
- Manual mark as verified
- Payment history tracking
- User to admin payment alerts

### 1.4 User Search & Filtering
**Feature**: Search and filter users (Admin)

**Filter Options**:
- By Jnanagni ID
- By Email
- By Role (student, gkvian, fetian, faculty)
- By Special Role (admin, coordinator, category_lead, etc.)
- By Verification Status
- By Payment Status
- By Registration Date

**Access**: Admin only with bulk update capability

---

## Authentication & Security

### 2.1 Registration & Login Flow

### Registration
```
POST /api/v1/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secure123!",
  "contactNo": "+91-9876543210",
  "whatsappNo": "+91-9876543210",
  "college": "Delhi Technological University",
  "branch": "Computer Science",
  "campus": "FET",
  "role": "student",
  "adminSecret": "" // Only for admin registration
}

Response {
  "jnanagniId": "JGN26-AB12",
  "message": "Registration successful. Check email to verify."
}
```

### Email Verification
```
POST /api/v1/auth/verify-email
{
  "jnanagniId": "JGN26-AB12",
  "token": "verification_token_from_email"
}

Response {
  "user": { ...user details... },
  "token": "JWT_AUTH_TOKEN",
  "message": "Email verified successfully!"
}
```

### Login
```
POST /api/v1/auth/login
{
  "email": "john@example.com",
  "password": "secure123!"
}

Response {
  "user": { ...user details... },
  "token": "JWT_AUTH_TOKEN",
  "message": "Logged in successfully!"
}
```

### 2.2 Password Reset

#### Step 1: Request Password Reset
```
POST /api/v1/auth/forgot-password
{
  "email": "john@example.com"
}

Response {
  "message": "OTP sent to your email. Valid for 10 minutes."
}
```

#### Step 2: Reset Password with OTP
```
POST /api/v1/auth/reset-password
{
  "email": "john@example.com",
  "otp": "123456",
  "newPassword": "newSecure123!"
}

Response {
  "message": "Password reset successfully!"
}
```

### 2.3 JWT Authentication

**Token Details**:
- Algorithm: HS256
- Payload: `{ id, email, role }`
- Expiry: 7 days (configurable)
- Storage: httpOnly cookies (frontend stores in secure storage)

**Header Format**:
```
Authorization: Bearer <JWT_TOKEN>
```

### 2.4 Security Features
- Password hashing: bcryptjs (salt rounds: 10)
- Email verification before account activation
- OTP-based password reset
- JWT token expiry and rotation ready
- Rate limiting on auth endpoints
- CORS protection
- Helmet security headers
- Input validation on all endpoints

---

## Event Management

### 3.1 Category Management

**Capabilities**:
- Create event categories with descriptions
- Upload category banners
- Assign category leads
- Update category information
- Delete empty categories
- View category statistics

**Category Leading**:
- Category leads own one or more categories
- Can create events under their categories
- Can manage events and coordinators
- Can view all registrations for their events

**Data Model**:
```
{
  name: "Technical Events",
  description: "All technical competitions",
  lead: ObjectId(category_lead_user),
  banner: "url_to_banner_image",
  createdAt: timestamp,
  eventCount: 5
}
```

### 3.2 Event Creation & Management

**Capabilities**:
- Create new events in categories
- Upload event posters and rulesets
- Configure event settings (solo/team, team size, dates)
- Custom registration form field creation
- Set event status (draft, upcoming, ongoing, completed)
- Add event coordinators
- Add event volunteers
- Update event details
- Publish/unpublish events
- Delete events with registrations

**Event Configuration Options**:
- Event name and slug
- Description with rich text
- Start and end dates
- Venue information
- Category assignment
- Solo participation option (enable/disable)
- Team participation option (enable/disable)
- Minimum team size
- Maximum team size
- Registration deadline
- Event poster
- Ruleset document

**Event Statuses**:
- `draft` - Event not yet published
- `upcoming` - Event scheduled
- `ongoing` - Event in progress
- `completed` - Event finished
- `cancelled` - Event cancelled

**Event Roles**:
- **Organizer/Lead**: Creates and manages event
- **Coordinator**: Manages on-ground activities (attendance, results)
- **Volunteer**: Assists in execution

### 3.3 Custom Registration Forms

**Feature**: Create dynamic registration forms for each event

**Supported Field Types**:
- `text` - Short text input
- `number` - Numeric input
- `url` - URL validation
- `email` - Email validation
- `textarea` - Long text
- `select` - Dropdown selection
- `checkbox` - Multiple choice
- `date` - Date picker
- `phone` - Phone number validation

**Field Configuration**:
```
{
  fieldLabel: "GitHub Profile",
  fieldType: "url",
  required: true,
  placeholder: "https://github.com/username",
  helpText: "Your public GitHub profile"
}
```

**Use Cases**:
- Collect GitHub profiles for coding contests
- Gather team project ideas
- Festival theme preferences
- Dietary restrictions for events
- Leadership preferences
- Technical skill assessment

### 3.4 Event Discovery

**Public Access**:
- Browse all events
- Filter by category
- View event details
- Check registration status
- View event rules and information

**Features**:
- Event slug-based URLs for SEO
- Event search by name/category
- Upcoming events highlighting
- Completed events archives
- Category-wise browsing

---

## Registration System

### 4.1 Event Registration

**Registration Types**:
- **Solo Registration**: Single participant
- **Team Registration**: Team leader registers, invites members

**Registration Flow**:
```
1. Browse Event
2. Click "Register"
3. Submit Custom Form (if event has fields)
4. Confirm Registration
5. Receive Confirmation Email
```

**Data Captured**:
- User/Team info
- Custom form responses
- Submission timestamp
- Payment status (if required)

**Registration Statuses**:
- `pending` - Initial state, awaiting confirmation
- `confirmed` - Verified and active
- `rejected` - Not approved
- `cancelled` - User withdrew
- `completed` - Event finished

### 4.2 Registration Management (Team Feature)

**Team Leader Capabilities**:
- Register as team leader
- Invite team members via email
- Set team size range
- View team member status
- Remove members before event
- Dissolve team

**Team Member Capabilities**:
- Accept/reject team invite
- View team details
- Submit custom form responses
- Participate in event activities
- Leave team (before event)

**Team Invitation Process**:
```
1. Leader invites members (email-based)
2. Member receives invite notification
3. Member logs in and views invite
4. Member accepts or rejects
5. Leader sees updated team status
6. All team members receive confirmation
```

**Team Constraints**:
- Minimum 2 members per team
- Maximum configurable per event
- Solo registration if solo mode enabled
- Team size must be consistent
- Only leader can modify team before event

### 4.3 Registration Status Updates

**Admin Capabilities**:
- Change registration status
- Add notes
- Verify team composition
- Update custom form responses
- Bulk status changes
- Generate registration reports

**User Capabilities**:
- View registration status
- Update custom form fields after registration
- Cancel registration (if allowed)
- View team composition

---

## Team Management

### 5.1 Team Creation & Invitations

**Process**:
1. Leader registers as team
2. System holds placeholder spots
3. Leader invites specific users
4. Invites sent via email with unique link
5. Members accept/reject within timeframe

**Features**:
- Invite multiple members at once
- Cancel pending invites
- Resend invite reminders
- View invite status
- Track acceptance rate

### 5.2 Team Modifications

**Allowed Actions Before Event**:
- Add members (up to team size limit)
- Remove members
- Modify team name
- Leave team as member

**Restricted After Event Start**:
- Cannot modify team roster
- Cannot add/remove members
- Locks team for scoring

### 5.3 Team Scoring

**Team-based Event Scoring**:
- Entire team shares rank
- Team score calculated from aggregated performance
- Equal points for all team members
- Qualified status applies to whole team

**Certificate Generation**:
- All team members receive certificates
- Names individually on certificate
- Event and role clearly marked

---

## Results & Scoring

### 6.1 Multi-Round Event System

**Feature**: Support events with multiple rounds/stages

**Round Management**:
- Create rounds with names and descriptions
- Set round sequence
- One active round at a time
- Activate rounds progressively

**Round Statuses**:
- `created` - Round defined
- `active` - Currently accepting results
- `completed` - Results finalized
- `published` - Results visible to public

**Round Details**:
```
{
  eventId: ObjectId,
  roundName: "Prelims",
  roundDescription: "Initial screening round",
  sequenceNumber: 1,
  qualificationCriteria: "Top 10 teams",
  status: "active",
  createdAt: timestamp
}
```

### 6.2 Result Creation & Management

**Result Entry Process**:
1. Create round
2. Activate round
3. Upload results (individual entries or bulk)
4. Assign ranks/scores/qualifying status
5. Review and validate
6. Publish for public view

**Data Per Result Entry**:
```
{
  eventId: ObjectId,
  roundId: ObjectId,
  teamRegistrationId: ObjectId,
  rank: 1,
  score: 95,
  isQualified: true,
  remarks: "Outstanding performance",
  certificateType: "excellence"
}
```

**Result Status Workflow**:
```
Draft → Validated → Published → Finalized
```

### 6.3 Result Publication

**Features**:
- Publish results publicly
- Create leaderboards
- Display rankings
- Show qualified teams
- Hide results before date
- Unpublish for corrections

**Public View**:
- Ranking lists
- Score display
- Qualifying status
- Certificate links
- Achievement badges

### 6.4 Certificate Type Assignment

**Types**:
- **Participation**: All participants
- **Completion**: Event completion
- **Excellence**: High performers
- **Winner**: Top position

**Assignment Logic**:
- Based on rank and qualifying status
- Can be manually overridden
- Bulk assignment from results
- Individual assignment available

---

## Certificate System

### 7.1 Certificate Generation

**Automatic Generation**:
- Generate from published results
- One certificate per participant per event
- Multiple types supported
- Bulk generation capability

**Certificate Details**:
- Unique certificate ID (auto-generated)
- Recipient name
- Event name
- Achievement type
- Issuance date
- Certificate number
- Organization logo

**Data Model**:
```
{
  certificateId: "CERT-JGN26-001234",
  userId: ObjectId,
  eventId: ObjectId,
  type: "excellence",
  issuedDate: timestamp,
  recipientName: "John Doe",
  eventName: "Coding Championship",
  rank: 2,
  remarks: "Outstanding technical skills"
}
```

### 7.2 Certificate Lookup

**Public Lookup**:
- Search by certificate ID
- No authentication required
- Display certificate details
- Downloadable verification

**User Dashboard**:
- View all certificates
- Filter by event/type
- Download certificates
- Share on social media
- Certificate statistics

### 7.3 Certificate Display

**Features**:
- Professional HTML-based design
- QR code with certificate link
- Event-specific templates
- Customizable branding
- Print-friendly layouts

**Certificate Information**:
- Organization name
- Event name
- Recipient name
- Achievement description
- Issue date
- Unique certificate ID
- Verification QR code

---

## Attendance Tracking

### 8.1 Attendance Marking

**Methods**:
1. **QR Code Scanning**: Scan from certificate/pass
2. **Jnanagni ID Entry**: Manual entry
3. **Bulk Upload**: Import from file

**Attendance Record**:
```
{
  eventId: ObjectId,
  roundId: ObjectId,
  userId: ObjectId,
  jnanagniId: "JGN26-AB12",
  markedAt: timestamp,
  markedBy: ObjectId(coordinator_id),
  status: "present"
}
```

### 8.2 Attendance Status

**Statuses**:
- `present` - Marked present
- `absent` - Not marked (default)
- `excused` - Absent with reason
- `late` - Late arrival

**Corrections**:
- Undo marking
- Re-mark if incorrect
- Add excusal with reason
- Excel export for corrections

### 8.3 Attendance Statistics

**Round Statistics**:
- Total attendees
- Attendance percentage
- Team-wise breakdown
- Category-wise breakdown
- Time distribution (peak times)

**Event Statistics**:
- Attendance trends across rounds
- Drop-off rates
- Participation patterns
- Category performance

**Reporting**:
- Export attendance lists
- Generate reports by category
- Print attendance sheets
- Email attendance summaries

---

## Pass & Payment System

### 9.1 Pass Types

**Available Passes**:
1. **E-Games Pass**: Access to online competitions
   - Pricing: Configurable
   - Duration: Season-long
   - Benefits: Event access, leaderboard

2. **Workshop Pass**: Technical workshops
   - Pricing: Configurable
   - Duration: Annual
   - Benefits: Unlimited workshop access

3. **EDM Pass**: Event Day Management
   - Pricing: Configurable  
   - Duration: Event-specific
   - Benefits: Prime event slots

4. **Super Saver Pass**: Bundled package
   - Pricing: Discounted bundle
   - Duration: Variable
   - Benefits: All pass benefits

### 9.2 Payment Processing

**UPI Payment Integration**:
- Generate UPI QR codes
- Dynamic QPI amounts
- Reference number tracking
- Payment gateway integration ready

**Payment Flow**:
```
1. User adds pass to cart
2. Enters amount
3. System generates UPI QR
4. User pays via UPI app
5. Payment verified via webhook
6. Pass automatically assigned
```

**Payment Status Tracking**:
- Pending confirmation
- Manual verification by finance team
- Automatic updates via webhook
- Payment history accessible

### 9.3 Pass Assignment

**Automatic Assignment**:
- Upon successful payment
- Email confirmation with details
- Pass details updated in profile
- Accessible immediately

**Manual Assignment**:
- Admin can assign passes
- Bulk assignment capability
- Override payment requirements
- Manual verification scenario

**Pass Features**:
- QR code embedded
- Unique pass identifier
- Validity period
- Transferable status
- Usage tracking

### 9.4 Pass Configuration (Admin)

**Configuration Options**:
- Pass name and description
- Pricing
- Quota (limited stock)
- Discount rates
- Validity period
- Benefits list
- QR code generation

**Pass Analytics**:
- Sales statistics
- Revenue tracking
- Popular passes
- Conversion rates
- Payment delays

---

## Volunteer Management

### 10.1 Volunteer Requests

**Request Process**:
```
1. User submits volunteer request
2. Includes motivation and availability
3. Event coordinator reviews
4. Accept or reject with feedback
5. Assigned role if accepted
6. Receive event briefing
```

**Request Details**:
```
{
  eventId: ObjectId,
  userId: ObjectId,
  motivation: "Want to help organize events",
  availability: "All days",
  experience: "2 years",
  status: "pending",
  submittedAt: timestamp
}
```

### 10.2 Volunteer Assignment

**Capabilities**:
- Assign volunteers to events
- Set volunteer roles/tasks
- Track volunteer hours
- Provide feedback
- Request reviews

**Volunteer Roles**:
- Registration desk
- Attendance marker
- Problem resolution
- Setup/teardown
- Guide/information

### 10.3 Volunteer Management (Admin)

**Features**:
- View all volunteer requests
- Filter by event/status
- Bulk approve/reject
- Send notifications
- Generate volunteer certificates
- Track volunteer stats

**Volunteer Metrics**:
- Total volunteers
- Hours contributed
- Events participated
- Rating/feedback
- Repeat volunteers

---

## Analytics & Reporting

### 11.1 Dashboard Analytics

**Overview Statistics**:
- Total users (by role)
- Active events
- Total registrations
- Events completed
- Certificates issued
- Pass sales
- Payment status summary

**Key Metrics**:
```
{
  totalUsers: 5000,
  totalEvents: 25,
  totalRegistrations: 3500,
  totalTeams: 800,
  totalCertificates: 2100,
  passRevenue: 50000,
  attendanceRate: 78%
}
```

### 11.2 Event Analytics

**Per-Event Metrics**:
- Registration count
- Solo vs team breakdown
- Category distribution
- Attendance rate
- Results published status
- Certificate generation status
- Payment status summary

**Category Analytics**:
- Events per category
- Total participants
- Average team size
- Category lead performance
- Popular categories

### 11.3 Financial Analytics

**Payment Metrics**:
- Total revenue
- Payment status breakdown
- Pass sales by type
- Average transaction value
- Payment failure rate
- Pending payments

**Reports**:
- Daily revenue
- Weekly summaries
- Monthly reports
- Category-wise breakdown
- Payment method analytics

### 11.4 User Analytics

**User Metrics**:
- Registration rate
- Verification rate
- Active users
- Event participation rate
- Certificate achievement rate

**Trends**:
- Growth over time
- Seasonal patterns
- Category preferences
- Peak registration times

### 11.5 Report Generation

**Available Reports**:
- Registration reports
- Attendance reports
- Result reports
- Payment reports
- Certificate reports
- Volunteer reports

**Export Formats**:
- PDF
- Excel
- CSV
- JSON

**Scheduling**:
- One-time generation
- Scheduled reports
- Email delivery
- Archive access

---

## Additional Features

### Queries/Support System
- Users can submit queries/issues
- Support ticket system
- Category-based routing
- Admin dashboard for ticket management
- User notification on resolution

### Email Notifications
- Registration confirmation
- Event reminders
- Result publication
- Certificate issued
- Payment alerts
- Volunteer selection
- Password reset
- Account verification

### File Management
- Event poster uploads
- Ruleset documents
- Certificate templates
- Media organization
- Size limit enforcement
- Virus scanning ready

---

## Feature Matrix

| Feature | Student | Admin | Coordinator | Category Lead | Volunteer |
|---------|---------|-------|-------------|---------------|-----------|
| Register for Events | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create Teams | ✅ | ✅ | ✅ | ✅ | ✅ |
| Invite Team Members | ✅ | ✅ | ✅ | ✅ | ✅ |
| View Events | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create Events | ❌ | ✅ | ❌ | ✅ | ❌ |
| Manage Events | ❌ | ✅ | ✅* | ✅ | ❌ |
| Mark Attendance | ❌ | ✅ | ✅ | ✅ | ✅ |
| Create Results | ❌ | ✅ | ❌ | ✅ | ❌ |
| Publish Results | ❌ | ✅ | ❌ | ✅ | ❌ |
| View Certificates | ✅ | ✅ | ✅ | ✅ | ✅ |
| Generate Certificates | ❌ | ✅ | ❌ | ✅ | ❌ |
| Purchase Passes | ✅ | ✅ | ✅ | ✅ | ✅ |
| Verify Payments | ❌ | ✅ | ❌ | ❌ | ❌ |
| Manage Volunteers | ❌ | ✅ | ✅ | ✅ | ❌ |
| View Analytics | ❌ | ✅ | ✅* | ✅* | ❌ |

*Limited to own events/data

