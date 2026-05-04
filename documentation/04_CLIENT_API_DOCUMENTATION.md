# CLIENT API Documentation

Complete reference for all client-facing APIs with authentication, authorization, payloads, and responses.

## 📋 Table of Contents
1. [Overview](#overview)
2. [Authentication APIs](#authentication-apis)
3. [User APIs](#user-apis)
4. [Event APIs](#event-apis)
5. [Registration APIs](#registration-apis)
6. [Certificate APIs](#certificate-apis)
7. [Pass & Payment APIs](#pass--payment-apis)
8. [Volunteer APIs](#volunteer-apis)
9. [Error Handling](#error-handling)

---

## Overview

### Base URL
```
Development: http://localhost:8001/api/v1
Production: https://api.jnanagni.in/api/v1
```

### Headers (Authenticated Requests)
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
Accept: application/json
```

### Response Format
```json
{
  "success": true,
  "data": { ... },
  "message": "Success message"
}
```

---

## Authentication APIs

### 1. User Registration

**Endpoint**: `POST /auth/register`

**Access**: Public (No authentication required)

**Purpose**: Create new user account

**Headers**:
```
Content-Type: application/json
```

**Request Payload**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePassword123!",
  "contactNo": "+91-9876543210",
  "whatsappNo": "+91-9876543210",
  "college": "Delhi Technological University",
  "branch": "Computer Science",
  "campus": "FET",
  "role": "student",
  "adminSecret": ""
}
```

**Parameters**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | ✅ | Full name |
| email | string | ✅ | Unique email address |
| password | string | ✅ | Min 8 chars, alphanumeric + special char |
| contactNo | string | ✅ | Phone number |
| whatsappNo | string | ✅ | WhatsApp number |
| college | string | ✅ | Institution name |
| branch | string | ✅ | Academic branch |
| campus | string | ✅ | FET/University/KGC/null |
| role | string | ✅ | student/gkvian/fetian/faculty |
| adminSecret | string | ❌ | Secret for admin account creation |

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "jnanagniId": "JGN26-A1B2"
  },
  "message": "Registration successful. Please check your email to verify account."
}
```

**Response (400 Bad Request)**:
```json
{
  "success": false,
  "message": "User already exists with this email"
}
```

**Error Codes**:
- 400: User already exists, invalid input
- 500: Email service failure

**Use Case**: User account creation and initial onboarding

---

### 2. Email Verification

**Endpoint**: `POST /auth/verify-email`

**Access**: Public

**Purpose**: Verify email and activate account

**Request Payload**:
```json
{
  "jnanagniId": "JGN26-A1B2",
  "token": "verification_token_from_email"
}
```

**Parameters**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| jnanagniId | string | ✅ | User's Jnanagni ID |
| token | string | ✅ | Token sent to email (10 min validity) |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_mongo_id",
      "name": "John Doe",
      "email": "john@example.com",
      "jnanagniId": "JGN26-A1B2",
      "role": "student",
      "isVerified": true
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Email verified successfully!"
}
```

**Response (400 Bad Request)**:
```json
{
  "success": false,
  "message": "Invalid or expired verification link. Please resend verification."
}
```

**Error Codes**:
- 400: Invalid/expired token
- 404: User not found

**Use Case**: Email validation and account unlock

---

### 3. Resend Verification Email

**Endpoint**: `POST /auth/resend-verification`

**Access**: Public

**Purpose**: Resend verification email if token expired

**Request Payload**:
```json
{
  "email": "john@example.com"
}
```

**OR**

```json
{
  "jnanagniId": "JGN26-A1B2"
}
```

**Parameters**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | ❌ | User email address |
| jnanagniId | string | ❌ | User's Jnanagni ID |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {},
  "message": "Verification link resent successfully"
}
```

**Error Codes**:
- 400: User already verified
- 404: User not found

**Use Case**: User didn't receive verification or token expired

---

### 4. User Login

**Endpoint**: `POST /auth/login`

**Access**: Public

**Purpose**: Authenticate user and get JWT token

**Request Payload**:
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

**Parameters**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | ✅ | User's email |
| password | string | ✅ | User's password |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_mongo_id",
      "name": "John Doe",
      "email": "john@example.com",
      "jnanagniId": "JGN26-A1B2",
      "role": "student",
      "specialRoles": ["None"],
      "isVerified": true,
      "paymentStatus": "verified"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Logged in successfully!"
}
```

**Response (401 Unauthorized)**:
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**Response (403 Forbidden)**:
```json
{
  "success": false,
  "message": "Please verify your email first"
}
```

**Error Codes**:
- 401: Invalid credentials
- 403: Email not verified

**Use Case**: User authentication and session establishment

---

### 5. Forgot Password

**Endpoint**: `POST /auth/forgot-password`

**Access**: Public

**Purpose**: Request password reset OTP

**Request Payload**:
```json
{
  "email": "john@example.com"
}
```

**Parameters**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | ✅ | User's email |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {},
  "message": "OTP sent to your email. Valid for 10 minutes."
}
```

**Response (404 Not Found)**:
```json
{
  "success": false,
  "message": "User not found"
}
```

**Error Codes**:
- 404: User doesn't exist
- 500: Email service failure

**Use Case**: Password recovery initiation

---

### 6. Reset Password

**Endpoint**: `POST /auth/reset-password`

**Access**: Public

**Purpose**: Reset password using OTP

**Request Payload**:
```json
{
  "email": "john@example.com",
  "otp": "123456",
  "newPassword": "NewSecurePassword123!"
}
```

**Parameters**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | ✅ | User's email |
| otp | string | ✅ | OTP from email (6 digits) |
| newPassword | string | ✅ | New password (min 8 chars) |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {},
  "message": "Password reset successfully!"
}
```

**Response (400 Bad Request)**:
```json
{
  "success": false,
  "message": "Invalid or expired OTP"
}
```

**Error Codes**:
- 400: Invalid/expired OTP
- 404: User not found

**Use Case**: Password recovery completion

---

### 7. Get Current User

**Endpoint**: `GET /auth/me`

**Access**: Protected (Requires JWT token)

**Purpose**: Retrieve authenticated user details

**Headers**:
```
Authorization: Bearer <JWT_TOKEN>
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "user_mongo_id",
    "name": "John Doe",
    "email": "john@example.com",
    "jnanagniId": "JGN26-A1B2",
    "role": "student",
    "specialRoles": ["None"],
    "isVerified": true,
    "paymentStatus": "verified",
    "college": "Delhi Technological University",
    "branch": "Computer Science",
    "contactNo": "+91-9876543210",
    "whatsappNo": "+91-9876543210",
    "purchasedPasses": ["pass_id_1", "pass_id_2"],
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "message": "User details retrieved successfully"
}
```

**Response (401 Unauthorized)**:
```json
{
  "success": false,
  "message": "Unauthorized - Invalid or expired token"
}
```

**Error Codes**:
- 401: No token or invalid token

**Use Case**: User profile retrieval for display

---

## User APIs

### 1. Get User by Jnanagni ID (Scanner)

**Endpoint**: `GET /users/scan/:jnanagniId`

**Access**: Protected - Admin, Coordinator, Volunteer, Category Lead

**Purpose**: Lookup user during scanning (attendance/payment checking)

**Headers**:
```
Authorization: Bearer <JWT_TOKEN>
```

**URL Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| jnanagniId | string | User's Jnanagni ID (e.g., JGN26-A1B2) |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "user_mongo_id",
    "name": "John Doe",
    "email": "john@example.com",
    "jnanagniId": "JGN26-A1B2",
    "paymentStatus": "verified",
    "purchasedPasses": ["workshop_pass"],
    "role": "student"
  },
  "message": "User found"
}
```

**Response (404 Not Found)**:
```json
{
  "success": false,
  "message": "User not found"
}
```

**Error Codes**:
- 401: Unauthorized role
- 404: User not found

**Use Case**: QR code scanner verification, payment status check at entrance

---

### 2. Check Payment Status

**Endpoint**: `GET /users/payment-status/:jnanagniId`

**Access**: Protected - Admin, Finance Team, Coordinator, Volunteer

**Purpose**: Verify payment status at entrance/events

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "jnanagniId": "JGN26-A1B2",
    "paymentStatus": "verified",
    "purchasedPasses": [
      {
        "passId": "pass_mongo_id",
        "passType": "workshop",
        "purchaseDate": "2024-01-10T10:30:00Z",
        "validTill": "2024-12-31T23:59:59Z"
      }
    ]
  },
  "message": "Payment status retrieved"
}
```

**Use Case**: Entrance verification, pass validation

---

## Event APIs

### 1. Get All Event Categories

**Endpoint**: `GET /events/categories`

**Access**: Public (No authentication required)

**Purpose**: Browse available event categories

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "category_mongo_id",
      "name": "Technical Events",
      "description": "All technical competitions and workshops",
      "banner": "https://example.com/banner.jpg",
      "eventCount": 5,
      "lead": {
        "_id": "lead_user_id",
        "name": "Alice Johnson"
      }
    }
  ],
  "message": "Categories fetched successfully"
}
```

**Use Case**: Homepage category browsing

---

### 2. Get All Events

**Endpoint**: `GET /events`

**Access**: Public

**Purpose**: Browse all available events

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| category | string | Filter by category ID (optional) |
| status | string | Filter by status: upcoming/ongoing/completed (optional) |
| page | number | Pagination page (default: 1) |
| limit | number | Results per page (default: 10) |
| search | string | Search event name/description |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "event_mongo_id",
      "name": "Code Championship 2024",
      "slug": "code-championship-2024",
      "description": "Annual coding competition",
      "startDate": "2024-02-15T09:00:00Z",
      "endDate": "2024-02-15T17:00:00Z",
      "venue": "Tech Lab, Building A",
      "category": {
        "_id": "category_id",
        "name": "Technical Events"
      },
      "poster": "https://example.com/poster.jpg",
      "soloParticipation": true,
      "teamParticipation": true,
      "minTeamSize": 2,
      "maxTeamSize": 4,
      "registrationCount": 150,
      "registrationDeadline": "2024-02-14T23:59:59Z",
      "status": "upcoming"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  },
  "message": "Events fetched successfully"
}
```

**Use Case**: Event discovery and browsing

---

### 3. Get Event by Slug

**Endpoint**: `GET /events/slug/:slug`

**Access**: Public

**Purpose**: Get detailed event information

**URL Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| slug | string | Event slug URL |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "event_mongo_id",
    "name": "Code Championship 2024",
    "slug": "code-championship-2024",
    "description": "Annual coding competition with multiple rounds",
    "startDate": "2024-02-15T09:00:00Z",
    "endDate": "2024-02-15T17:00:00Z",
    "venue": "Tech Lab, Building A",
    "category": {
      "_id": "category_id",
      "name": "Technical Events"
    },
    "poster": "https://example.com/poster.jpg",
    "rulesetFile": "https://example.com/rules.pdf",
    "registrationFields": [
      {
        "fieldLabel": "GitHub Profile",
        "fieldType": "url",
        "required": true
      }
    ],
    "soloParticipation": true,
    "teamParticipation": true,
    "minTeamSize": 2,
    "maxTeamSize": 4,
    "registrationCount": 150,
    "registrationDeadline": "2024-02-14T23:59:59Z",
    "status": "upcoming",
    "coordinators": [
      {
        "_id": "coordinator_id",
        "name": "Bob Smith"
      }
    ]
  },
  "message": "Event details fetched"
}
```

**Use Case**: Event details page display

---

### 4. Get Events by Category

**Endpoint**: `GET /events/category/:categoryId`

**Access**: Public

**Purpose**: Browse events in specific category

**Response**: Event list (same format as Get All Events)

**Use Case**: Category-filtered event browsing

---

## Registration APIs

### 1. Register for Event

**Endpoint**: `POST /events/register`

**Access**: Protected (Authenticated user)

**Purpose**: Register for an event (solo or team)

**Headers**:
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: multipart/form-data
```

**Request Payload** (Form Data):
```
participationType: solo
customFields: JSON.stringify({
  "github_profile": "https://github.com/johndoe"
})
teamName: "Tech Titans" (only for team)
teamSize: 3 (only for team)
members: JSON.stringify([
  "member1@example.com",
  "member2@example.com"
])
```

**Parameters**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| eventId | string | ✅ | Event MongoDB ID |
| participationType | string | ✅ | solo/team |
| customFields | object | ✅ | Event's custom form responses |
| teamName | string | ❌ | Team name (for team registration) |
| teamSize | number | ❌ | Expected team size |
| members | array | ❌ | Member emails for team |

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "_id": "registration_mongo_id",
    "eventId": "event_mongo_id",
    "userId": "user_mongo_id",
    "participationType": "team",
    "teamName": "Tech Titans",
    "teamMembers": [
      {
        "_id": "member_mongo_id",
        "email": "john@example.com",
        "status": "leader"
      },
      {
        "_id": "member_mongo_id",
        "email": "member1@example.com",
        "status": "pending"
      }
    ],
    "customData": {
      "github_profile": "https://github.com/johndoe"
    },
    "status": "confirmed",
    "registeredAt": "2024-01-15T10:30:00Z"
  },
  "message": "Registration successful!"
}
```

**Error Codes**:
- 400: Event not found, registration closed, invalid input
- 401: Unauthorized
- 409: Already registered

**Use Case**: Event registration form submission

---

### 2. Get User's Registrations

**Endpoint**: `GET /events/registrations/me/:userId`

**Access**: Protected (User can view own, Admin can view all)

**Purpose**: View all registrations for a user

**Headers**:
```
Authorization: Bearer <JWT_TOKEN>
```

**URL Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| userId | string | User MongoDB ID |

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "registration_mongo_id",
      "eventId": {
        "_id": "event_mongo_id",
        "name": "Code Championship 2024"
      },
      "participationType": "team",
      "teamName": "Tech Titans",
      "status": "confirmed",
      "registeredAt": "2024-01-15T10:30:00Z"
    }
  ],
  "message": "Registrations fetched"
}
```

**Use Case**: User dashboard - view my registrations

---

### 3. Invite Team Member

**Endpoint**: `POST /events/team/:registrationId/invite`

**Access**: Protected (Team leader only)

**Purpose**: Invite user to join team

**Headers**:
```
Authorization: Bearer <JWT_TOKEN>
```

**Request Payload**:
```json
{
  "memberEmail": "friend@example.com"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "invitationId": "invite_mongo_id",
    "registrationId": "registration_mongo_id",
    "invitedEmail": "friend@example.com",
    "status": "pending",
    "invitedAt": "2024-01-15T10:30:00Z"
  },
  "message": "Invitation sent successfully"
}
```

**Error Codes**:
- 400: User already invited, invalid email
- 403: Not team leader
- 404: Registration not found

**Use Case**: Team formation invitation

---

### 4. Respond to Team Invite

**Endpoint**: `POST /events/team/:registrationId/respond`

**Access**: Protected (Invited member only)

**Purpose**: Accept or reject team invite

**Request Payload**:
```json
{
  "response": "accept|reject"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "registrationId": "registration_mongo_id",
    "status": "accepted",
    "teamMembers": 3,
    "joinedAt": "2024-01-15T10:35:00Z"
  },
  "message": "You have joined the team!"
}
```

**Use Case**: Team member joining/declining

---

### 5. Get My Team Invites

**Endpoint**: `GET /events/my-invites`

**Access**: Protected

**Purpose**: View pending team invitations

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "invite_mongo_id",
      "registrationId": "registration_mongo_id",
      "eventId": {
        "name": "Code Championship 2024"
      },
      "teamName": "Tech Titans",
      "leaderName": "John Doe",
      "status": "pending",
      "invitedAt": "2024-01-15T10:30:00Z"
    }
  ],
  "message": "Invites fetched"
}
```

**Use Case**: View pending team invitations

---

## Certificate APIs

### 1. Get All Certificates for User

**Endpoint**: `GET /certificates/user/:userId`

**Access**: Protected (User or Admin)

**Purpose**: Retrieve all certificates earned

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "certificate_mongo_id",
      "certificateId": "CERT-JGN26-001234",
      "eventName": "Code Championship 2024",
      "type": "excellence",
      "issuedDate": "2024-02-15T18:00:00Z",
      "recipientName": "John Doe",
      "rank": 2,
      "downloadUrl": "https://example.com/certs/CERT-JGN26-001234.pdf"
    }
  ],
  "message": "Certificates fetched"
}
```

**Use Case**: Certificate dashboard

---

### 2. Get Certificate by ID (Public)

**Endpoint**: `GET /certificates/certificate/:certificateId`

**Access**: Public

**Purpose**: View certificate details (public verification)

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "certificateId": "CERT-JGN26-001234",
    "recipientName": "John Doe",
    "eventName": "Code Championship 2024",
    "type": "excellence",
    "issuedDate": "2024-02-15T18:00:00Z",
    "rank": 2,
    "certificateUrl": "https://example.com/certs/CERT-JGN26-001234.pdf"
  },
  "message": "Certificate verified"
}
```

**Use Case**: Public certificate verification, LinkedIn sharing

---

### 3. Get Event Winners

**Endpoint**: `GET /certificates/event/:eventId/winners`

**Access**: Public

**Purpose**: View winning participants of event

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "rank": 1,
      "recipientName": "Jane Smith",
      "certificateId": "CERT-JGN26-001233",
      "eventName": "Code Championship 2024"
    },
    {
      "rank": 2,
      "recipientName": "John Doe",
      "certificateId": "CERT-JGN26-001234",
      "eventName": "Code Championship 2024"
    }
  ],
  "message": "Winners retrieved"
}
```

**Use Case**: Event leaderboard/winners display

---

## Pass & Payment APIs

### 1. Get All Available Passes

**Endpoint**: `GET /passes`

**Access**: Public

**Purpose**: Browse available passes

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "pass_mongo_id",
      "name": "Workshop Pass",
      "type": "workshop",
      "price": 500,
      "description": "Access to all workshops throughout the year",
      "validTill": "2024-12-31",
      "benefits": [
        "Unlimited workshop access",
        "Certificate of participation",
        "Priority seating"
      ],
      "quota": 100,
      "sold": 75,
      "qrCode": "https://example.com/qr/workshop.png"
    }
  ],
  "message": "Passes fetched successfully"
}
```

**Use Case**: Pass browsing on client website

---

### 2. Create Pass Order (Purchase)

**Endpoint**: `POST /pass-orders`

**Access**: Protected

**Purpose**: Create payment order for pass purchase

**Request Payload**:
```json
{
  "passId": "pass_mongo_id",
  "quantity": 1
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "orderId": "order_mongo_id",
    "passId": "pass_mongo_id",
    "passName": "Workshop Pass",
    "price": 500,
    "quantity": 1,
    "totalAmount": 500,
    "upiString": "upi://pay?pa=bbb@okhdfcbank&pn=Jnanagni&am=500&tn=Workshop%20Pass|JGN26",
    "qrCode": "iVBORw0KGgoAAAANSUhEUgAAALQA...",
    "paymentStatus": "pending",
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "message": "Order created. Proceed with payment."
}
```

**Use Case**: Pass purchase workflow

---

### 3. Verify Payment Webhook

**Endpoint**: `POST /pass-orders/verify-webhook`

**Access**: Public (Webhook)

**Purpose**: Payment gateway webhook for automatic verification

**Use Case**: Automatic pass assignment after successful payment

---

## Volunteer APIs

### 1. Submit Volunteer Request

**Endpoint**: `POST /events/:eventId/volunteer-requests`

**Access**: Protected

**Purpose**: Apply to volunteer for an event

**Request Payload**:
```json
{
  "motivation": "I want to help organize the event",
  "availability": "Available all days",
  "experience": "Previous volunteer at 2 events"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "_id": "volunteer_request_mongo_id",
    "eventId": "event_mongo_id",
    "userId": "user_mongo_id",
    "motivation": "I want to help organize the event",
    "availability": "Available all days",
    "status": "pending",
    "submittedAt": "2024-01-15T10:30:00Z"
  },
  "message": "Volunteer request submitted successfully"
}
```

**Error Codes**:
- 400: Event not found, invalid input
- 409: Already submitted request

**Use Case**: Volunteer registration

---

### 2. Get My Volunteer Requests

**Endpoint**: `GET /events/my-volunteer-requests`

**Access**: Protected

**Purpose**: View volunteer request status

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "volunteer_request_mongo_id",
      "eventId": {
        "_id": "event_mongo_id",
        "name": "Code Championship 2024"
      },
      "status": "accepted",
      "motivation": "I want to help",
      "submittedAt": "2024-01-15T10:30:00Z",
      "respondedAt": "2024-01-15T14:00:00Z"
    }
  ],
  "message": "Volunteer requests fetched"
}
```

**Use Case**: Check volunteer application status

---

## Error Handling

### Standard Error Response

```json
{
  "success": false,
  "message": "Error description",
  "errorCode": "ERROR_CODE"
}
```

### Common HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Successful request |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input, validation error |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Resource already exists |
| 500 | Server Error | Internal server error |

### Common Error Messages

- **"Unauthorized - Invalid or expired token"** (401)
- **"User already exists with this email"** (400)
- **"Event not found"** (404)
- **"You are not authorized to perform this action"** (403)
- **"Invalid or expired verification link"** (400)
- **"Payment verification failed"** (400)

