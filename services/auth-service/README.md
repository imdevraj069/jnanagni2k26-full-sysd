# Auth Service

Authentication and user management microservice for Jnanagni.

## Endpoints

### POST /api/v1/auth/register
Register a new user

### POST /api/v1/auth/login
Login with email and password

### POST /api/v1/auth/verify
Verify JWT token

### GET /api/v1/users/profile
Get authenticated user profile

### PUT /api/v1/users/:id
Update user information

### GET /api/v1/users
Get all users (admin only)

### POST /api/v1/users/:id/roles
Assign roles to user (admin only)
