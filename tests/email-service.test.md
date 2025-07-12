# Email Service Test Cases

This document outlines test cases for the client invitation email functionality.

## Test Environment Setup

Before running tests, ensure:

1. ✅ Resend API key is configured
2. ✅ Edge function is deployed
3. ✅ Environment variables are set
4. ✅ Test email addresses are available

## Test Cases

### 1. New Client Invitation (English)

**Test**: Invite a new client with English template

```bash
curl -X POST \
  'http://localhost:54321/functions/v1/invite-client' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "fullName": "John Doe",
    "email": "john.doe@example.com",
    "company": "ABC Construction",
    "projectId": "test-project-uuid"
  }'
```

**Expected Result**:
- ✅ HTTP 200 response
- ✅ User account created in Supabase Auth
- ✅ User profile created
- ✅ User linked to project
- ✅ Email sent with English template
- ✅ Email contains login credentials
- ✅ Email has professional design

### 2. New Client Invitation (German)

**Test**: Invite a new client with German template

```bash
# Note: Add language parameter to edge function for German support
curl -X POST \
  'http://localhost:54321/functions/v1/invite-client' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "fullName": "Hans Müller",
    "email": "hans.mueller@example.com",
    "company": "Bau GmbH",
    "projectId": "test-project-uuid",
    "language": "de"
  }'
```

**Expected Result**:
- ✅ HTTP 200 response
- ✅ Email sent with German template
- ✅ German language content
- ✅ Proper German formatting

### 3. Existing User Project Access

**Test**: Grant existing user access to new project

```bash
curl -X POST \
  'http://localhost:54321/functions/v1/invite-client' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "fullName": "Jane Smith",
    "email": "existing.user@example.com",
    "projectId": "new-project-uuid"
  }'
```

**Expected Result**:
- ✅ HTTP 200 response
- ✅ User linked to new project
- ✅ Notification email sent
- ✅ Email indicates existing user access

### 4. Validation Tests

#### 4.1 Missing Required Fields

```bash
curl -X POST \
  'http://localhost:54321/functions/v1/invite-client' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "fullName": "Test User"
  }'
```

**Expected Result**:
- ✅ HTTP 400 response
- ✅ Error message about missing fields

#### 4.2 Invalid Email Format

```bash
curl -X POST \
  'http://localhost:54321/functions/v1/invite-client' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "fullName": "Test User",
    "email": "invalid-email",
    "projectId": "test-project-uuid"
  }'
```

**Expected Result**:
- ✅ HTTP 400 response
- ✅ Error message about invalid email format

#### 4.3 Non-existent Project

```bash
curl -X POST \
  'http://localhost:54321/functions/v1/invite-client' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "projectId": "non-existent-uuid"
  }'
```

**Expected Result**:
- ✅ HTTP 404 response
- ✅ Error message about project not found

### 5. Email Content Verification

For each successful email send, verify:

#### English Template
- ✅ Subject: "Invitation to BOKE NANO AG Building Inspection Platform - [Project Name]"
- ✅ Proper greeting with user's name
- ✅ Project name mentioned
- ✅ Company name (if provided)
- ✅ Login credentials clearly displayed
- ✅ Platform access button/link
- ✅ Security notice about password change
- ✅ Company contact information
- ✅ Professional styling and branding

#### German Template
- ✅ Subject: "Einladung zur BOKE NANO AG Gebäudeinspektions-Plattform - [Project Name]"
- ✅ German greeting and content
- ✅ Proper German translations
- ✅ Same functionality as English template

### 6. Error Handling Tests

#### 6.1 Resend API Failure

**Test**: Simulate Resend API failure (invalid API key)

**Expected Result**:
- ✅ HTTP 500 response
- ✅ User account creation rolled back (if possible)
- ✅ Proper error message
- ✅ Error logged for debugging

#### 6.2 Database Connection Issues

**Test**: Simulate database connection problems

**Expected Result**:
- ✅ Appropriate error response
- ✅ No partial data corruption
- ✅ Proper error logging

## Manual Testing Checklist

### Frontend Integration

1. ✅ Admin can access client invitation form
2. ✅ Form validates required fields
3. ✅ Success message displayed on successful invitation
4. ✅ Error messages displayed for failures
5. ✅ Loading states work properly

### Email Delivery

1. ✅ Emails arrive in recipient inbox (not spam)
2. ✅ Email formatting displays correctly on desktop
3. ✅ Email formatting displays correctly on mobile
4. ✅ All links work properly
5. ✅ Images and styling load correctly

### User Experience

1. ✅ New users can log in with provided credentials
2. ✅ Users are prompted to change password on first login
3. ✅ Users can access assigned project
4. ✅ Existing users receive appropriate notifications

## Performance Tests

### Load Testing

Test with multiple concurrent invitations:

```bash
# Send 10 concurrent invitations
for i in {1..10}; do
  curl -X POST \
    'http://localhost:54321/functions/v1/invite-client' \
    -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
    -H 'Content-Type: application/json' \
    -d "{
      \"fullName\": \"Test User $i\",
      \"email\": \"test$i@example.com\",
      \"projectId\": \"test-project-uuid\"
    }" &
done
wait
```

**Expected Result**:
- ✅ All requests complete successfully
- ✅ No race conditions
- ✅ All emails sent
- ✅ Response times under 5 seconds

## Security Tests

1. ✅ Generated passwords are cryptographically secure
2. ✅ Passwords are not logged in plain text
3. ✅ API endpoints require proper authentication
4. ✅ Email addresses are properly validated
5. ✅ No sensitive data exposed in error messages

## Monitoring and Logging

After deployment, monitor:

1. ✅ Email delivery rates in Resend dashboard
2. ✅ Edge function execution logs
3. ✅ Error rates and patterns
4. ✅ User account creation success rates
5. ✅ Response times and performance metrics
