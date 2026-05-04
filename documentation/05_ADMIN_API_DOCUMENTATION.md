# ADMIN API Documentation

Complete reference for all admin-facing APIs including event management, user management, results, and analytics.

## 📋 Table of Contents
1. [Overview](#overview)
2. [User Management APIs](#user-management-apis)
3. [Category Management APIs](#category-management-apis)
4. [Event Management APIs](#event-management-apis)
5. [Registration Management APIs](#registration-management-apis)
6. [Results Management APIs](#results-management-apis)
7. [Certificate Management APIs](#certificate-management-apis)
8. [Attendance APIs](#attendance-apis)
9. [Pass Management APIs](#pass-management-apis)
10. [Volunteer Management APIs](#volunteer-management-apis)
11. [Analytics APIs](#analytics-apis)

---

## Overview

### Base URL
```
Development: http://localhost:8001/api/v1/admin
Production: https://api.jnanagni.in/api/v1/admin
```

### Authentication
All admin endpoints require JWT token in Authorization header:
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Access Control
Admin endpoints check user roles:
- `admin` - Full system access
- `finance_team` - Payment operations
- `category_lead` - Category and event operations
- `event_coordinator` - Event execution and coordination
- `volunteer` - Limited volunteer operations

### Response Format
```json
{
  "success": true,
  "data": { ... },
  "message": "Success message"
}
```

---

## User Management APIs

### 1. Get All Users

**Endpoint**: `GET /users/all/users`

**Access**: Protected - Admin only

**Purpose**: Retrieve all system users with filtering

**Headers**:
```
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| role | string | Filter by primary role: student/gkvian/fetian/faculty |
| specialRole | string | Filter by special role: admin/finance_team/category_lead/event_coordinator |
| isVerified | boolean | Filter by verification status |
| paymentStatus | string | Filter by payment: none/pending/verified/failed |
| search | string | Search by name, email, or jnanagniId |
| page | number | Pagination page (default: 1) |
| limit | number | Results per page (default: 20) |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "user_mongo_id",
      "name": "John Doe",
      "email": "john@example.com",
      "jnanagniId": "JGN26-A1B2",
      "role": "student",
      "specialRoles": ["event_coordinator"],
      "isVerified": true,
      "paymentStatus": "verified",
      "college": "DTU",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5000,
    "pages": 250
  },
  "message": "Users fetched successfully"
}
```

**Error Codes**:
- 401: Unauthorized
- 403: Insufficient permissions

**Use Case**: User management dashboard

---

### 2. Get Unverified Users

**Endpoint**: `GET /users/unverified`

**Access**: Protected - Admin only

**Purpose**: Retrieve users pending email verification

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "user_mongo_id",
      "name": "New User",
      "email": "newuser@example.com",
      "jnanagniId": "JGN26-C3D4",
      "registeredAt": "2024-01-15T08:00:00Z"
    }
  ],
  "message": "Unverified users fetched"
}
```

**Use Case**: Email verification follow-ups

---

### 3. Get Users by Role

**Endpoint**: `GET /users/by-role/:role`

**Access**: Protected - Admin only

**Purpose**: Get all users with specific primary role

**URL Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| role | string | student/gkvian/fetian/faculty |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    { user objects... }
  ],
  "count": 2500,
  "message": "Users retrieved"
}
```

**Use Case**: Role-based reporting

---

### 4. Get Users by Special Role

**Endpoint**: `GET /users/by-special-role/:specialRole`

**Access**: Protected - Admin only

**Purpose**: Get all users with specific special role

**URL Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| specialRole | string | admin/finance_team/category_lead/event_coordinator/volunteer |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    { user objects... }
  ],
  "count": 50,
  "message": "Users retrieved"
}
```

**Use Case**: Staff directory, volunteer lists

---

### 5. Change User Role

**Endpoint**: `PUT /users/:id/role`

**Access**: Protected - Admin only

**Purpose**: Update user's primary or special roles

**Request Payload**:
```json
{
  "role": "gkvian",
  "specialRoles": ["event_coordinator", "volunteer"]
}
```

**Parameters**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| role | string | ❌ | New primary role |
| specialRoles | array | ❌ | Array of special roles |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "user_mongo_id",
    "name": "John Doe",
    "role": "gkvian",
    "specialRoles": ["event_coordinator", "volunteer"],
    "updatedAt": "2024-01-15T12:00:00Z"
  },
  "message": "User role updated successfully"
}
```

**Use Case**: Staff role assignment

---

### 6. Verify User Email (Admin)

**Endpoint**: `POST /users/verify-email`

**Access**: Protected - Admin only

**Purpose**: Manually verify unverified users

**Request Payload**:
```json
{
  "userId": "user_mongo_id"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "userId": "user_mongo_id",
    "isVerified": true,
    "verifiedAt": "2024-01-15T12:00:00Z"
  },
  "message": "User email verified"
}
```

**Use Case**: Admin email verification override

---

### 7. Delete User

**Endpoint**: `DELETE /users/:id`

**Access**: Protected - Admin only

**Purpose**: Delete user account and associated data

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "deletedUserId": "user_mongo_id",
    "deletedAt": "2024-01-15T12:00:00Z"
  },
  "message": "User deleted successfully"
}
```

**⚠️ Warning**: This is permanent and deletes all user data

**Use Case**: Account cleanup, spam removal

---

### 8. Get Unverified Payments

**Endpoint**: `GET /users/payments/pending`

**Access**: Protected - Admin, Finance Team

**Purpose**: Get users with pending payment verification

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "user_mongo_id",
      "name": "John Doe",
      "jnanagniId": "JGN26-A1B2",
      "email": "john@example.com",
      "paymentStatus": "pending",
      "purchasedPasses": [
        { "passType": "workshop", "amount": 500 }
      ],
      "submittedAt": "2024-01-15T10:30:00Z"
    }
  ],
  "count": 25,
  "message": "Pending payments fetched"
}
```

**Use Case**: Payment verification queue

---

### 9. Verify User Payment

**Endpoint**: `PUT /users/payments/verify/:userId`

**Access**: Protected - Admin, Finance Team

**Purpose**: Mark user's payment as verified

**Request Payload**:
```json
{
  "status": "verified|failed",
  "remark": "Payment verified via UPI"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "user_mongo_id",
    "paymentStatus": "verified",
    "passes": ["workshop_pass", "egames_pass"],
    "verifiedAt": "2024-01-15T12:00:00Z"
  },
  "message": "Payment verified successfully"
}
```

**Use Case**: Manual payment confirmation

---

## Category Management APIs

### 1. Create Event Category

**Endpoint**: `POST /categories`

**Access**: Protected - Admin, Category Lead

**Purpose**: Create new event category

**Headers**:
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: multipart/form-data
```

**Request Payload** (Form Data):
```
name: "Technical Events"
description: "All technical competitions and workshops"
banner: <file>
lead: "category_lead_user_id" (optional, for admin assignment)
```

**Parameters**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | ✅ | Category name |
| description | string | ✅ | Category description |
| banner | file | ✅ | Banner image (JPG/PNG) |
| lead | string | ❌ | User ID of category lead |

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "_id": "category_mongo_id",
    "name": "Technical Events",
    "description": "All technical competitions",
    "banner": "https://example.com/banner.jpg",
    "lead": "category_lead_user_id",
    "createdAt": "2024-01-15T12:00:00Z"
  },
  "message": "Category created successfully"
}
```

**Error Codes**:
- 400: Invalid input, missing fields
- 401: Unauthorized
- 403: Category lead can only create own

**Use Case**: Category setup

---

### 2. Update Category

**Endpoint**: `PUT /categories/:id`

**Access**: Protected - Admin, Category Lead (own only)

**Purpose**: Update category details

**Request Payload**:
```json
{
  "name": "Updated Category Name",
  "description": "Updated description",
  "banner": "file or url"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "category_mongo_id",
    "name": "Updated Category Name",
    "updatedAt": "2024-01-15T12:30:00Z"
  },
  "message": "Category updated successfully"
}
```

**Use Case**: Category information updates

---

### 3. Delete Category

**Endpoint**: `DELETE /categories/:id`

**Access**: Protected - Admin only

**Purpose**: Delete category

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "deletedCategoryId": "category_mongo_id"
  },
  "message": "Category deleted successfully"
}
```

**⚠️ Warning**: Can only delete if no events exist

**Use Case**: Remove outdated categories

---

## Event Management APIs

### 1. Create Event

**Endpoint**: `POST /events`

**Access**: Protected - Admin, Category Lead

**Purpose**: Create new event

**Headers**:
```
Content-Type: multipart/form-data
```

**Request Payload** (Form Data):
```
name: "Code Championship 2024"
slug: "code-championship-2024"
description: "Annual coding competition"
category: "category_mongo_id"
startDate: "2024-02-15T09:00:00Z"
endDate: "2024-02-15T17:00:00Z"
venue: "Tech Lab Building A"
poster: <file>
rulesetFile: <file>
registrationDeadline: "2024-02-14T23:59:59Z"
soloParticipation: true
teamParticipation: true
minTeamSize: 2
maxTeamSize: 4
registrationFields: JSON.stringify([
  {
    fieldLabel: "GitHub Profile",
    fieldType: "url",
    required: true
  }
])
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "_id": "event_mongo_id",
    "name": "Code Championship 2024",
    "slug": "code-championship-2024",
    "category": "category_mongo_id",
    "startDate": "2024-02-15T09:00:00Z",
    "endDate": "2024-02-15T17:00:00Z",
    "status": "upcoming",
    "createdAt": "2024-01-15T12:00:00Z"
  },
  "message": "Event created successfully"
}
```

**Error Codes**:
- 400: Invalid category, invalid date range
- 403: Category lead can only create own category events

**Use Case**: Event creation

---

### 2. Update Event

**Endpoint**: `PUT /events/:id`

**Access**: Protected - Admin, Category Lead (own only)

**Purpose**: Update event details

**Request Payload**:
```json
{
  "name": "Updated Event Name",
  "description": "Updated description",
  "startDate": "2024-02-15T09:00:00Z",
  "endDate": "2024-02-15T17:00:00Z",
  "status": "upcoming|ongoing|completed|cancelled"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "event_mongo_id",
    "name": "Updated Event Name",
    "status": "ongoing",
    "updatedAt": "2024-01-15T12:30:00Z"
  },
  "message": "Event updated successfully"
}
```

**Use Case**: Event information updates

---

### 3. Add Coordinator to Event

**Endpoint**: `POST /events/:id/coordinators`

**Access**: Protected - Admin, Category Lead

**Purpose**: Assign coordinator to event

**Request Payload**:
```json
{
  "coordinatorId": "coordinator_user_id"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "eventId": "event_mongo_id",
    "coordinatorId": "coordinator_user_id",
    "coordinatorName": "Bob Smith",
    "addedAt": "2024-01-15T12:00:00Z"
  },
  "message": "Coordinator added successfully"
}
```

**Use Case**: Event staff assignment

---

### 4. Add Volunteer to Event

**Endpoint**: `POST /events/:id/volunteers`

**Access**: Protected - Admin, Event Coordinator

**Purpose**: Assign volunteer to event

**Request Payload**:
```json
{
  "volunteerId": "volunteer_user_id",
  "role": "registration|attendance|problem-resolution"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "eventId": "event_mongo_id",
    "volunteerId": "volunteer_user_id",
    "role": "attendance",
    "assignedAt": "2024-01-15T12:00:00Z"
  },
  "message": "Volunteer assigned successfully"
}
```

**Use Case**: Volunteer assignment

---

### 5. Delete Event

**Endpoint**: `DELETE /events/:id`

**Access**: Protected - Admin only

**Purpose**: Delete event and all associated data

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "deletedEventId": "event_mongo_id"
  },
  "message": "Event deleted successfully"
}
```

**⚠️ Warning**: Cascading delete - removes registrations, results, attendance

**Use Case**: Remove cancelled/invalid events

---

## Registration Management APIs

### 1. Get Registrations by Event

**Endpoint**: `GET /registrations/event/:eventId`

**Access**: Protected - Admin, Category Lead, Event Coordinator

**Purpose**: Get all registrations for an event

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| status | string | confirmed/pending/rejected/cancelled |
| type | string | solo/team |
| page | number | Pagination page |
| limit | number | Results per page |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "registration_mongo_id",
      "userId": "user_mongo_id",
      "userName": "John Doe",
      "jnanagniId": "JGN26-A1B2",
      "participationType": "team",
      "teamName": "Tech Titans",
      "teamSize": 3,
      "status": "confirmed",
      "registeredAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  },
  "message": "Registrations fetched"
}
```

**Use Case**: Event registration management

---

### 2. Update Registration Status

**Endpoint**: `PUT /registrations/:id/status`

**Access**: Protected - Admin, Event Coordinator

**Purpose**: Change registration status

**Request Payload**:
```json
{
  "status": "confirmed|rejected|cancelled",
  "remarks": "Optional remarks"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "registration_mongo_id",
    "status": "confirmed",
    "updatedAt": "2024-01-15T12:00:00Z"
  },
  "message": "Registration status updated"
}
```

**Use Case**: Registration verification and approval

---

### 3. Delete Registration

**Endpoint**: `DELETE /registrations/:id`

**Access**: Protected - Admin, Event Coordinator

**Purpose**: Remove registration (user cancellation or admin override)

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "deletedRegistrationId": "registration_mongo_id"
  },
  "message": "Registration deleted"
}
```

**Use Case**: Registration cancellation

---

### 4. Get All Registrations (System-wide)

**Endpoint**: `GET /registrations/all`

**Access**: Protected - Admin only

**Purpose**: System-wide registration view

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| status | string | Filter by status |
| eventId | string | Filter by event |
| userId | string | Filter by user |
| page | number | Pagination |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    { registration objects... }
  ],
  "pagination": { ...pagination info... },
  "count": 3500,
  "message": "Registrations fetched"
}
```

**Use Case**: System-wide analytics

---

## Results Management APIs

### 1. Create Round

**Endpoint**: `POST /results/:eventId/rounds`

**Access**: Protected - Admin, Category Lead, Event Coordinator

**Purpose**: Create or define a new round for event

**Request Payload**:
```json
{
  "roundName": "Prelims",
  "roundDescription": "Initial screening round",
  "sequenceNumber": 1,
  "qualificationCriteria": "Top 10 teams advance"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "_id": "round_mongo_id",
    "eventId": "event_mongo_id",
    "roundName": "Prelims",
    "sequenceNumber": 1,
    "status": "created",
    "createdAt": "2024-01-15T12:00:00Z"
  },
  "message": "Round created successfully"
}
```

**Use Case**: Event round structuring

---

### 2. Activate Round

**Endpoint**: `PUT /results/:eventId/rounds/:roundId/activate`

**Access**: Protected - Admin, Category Lead, Event Coordinator

**Purpose**: Activate a round for result entry

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "round_mongo_id",
    "status": "active",
    "activatedAt": "2024-01-15T14:00:00Z"
  },
  "message": "Round activated"
}
```

**Use Case**: Prepare round for scoring

---

### 3. Create Results

**Endpoint**: `POST /results/:eventId/round/:roundId`

**Access**: Protected - Admin, Category Lead, Event Coordinator

**Purpose**: Upload results for a round

**Request Payload**:
```json
{
  "results": [
    {
      "registrationId": "registration_mongo_id",
      "rank": 1,
      "score": 95,
      "isQualified": true,
      "certificateType": "excellence",
      "remarks": "Outstanding performance"
    },
    {
      "registrationId": "registration_mongo_id",
      "rank": 2,
      "score": 90,
      "isQualified": true,
      "certificateType": "excellence"
    }
  ]
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "eventId": "event_mongo_id",
    "roundId": "round_mongo_id",
    "resultsCount": 2,
    "status": "draft",
    "createdAt": "2024-01-15T12:00:00Z"
  },
  "message": "Results created successfully"
}
```

**Use Case**: Result entry for scoring

---

### 4. Publish Results

**Endpoint**: `PUT /results/:eventId/round/:roundId/publish`

**Access**: Protected - Admin, Category Lead, Event Coordinator

**Purpose**: Make results public

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "roundId": "round_mongo_id",
    "status": "published",
    "publishedAt": "2024-01-15T14:00:00Z",
    "publicUrl": "https://example.com/results/code-championship-2024/prelims"
  },
  "message": "Results published successfully"
}
```

**Use Case**: Public result announcement

---

### 5. Unpublish Results

**Endpoint**: `PUT /results/:eventId/round/:roundId/unpublish`

**Access**: Protected - Admin, Category Lead, Event Coordinator

**Purpose**: Hide results (corrections)

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "roundId": "round_mongo_id",
    "status": "draft",
    "unpublishedAt": "2024-01-15T14:30:00Z"
  },
  "message": "Results unpublished"
}
```

**Use Case**: Correct and re-publish results

---

### 6. Get Results Admin View

**Endpoint**: `GET /results/:eventId/round/:roundId/admin`

**Access**: Protected - Admin, Category Lead, Event Coordinator

**Purpose**: Get detailed results for editing

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| status | string | Filter by qualification status |
| page | number | Pagination |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "result_mongo_id",
      "registrationId": "registration_mongo_id",
      "participantName": "John Doe",
      "teamName": "Tech Titans",
      "rank": 1,
      "score": 95,
      "isQualified": true,
      "certificateType": "excellence"
    }
  ],
  "pagination": { ...pagination... },
  "message": "Results fetched"
}
```

**Use Case**: Result verification and editing

---

### 7. Delete Round

**Endpoint**: `DELETE /results/:eventId/rounds/:roundId`

**Access**: Protected - Admin, Category Lead, Event Coordinator

**Purpose**: Delete round and associated results

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "deletedRoundId": "round_mongo_id"
  },
  "message": "Round deleted"
}
```

**Use Case**: Remove incorrect rounds

---

## Attendance APIs

### 1. Mark Attendance

**Endpoint**: `POST /attendance/mark`

**Access**: Protected - Admin, Coordinator, Volunteer, Category Lead

**Purpose**: Mark participant as present

**Request Payload**:
```json
{
  "eventId": "event_mongo_id",
  "roundId": "round_mongo_id",
  "jnanagniId": "JGN26-A1B2",
  "force": false
}
```

**Parameters**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| eventId | string | ✅ | Event MongoDB ID |
| roundId | string | ✅ | Round MongoDB ID |
| jnanagniId | string | ✅ | User's Jnanagni ID |
| force | boolean | ❌ | Override if already marked |

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "_id": "attendance_mongo_id",
    "userId": "user_mongo_id",
    "jnanagniId": "JGN26-A1B2",
    "status": "present",
    "markedAt": "2024-01-15T09:30:00Z",
    "markedBy": "coordinator_user_id"
  },
  "message": "Attendance marked successfully"
}
```

**Error Codes**:
- 400: Invalid Jnanagni ID, already marked
- 404: Event/round/user not found

**Use Case**: QR code scanning at event

---

### 2. Mark Absent (Undo)

**Endpoint**: `POST /attendance/unmark`

**Access**: Protected - Admin, Event Coordinator

**Purpose**: Remove attendance mark (undo)

**Request Payload**:
```json
{
  "eventId": "event_mongo_id",
  "roundId": "round_mongo_id",
  "jnanagniId": "JGN26-A1B2"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "attendanceId": "attendance_mongo_id",
    "status": "unmarked",
    "unmarkedAt": "2024-01-15T10:00:00Z"
  },
  "message": "Attendance unmarked"
}
```

**Use Case**: Correct mistaken attendance marks

---

### 3. Get Attendance Statistics

**Endpoint**: `GET /attendance/stats/:eventId/:roundId`

**Access**: Protected - Admin, Coordinator, Category Lead

**Purpose**: Get attendance summary for round

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "eventId": "event_mongo_id",
    "roundId": "round_mongo_id",
    "totalRegistrations": 150,
    "presentCount": 142,
    "absentCount": 8,
    "attendancePercentage": 94.67,
    "byTeam": [
      {
        "teamName": "Tech Titans",
        "teamSize": 3,
        "present": 3,
        "percentage": 100
      }
    ]
  },
  "message": "Statistics retrieved"
}
```

**Use Case**: Attendance reporting

---

### 4. Get Attendance List

**Endpoint**: `GET /attendance/:eventId/:roundId/list`

**Access**: Protected - Admin, Coordinator, Category Lead, Faculty

**Purpose**: Get detailed attendance list with export

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| status | string | present/absent |
| export | string | json/csv/excel |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "jnanagniId": "JGN26-A1B2",
      "name": "John Doe",
      "email": "john@example.com",
      "teamName": "Tech Titans",
      "status": "present",
      "markedAt": "2024-01-15T09:30:00Z"
    }
  ],
  "count": 142,
  "message": "Attendance list retrieved"
}
```

**Use Case**: Attendance reports and exports

---

## Pass Management APIs

### 1. Create/Update Pass

**Endpoint**: `POST /passes/config`

**Access**: Protected - Admin, Finance Team

**Purpose**: Configure or create pass offering

**Request Payload**:
```json
{
  "name": "Workshop Pass",
  "type": "workshop|egames|edm|supersaver",
  "price": 500,
  "description": "Access to all workshops",
  "benefits": [
    "Unlimited workshop access",
    "Certificate of participation",
    "Priority seating"
  ],
  "quota": 100,
  "validTill": "2024-12-31",
  "discountRate": 0.1
}
```

**Response (201/200)**:
```json
{
  "success": true,
  "data": {
    "_id": "pass_mongo_id",
    "name": "Workshop Pass",
    "type": "workshop",
    "price": 500,
    "quota": 100,
    "createdAt": "2024-01-15T12:00:00Z"
  },
  "message": "Pass configured successfully"
}
```

**Use Case**: Pass pricing and configuration

---

### 2. Assign Pass to User

**Endpoint**: `POST /passes/assign`

**Access**: Protected - Admin, Finance Team

**Purpose**: Manually assign pass to user (manual verification)

**Request Payload**:
```json
{
  "userId": "user_mongo_id",
  "passId": "pass_mongo_id",
  "quantity": 1,
  "orderId": "order_mongo_id"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "userId": "user_mongo_id",
    "passId": "pass_mongo_id",
    "assignedAt": "2024-01-15T12:00:00Z"
  },
  "message": "Pass assigned successfully"
}
```

**Use Case**: Manual pass assignment on payment verification

---

### 3. Remove Pass from User

**Endpoint**: `POST /passes/remove`

**Access**: Protected - Admin only

**Purpose**: Revoke pass from user

**Request Payload**:
```json
{
  "userId": "user_mongo_id",
  "passId": "pass_mongo_id"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "userId": "user_mongo_id",
    "removedAt": "2024-01-15T12:00:00Z"
  },
  "message": "Pass removed"
}
```

**Use Case**: Pass revocation

---

### 4. Delete Pass Offering

**Endpoint**: `DELETE /passes/delete`

**Access**: Protected - Admin, Finance Team

**Purpose**: Remove pass type from system

**Request Payload**:
```json
{
  "passId": "pass_mongo_id"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "deletedPassId": "pass_mongo_id"
  },
  "message": "Pass deleted"
}
```

**⚠️ Warning**: Affects all users with this pass

**Use Case**: Discontinue pass type

---

## Volunteer Management APIs

### 1. Get Volunteer Requests by Event

**Endpoint**: `GET /volunteer-requests/event/:eventId`

**Access**: Protected - Admin, Category Lead, Event Coordinator

**Purpose**: View all volunteer requests for event

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "volunteer_request_mongo_id",
      "userId": "user_mongo_id",
      "userName": "Jane Smith",
      "email": "jane@example.com",
      "motivation": "Want to help organize events",
      "availability": "Weekend available",
      "status": "pending",
      "submittedAt": "2024-01-15T10:30:00Z"
    }
  ],
  "count": 25,
  "message": "Requests fetched"
}
```

**Use Case**: Volunteer screening

---

### 2. Update Volunteer Request Status

**Endpoint**: `PUT /volunteer-requests/:id/status`

**Access**: Protected - Admin, Category Lead, Event Coordinator

**Purpose**: Accept or reject volunteer request

**Request Payload**:
```json
{
  "status": "accepted|rejected|pending",
  "feedback": "Great motivation, accepted!",
  "role": "attendance|registration|problem-resolution"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "volunteer_request_mongo_id",
    "status": "accepted",
    "role": "attendance",
    "respondedAt": "2024-01-15T12:00:00Z"
  },
  "message": "Request status updated"
}
```

**Use Case**: Volunteer selection

---

## Analytics APIs

### 1. Get Dashboard Statistics

**Endpoint**: `GET /stats/overview`

**Access**: Protected - Admin, Finance Team

**Purpose**: System-wide overview statistics

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "users": {
      "total": 5000,
      "verified": 4500,
      "unverified": 500,
      "byRole": {
        "student": 3500,
        "gkvian": 800,
        "fetian": 500,
        "faculty": 200
      }
    },
    "events": {
      "total": 25,
      "upcoming": 8,
      "ongoing": 2,
      "completed": 15
    },
    "registrations": {
      "total": 3500,
      "solo": 1500,
      "team": 2000
    },
    "payments": {
      "pending": 150,
      "verified": 3200,
      "failed": 50,
      "totalRevenue": 500000
    },
    "certificates": {
      "issued": 2100,
      "byType": {
        "participation": 1200,
        "excellence": 600,
        "winner": 200,
        "completion": 100
      }
    }
  },
  "message": "Statistics retrieved"
}
```

**Use Case**: Admin dashboard overview

---

### 2. Get Detailed Analytics

**Endpoint**: `GET /stats/analytics`

**Access**: Protected - Admin only

**Purpose**: Detailed system analytics with trends

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| from | date | Start date |
| to | date | End date |
| category | string | Category filter |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "registrationTrends": [
      {
        "date": "2024-01-15",
        "registrations": 50,
        "teams": 20
      }
    ],
    "paymentTrends": [
      {
        "date": "2024-01-15",
        "amount": 15000,
        "verified": 30
      }
    ],
    "categoryStats": [
      {
        "categoryName": "Technical",
        "events": 10,
        "registrations": 2000,
        "revenue": 300000
      }
    ],
    "topPerformingEvents": [
      {
        "eventName": "Code Championship",
        "registrations": 500,
        "attendanceRate": 95
      }
    ]
  },
  "message": "Analytics retrieved"
}
```

**Use Case**: Detailed reporting and trend analysis

---

## Error Handling

### Admin-Specific Error Codes

| Code | Message | Meaning |
|------|---------|---------|
| 401 | Unauthorized | Invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 400 | Bad Request | Invalid input |
| 409 | Conflict | Resource already exists |
| 422 | Unprocessable | Validation failed |
| 500 | Server Error | Internal error |

### Permission Denial Response

```json
{
  "success": false,
  "message": "You are not authorized to perform this action",
  "errorCode": "INSUFFICIENT_PERMISSIONS"
}
```

