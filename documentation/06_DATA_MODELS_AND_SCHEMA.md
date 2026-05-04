# Database Models & Schema Documentation

Complete reference for all MongoDB collections, schemas, relationships, and indexing strategy.

## 📋 Table of Contents
1. [User Model](#user-model)
2. [Event Category Model](#event-category-model)
3. [Event Model](#event-model)
4. [Registration Model](#registration-model)
5. [Result Model](#result-model)
6. [Certificate Model](#certificate-model)
7. [Attendance Model](#attendance-model)
8. [Pass Model](#pass-model)
9. [Pass Order Model](#pass-order-model)
10. [Volunteer Request Model](#volunteer-request-model)
11. [Query Model](#query-model)
12. [Data Relationships](#data-relationships)
13. [Indexing Strategy](#indexing-strategy)

---

## User Model

### Collection Name
`users`

### Schema Definition

```javascript
{
  _id: ObjectId,
  
  // Basic Information
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  contactNo: {
    type: String,
    required: true,
    trim: true
  },
  whatsappNo: {
    type: String,
    required: true,
    trim: true
  },
  
  // Academic Information
  college: {
    type: String,
    trim: true
  },
  branch: {
    type: String,
    trim: true
  },
  campus: {
    type: String,
    enum: ["FET", "University", "KGC", "null"],
    default: "null",
    trim: true
  },
  
  // Authentication
  password: {
    type: String,
    required: true
    // bcryptjs hashed (10 salt rounds)
  },
  
  // Roles
  role: {
    type: String,
    enum: ["student", "gkvian", "fetian", "faculty"],
    default: "student"
  },
  specialRoles: [{
    type: String,
    enum: ["event_coordinator", "volunteer", "category_lead", "admin", "finance_team", "None"],
    default: "None"
  }],
  
  // Unique Identifier
  jnanagniId: {
    type: String,
    unique: true,
    uppercase: true,
    trim: true
    // Format: JGN26-XXXX
  },
  
  // Verification
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  verificationExpire: Date,
  
  // Payment Status
  paymentStatus: {
    type: String,
    enum: ["none", "pending", "verified", "failed"],
    default: "none"
  },
  
  // Purchased Passes
  purchasedPasses: [{
    type: ObjectId,
    ref: "Pass"
  }],
  
  // Password Reset
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### Indexed Fields
- `email` (unique)
- `jnanagniId` (unique)
- `isVerified`
- `paymentStatus`
- `role`
- `specialRoles`

### Key Methods
- `comparePassword(password)` - Compare hashed password
- `getAccessToken()` - Generate JWT token
- `generateVerificationToken()` - Create email verification token
- `generateResetOtp()` - Generate password reset OTP

---

## Event Category Model

### Collection Name
`eventcategories`

### Schema Definition

```javascript
{
  _id: ObjectId,
  
  // Basic Information
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  
  // Category Lead
  lead: {
    type: ObjectId,
    ref: "User"
    // User with 'category_lead' special role
  },
  
  // Media
  banner: {
    type: String
    // URL to banner image
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### Indexed Fields
- `name` (unique)
- `lead`

### Relationships
- Has many: Events
- Belongs to: User (Lead)

---

## Event Model

### Collection Name
`events`

### Schema Definition

```javascript
{
  _id: ObjectId,
  
  // Basic Information
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true
    // URL-friendly identifier
  },
  description: {
    type: String,
    required: true
  },
  
  // Timestamps
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  registrationDeadline: {
    type: Date,
    required: true
  },
  
  // Location
  venue: {
    type: String,
    required: true
  },
  
  // Category Reference
  category: {
    type: ObjectId,
    ref: "EventCategory",
    required: true
  },
  
  // Media
  poster: {
    type: String
    // URL to poster image
  },
  rulesetFile: {
    type: String
    // URL to ruleset document
  },
  
  // Participation Configuration
  soloParticipation: {
    type: Boolean,
    default: true
  },
  teamParticipation: {
    type: Boolean,
    default: true
  },
  minTeamSize: {
    type: Number,
    default: 2
  },
  maxTeamSize: {
    type: Number,
    default: 4
  },
  
  // Custom Registration Form
  registrationFields: [{
    fieldLabel: String,
    fieldType: {
      type: String,
      enum: ["text", "number", "url", "email", "textarea", "select", "checkbox", "date", "phone"]
    },
    required: Boolean,
    placeholder: String,
    helpText: String,
    options: [String] // For select/checkbox types
  }],
  
  // Staff Assignments
  coordinators: [{
    type: ObjectId,
    ref: "User"
  }],
  volunteers: [{
    type: ObjectId,
    ref: "User"
  }],
  
  // Status
  status: {
    type: String,
    enum: ["draft", "upcoming", "ongoing", "completed", "cancelled"],
    default: "upcoming"
  },
  
  // Statistics (Denormalized for Performance)
  registrationCount: {
    type: Number,
    default: 0
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### Indexed Fields
- `slug` (unique)
- `category`
- `status`
- `startDate`
- `registrationDeadline`

### Relationships
- Belongs to: EventCategory
- Has many: Registrations
- Has many: Results
- References: Users (coordinators, volunteers)

---

## Registration Model

### Collection Name
`registrations`

### Schema Definition

```javascript
{
  _id: ObjectId,
  
  // Event & User References
  eventId: {
    type: ObjectId,
    ref: "Event",
    required: true
  },
  userId: {
    type: ObjectId,
    ref: "User",
    required: true
    // Team leader for team registrations
  },
  
  // Participation Type
  participationType: {
    type: String,
    enum: ["solo", "team"],
    required: true
  },
  
  // Team Information (for team registrations)
  teamName: String,
  teamMembers: [{
    userId: {
      type: ObjectId,
      ref: "User"
    },
    email: String,
    name: String,
    jnanagniId: String,
    status: {
      type: String,
      enum: ["leader", "accepted", "pending", "rejected"],
      default: "pending"
    },
    joinedAt: Date,
    respondedAt: Date
  }],
  
  // Custom Form Responses
  customData: {
    type: Object // Dynamic object matching registrationFields
  },
  
  // Status
  status: {
    type: String,
    enum: ["pending", "confirmed", "rejected", "cancelled"],
    default: "confirmed"
  },
  
  // Timestamps
  registeredAt: {
    type: Date,
    default: Date.now
  },
  confirmedAt: Date,
  cancelledAt: Date,
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### Indexed Fields
- `eventId`
- `userId`
- `status`
- `participationType`
- `teamName`

### Relationships
- Belongs to: Event
- Belongs to: User (leader)
- References: Users (team members)
- Has: Result

---

## Result Model

### Collection Name
`results`

### Schema Definition

```javascript
{
  _id: ObjectId,
  
  // Event & Round References
  eventId: {
    type: ObjectId,
    ref: "Event",
    required: true
  },
  roundId: {
    type: ObjectId,
    ref: "Round",
    required: true
  },
  
  // Registration Reference
  teamRegistrationId: {
    type: ObjectId,
    ref: "Registration",
    required: true
  },
  
  // Scoring Information
  rank: {
    type: Number,
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  
  // Qualification
  isQualified: {
    type: Boolean,
    default: false
  },
  
  // Certificate Type
  certificateType: {
    type: String,
    enum: ["participation", "completion", "excellence", "winner"],
    default: "participation"
  },
  
  // Additional Information
  remarks: String,
  
  // Status
  status: {
    type: String,
    enum: ["draft", "published", "verified"],
    default: "draft"
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  publishedAt: Date,
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### Indexed Fields
- `eventId`
- `roundId`
- `teamRegistrationId`
- `rank`
- `isQualified`

### Relationships
- Belongs to: Event
- Belongs to: Round
- References: Registration

---

## Certificate Model

### Collection Name
`certificates`

### Schema Definition

```javascript
{
  _id: ObjectId,
  
  // Unique Identifier
  certificateId: {
    type: String,
    unique: true
    // Format: CERT-JGN26-XXXXXX
  },
  
  // User & Event References
  userId: {
    type: ObjectId,
    ref: "User",
    required: true
  },
  eventId: {
    type: ObjectId,
    ref: "Event",
    required: true
  },
  resultId: {
    type: ObjectId,
    ref: "Result"
  },
  
  // Certificate Details
  type: {
    type: String,
    enum: ["participation", "completion", "excellence", "winner"],
    required: true
  },
  eventName: String,
  recipientName: String,
  
  // Achievement
  rank: Number,
  score: Number,
  remarks: String,
  
  // Certificate Document
  certificateUrl: String,
  qrCode: String,
  
  // Status
  isPublished: {
    type: Boolean,
    default: true
  },
  
  // Timestamps
  issuedDate: {
    type: Date,
    default: Date.now
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
}
```

### Indexed Fields
- `certificateId` (unique)
- `userId`
- `eventId`
- `type`

### Relationships
- Belongs to: User
- Belongs to: Event
- References: Result

---

## Attendance Model

### Collection Name
`attendances`

### Schema Definition

```javascript
{
  _id: ObjectId,
  
  // Event & Round References
  eventId: {
    type: ObjectId,
    ref: "Event",
    required: true
  },
  roundId: {
    type: ObjectId,
    ref: "Round",
    required: true
  },
  
  // User Reference
  userId: {
    type: ObjectId,
    ref: "User",
    required: true
  },
  jnanagniId: {
    type: String,
    required: true
  },
  
  // Status
  status: {
    type: String,
    enum: ["present", "absent", "excused", "late"],
    default: "absent"
  },
  
  // Marking Information
  markedAt: {
    type: Date,
    default: Date.now
  },
  markedBy: {
    type: ObjectId,
    ref: "User"
    // Coordinator or volunteer who marked
  },
  
  // Excuse Information
  excuse: String,
  excusedAt: Date,
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### Indexed Fields
- `eventId`
- `roundId`
- `userId`
- `jnanagniId`
- `status`
- Compound: `{ eventId, roundId, userId }`

### Relationships
- Belongs to: User
- Belongs to: Event
- References: User (markedBy)

---

## Pass Model

### Collection Name
`passes`

### Schema Definition

```javascript
{
  _id: ObjectId,
  
  // Basic Information
  name: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: ["egames", "workshop", "edm", "supersaver"],
    required: true
  },
  description: String,
  
  // Pricing
  price: {
    type: Number,
    required: true
  },
  discountRate: {
    type: Number,
    default: 0 // 0-1 value for percentage
  },
  
  // Quota
  quota: {
    type: Number
    // Total available passes
  },
  sold: {
    type: Number,
    default: 0
  },
  
  // Validity
  validTill: Date,
  
  // Benefits
  benefits: [String],
  
  // QR Code
  qrCodeUrl: String,
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### Indexed Fields
- `type`
- `isActive`

### Relationships
- Has many: PassOrders
- Used by: Users (purchasedPasses)

---

## Pass Order Model

### Collection Name
`passorders`

### Schema Definition

```javascript
{
  _id: ObjectId,
  
  // User Reference
  userId: {
    type: ObjectId,
    ref: "User",
    required: true
  },
  
  // Pass Reference
  passId: {
    type: ObjectId,
    ref: "Pass",
    required: true
  },
  
  // Order Details
  quantity: {
    type: Number,
    default: 1
  },
  totalAmount: {
    type: Number,
    required: true
  },
  
  // Payment Information
  paymentStatus: {
    type: String,
    enum: ["pending", "verified", "failed"],
    default: "pending"
  },
  
  // UPI Details
  upiString: String,
  qrCode: String, // Base64 encoded QR image
  referenceId: String,
  
  // Payment Gateway
  paymentGatewayResponse: Object,
  
  // Verification
  verifiedAt: Date,
  verifiedBy: {
    type: ObjectId,
    ref: "User"
  },
  remarks: String,
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### Indexed Fields
- `userId`
- `passId`
- `paymentStatus`
- `createdAt`

### Relationships
- Belongs to: User
- Belongs to: Pass

---

## Volunteer Request Model

### Collection Name
`volunteerrequests`

### Schema Definition

```javascript
{
  _id: ObjectId,
  
  // Event & User References
  eventId: {
    type: ObjectId,
    ref: "Event",
    required: true
  },
  userId: {
    type: ObjectId,
    ref: "User",
    required: true
  },
  
  // Application Information
  motivation: {
    type: String,
    required: true
  },
  availability: String,
  experience: String,
  
  // Assignment
  role: {
    type: String,
    enum: ["registration", "attendance", "problem-resolution", "setup", "teardown"]
  },
  
  // Status
  status: {
    type: String,
    enum: ["pending", "accepted", "rejected"],
    default: "pending"
  },
  
  // Response
  feedback: String,
  respondedBy: {
    type: ObjectId,
    ref: "User"
  },
  respondedAt: Date,
  
  // Timestamps
  submittedAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### Indexed Fields
- `eventId`
- `userId`
- `status`

### Relationships
- Belongs to: User
- Belongs to: Event

---

## Query Model

### Collection Name
`queries`

### Schema Definition

```javascript
{
  _id: ObjectId,
  
  // User Reference
  userId: {
    type: ObjectId,
    ref: "User",
    required: true
  },
  
  // Query Details
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ["technical", "registration", "payment", "certificate", "event", "other"],
    default: "other"
  },
  
  // Status
  status: {
    type: String,
    enum: ["open", "in-progress", "resolved", "closed"],
    default: "open"
  },
  
  // Responses
  responses: [{
    responderId: {
      type: ObjectId,
      ref: "User"
    },
    response: String,
    respondedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Priority
  priority: {
    type: String,
    enum: ["low", "medium", "high", "urgent"],
    default: "medium"
  },
  
  // Assignment
  assignedTo: {
    type: ObjectId,
    ref: "User"
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  resolvedAt: Date,
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### Indexed Fields
- `userId`
- `status`
- `category`
- `priority`
- `createdAt`

---

## Data Relationships

### Entity Relationship Diagram

```
┌─────────────────────────┐
│      User              │
├─────────────────────────┤
│ _id (PK)               │
│ email (unique)         │
│ jnanagniId (unique)    │
│ role                   │
│ specialRoles[]         │
│ paymentStatus          │
│ purchasedPasses[]      │
└──────────┬──────────────┘
           │
           ├────────────────────┐
           │                    │ 1:M
           │ M:1                │
    ┌──────v──────────┐    ┌────v─────────────┐
    │ EventCategory  │    │ PassOrder        │
    ├────────────────┤    ├──────────────────┤
    │ _id (PK)       │    │ _id (PK)         │
    │ lead (FK->User)│    │ userId (FK->User)│
    │                │ 1:M │ passId (FK->Pass)│
    └────────────────┘────┤ paymentStatus    │
                          └──────────────────┘
                          
    ┌────────────────┐
    │ Event          │
    ├────────────────┤
    │ _id (PK)       │
    │ category FK    │ M:1 to EventCategory
    │ coordinators[] │ References Users
    │ volunteers[]   │ References Users
    └────┬───────────┘
         │ 1:M
         │
    ┌────v─────────────────────┐
    │ Registration             │
    ├──────────────────────────┤
    │ _id (PK)                 │
    │ eventId (FK->Event)      │
    │ userId (FK->User)        │
    │ teamMembers[]            │
    │ participationType        │
    └────┬──────────────────────┘
         │ 1:M
         │
    ┌────v──────────────────┐
    │ Result                │
    ├───────────────────────┤
    │ _id (PK)              │
    │ eventId (FK->Event)   │
    │ registrationId (FK)   │
    │ rank                  │
    │ score                 │
    └────┬──────────────────┘
         │ 1:1
         │
    ┌────v─────────────────┐
    │ Certificate          │
    ├──────────────────────┤
    │ _id (PK)             │
    │ certificateId (unique)
    │ userId (FK->User)    │
    │ eventId (FK->Event)  │
    │ resultId (FK)        │
    └──────────────────────┘

    ┌────────────────┐
    │ Pass           │
    ├────────────────┤
    │ _id (PK)       │
    │ type           │
    │ available qty  │
    └────────────────┘

    ┌────────────────────┐
    │ Attendance         │
    ├────────────────────┤
    │ _id (PK)           │
    │ eventId (FK->Event)│
    │ userId (FK->User)  │
    │ roundId (FK)       │
    │ status             │
    └────────────────────┘

    ┌──────────────────────────┐
    │ VolunteerRequest         │
    ├──────────────────────────┤
    │ _id (PK)                 │
    │ eventId (FK->Event)      │
    │ userId (FK->User)        │
    │ status                   │
    └──────────────────────────┘

    ┌────────────────────┐
    │ Query              │
    ├────────────────────┤
    │ _id (PK)           │
    │ userId (FK->User)  │
    │ status             │
    │ category           │
    └────────────────────┘
```

### Relationship Summary

| From | To | Type | Description |
|------|-----|------|-------------|
| User | EventCategory | M:1 | As category lead |
| User | Event | M:M | As coordinator/volunteer |
| User | Registration | 1:M | As participant/leader |
| User | Attendance | 1:M | Attendance records |
| User | Certificate | 1:M | Generated certificates |
| User | PassOrder | 1:M | Pass purchases |
| User | VolunteerRequest | 1:M | Volunteer applications |
| User | Query | 1:M | Support queries |
| EventCategory | Event | 1:M | Events in category |
| Event | Registration | 1:M | Event registrations |
| Event | Result | 1:M | Event results |
| Event | Attendance | 1:M | Attendance records |
| Event | VolunteerRequest | 1:M | Volunteer requests |
| Registration | Result | 1:M | Participation results |
| Registration | TeamMembers | 1:M | Team composition |
| Result | Certificate | 1:1 | Certificate generation |
| Pass | PassOrder | 1:M | Pass purchase orders |

---

## Indexing Strategy

### Primary Indexes (High Priority)

```javascript
// User Indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ jnanagniId: 1 }, { unique: true });
db.users.createIndex({ isVerified: 1 });
db.users.createIndex({ paymentStatus: 1 });
db.users.createIndex({ role: 1 });
db.users.createIndex({ specialRoles: 1 });

// Event Indexes
db.events.createIndex({ slug: 1 }, { unique: true });
db.events.createIndex({ category: 1 });
db.events.createIndex({ status: 1 });
db.events.createIndex({ startDate: 1 });
db.events.createIndex({ registrationDeadline: 1 });

// Registration Indexes
db.registrations.createIndex({ eventId: 1, userId: 1 }, { unique: true });
db.registrations.createIndex({ eventId: 1 });
db.registrations.createIndex({ userId: 1 });
db.registrations.createIndex({ status: 1 });

// Result Indexes
db.results.createIndex({ eventId: 1, roundId: 1 });
db.results.createIndex({ teamRegistrationId: 1 });
db.results.createIndex({ rank: 1 });
db.results.createIndex({ isQualified: 1 });

// Attendance Indexes
db.attendances.createIndex({ eventId: 1, roundId: 1, userId: 1 }, { unique: true });
db.attendances.createIndex({ jnanagniId: 1 });
db.attendances.createIndex({ status: 1 });

// Certificate Indexes
db.certificates.createIndex({ certificateId: 1 }, { unique: true });
db.certificates.createIndex({ userId: 1 });
db.certificates.createIndex({ eventId: 1 });
db.certificates.createIndex({ type: 1 });

// Pass Order Indexes
db.passorders.createIndex({ userId: 1 });
db.passorders.createIndex({ passId: 1 });
db.passorders.createIndex({ paymentStatus: 1 });
db.passorders.createIndex({ createdAt: 1 });

// VolunteerRequest Indexes
db.volunteerrequests.createIndex({ eventId: 1 });
db.volunteerrequests.createIndex({ userId: 1 });
db.volunteerrequests.createIndex({ status: 1 });

// Query Indexes
db.queries.createIndex({ userId: 1 });
db.queries.createIndex({ status: 1 });
db.queries.createIndex({ category: 1 });
db.queries.createIndex({ createdAt: 1 });
```

### Query Performance

**Most Common Queries**:
1. Get user by email → `O(1)` with unique index
2. Get events by category → `O(log n)` with category index
3. Get registrations by event and user → `O(log n)` with compound index
4. Get attendance by event+round+user → `O(log n)` with compound index
5. Search certificates by user → `O(log n)` with userId index

### Index Maintenance

- **Rebuild frequency**: Monthly
- **Monitor size**: Track index sizes for optimization
- **Cardinality**: Review fields with low cardinality for combined indexes

---

## Data Statistics

### Typical Document Sizes

| Collection | Avg Size | Max Size | Growth |
|-----------|----------|----------|--------|
| User | 2 KB | 5 KB | Monthly |
| Event | 8 KB | 15 KB | Per event |
| Registration | 5 KB | 12 KB | Per registration |
| Result | 1 KB | 2 KB | Per result entry |
| Certificate | 3 KB | 5 KB | Per award |
| Attendance | 0.5 KB | 1 KB | Per attendance |

### Retention Policy

- **User Data**: Permanent (with soft delete option)
- **Event Data**: Permanent (archive after 2 years)
- **Attendance**: 1 year minimum
- **Certificates**: Permanent
- **Query/Support**: 1 year

---

## Data Validation

### User Validation
- Email format validation
- Password strength (min 8 chars, special char required)
- Jnanagni ID format (JGN26-XXXX)
- Contact number format

### Event Validation
- Start date < End date
- Registration deadline < Start date
- Team size constraints (min <= max)
- Category must exist

### Registration Validation
- Event must exist and not closed
- User not already registered
- Registration deadline validation
- Team size constraints

### Payment Validation
- Amount > 0
- User exists
- Pass exists and available

