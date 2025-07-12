# Testing and Verification Guide

This comprehensive guide provides step-by-step testing procedures to ensure your email service integration is working correctly.

## Testing Overview

We'll test the email functionality in multiple phases:
1. **Unit Testing**: Individual function components
2. **Integration Testing**: End-to-end email flow
3. **User Experience Testing**: Frontend integration
4. **Production Verification**: Live environment testing

## Phase 1: Pre-Testing Setup

### Step 1.1: Prepare Test Environment

```bash
# Navigate to your project
cd /path/to/your/building-inspection-platform

# Ensure all dependencies are installed
npm install

# Verify environment variables
node -e "
console.log('Environment Check:');
console.log('RESEND_API_KEY:', process.env.RESEND_API_KEY ? '✅ Set' : '❌ Missing');
console.log('SITE_URL:', process.env.SITE_URL || '❌ Missing');
"
```

### Step 1.2: Get Authentication Token

```bash
# Method 1: From your running application
# 1. Start your dev server: npm run dev
# 2. Login as admin
# 3. Open browser dev tools → Application → Local Storage
# 4. Find 'sb-your-project-ref-auth-token'
# 5. Copy the access_token value

# Method 2: Using Supabase CLI (for testing only)
supabase auth login

# Set token for testing
export JWT_TOKEN="your-jwt-token-here"
```

### Step 1.3: Prepare Test Data

Create test data for various scenarios:

```bash
# Create test data file
cat > test-data.json << 'EOF'
{
  "validInvitation": {
    "fullName": "John Doe",
    "email": "john.doe.test@yourdomain.com",
    "company": "ABC Construction",
    "projectId": "test-project-uuid"
  },
  "existingUser": {
    "fullName": "Jane Smith",
    "email": "existing.user@yourdomain.com",
    "company": "Smith Engineering",
    "projectId": "test-project-uuid"
  },
  "invalidEmail": {
    "fullName": "Invalid User",
    "email": "invalid-email-format",
    "projectId": "test-project-uuid"
  },
  "missingFields": {
    "fullName": "Incomplete User"
  }
}
EOF
```

## Phase 2: Unit Testing

### Step 2.1: Test Function Deployment

```bash
# Verify function is deployed
supabase functions list

# Expected output:
# NAME                STATUS    VERSION
# invite-client       ACTIVE    1
# generate-report-pdf ACTIVE    1

# Check function logs
supabase functions logs invite-client --limit 10
```

### Step 2.2: Test Basic Function Response

```bash
# Test function accessibility
curl -X POST \
  'https://your-project-ref.supabase.co/functions/v1/invite-client' \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"test": "ping"}'

# Expected: 400 error with validation message (this is correct!)
```

### Step 2.3: Test Input Validation

1. **Test missing required fields**:
   ```bash
   curl -X POST \
     'https://your-project-ref.supabase.co/functions/v1/invite-client' \
     -H "Authorization: Bearer $JWT_TOKEN" \
     -H 'Content-Type: application/json' \
     -d '{
       "fullName": "Test User"
     }'
   ```

   **Expected Response**:
   ```json
   {
     "success": false,
     "error": "Missing required fields: fullName, email, and projectId are required"
   }
   ```

2. **Test invalid email format**:
   ```bash
   curl -X POST \
     'https://your-project-ref.supabase.co/functions/v1/invite-client' \
     -H "Authorization: Bearer $JWT_TOKEN" \
     -H 'Content-Type: application/json' \
     -d '{
       "fullName": "Test User",
       "email": "invalid-email",
       "projectId": "test-uuid"
     }'
   ```

   **Expected Response**:
   ```json
   {
     "success": false,
     "error": "Invalid email format"
   }
   ```

## Phase 3: Integration Testing

### Step 3.1: Test New User Invitation

```bash
# Test creating a new user and sending invitation
curl -X POST \
  'https://your-project-ref.supabase.co/functions/v1/invite-client' \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "fullName": "John Doe",
    "email": "john.doe.test@yourdomain.com",
    "company": "ABC Construction",
    "projectId": "test-project-uuid"
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "message": "Client invited successfully",
  "clientId": "uuid-here",
  "credentials": {
    "email": "john.doe.test@yourdomain.com",
    "password": "generated-password"
  }
}
```

**Verification Steps**:
1. ✅ Check response status is 200
2. ✅ Verify clientId is returned
3. ✅ Verify credentials are generated
4. ✅ Check email was sent (check inbox)
5. ✅ Verify user created in Supabase Auth

### Step 3.2: Test Existing User Project Access

```bash
# First, create a user (use the previous test)
# Then, invite the same user to a different project

curl -X POST \
  'https://your-project-ref.supabase.co/functions/v1/invite-client' \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "fullName": "John Doe",
    "email": "john.doe.test@yourdomain.com",
    "company": "ABC Construction",
    "projectId": "different-project-uuid"
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "message": "Existing client linked to project successfully",
  "clientId": "same-uuid-as-before"
}
```

### Step 3.3: Test Email Delivery

1. **Check email inbox**:
   - Look for email from "BOKE NANO AG <noreply@yourdomain.com>"
   - Verify subject line
   - Check email formatting

2. **Verify email content**:
   ```
   ✅ Correct recipient name
   ✅ Project name mentioned
   ✅ Company name (if provided)
   ✅ Login credentials displayed
   ✅ Platform access link works
   ✅ Professional formatting
   ✅ Company contact information
   ```

3. **Test email links**:
   - Click "Access Platform" button
   - Verify it redirects to correct URL
   - Test login with provided credentials

## Phase 4: Frontend Integration Testing

### Step 4.1: Test Admin Interface

1. **Start your application**:
   ```bash
   npm run dev
   ```

2. **Login as admin and test**:
   - Navigate to Projects section
   - Find client invitation feature
   - Fill out invitation form
   - Submit invitation
   - Verify success/error messages

### Step 4.2: Test Form Validation

Test the frontend form with:
- ✅ Valid data
- ❌ Empty required fields
- ❌ Invalid email formats
- ❌ Special characters in names

### Step 4.3: Test User Experience Flow

1. **Complete invitation flow**:
   - Admin sends invitation
   - Client receives email
   - Client clicks access link
   - Client logs in with credentials
   - Client can access assigned project

## Phase 5: Automated Testing

### Step 5.1: Run Test Script

```bash
# Run the automated test suite
npm run test:email

# Expected output:
# 🚀 Starting Email Service Tests
# 🧪 Testing: New Client Invitation (English)
# ✅ Test passed: Status 200 as expected
# ...
# 📊 Test Results Summary
# ✅ Passed: 5/5
```

### Step 5.2: Test Email Templates

```bash
# Test email template rendering
npm run test:email:templates

# This will send a real test email
# Check your inbox for template verification
```

### Step 5.3: Load Testing (Optional)

```bash
# Test multiple concurrent invitations
for i in {1..5}; do
  curl -X POST \
    'https://your-project-ref.supabase.co/functions/v1/invite-client' \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H 'Content-Type: application/json' \
    -d "{
      \"fullName\": \"Test User $i\",
      \"email\": \"test$i@yourdomain.com\",
      \"projectId\": \"test-project-uuid\"
    }" &
done
wait

# Verify all emails were sent
# Check function logs for any errors
```

## Phase 6: Production Verification

### Step 6.1: Monitor Function Logs

```bash
# Monitor function execution in real-time
supabase functions logs invite-client --follow

# Look for:
# ✅ Successful email sends
# ❌ Any error messages
# ⚠️ Performance issues
```

### Step 6.2: Check Resend Dashboard

1. **Visit Resend Dashboard**:
   ```bash
   open https://resend.com/logs
   ```

2. **Verify email delivery**:
   - Check sent emails count
   - Verify delivery status
   - Monitor bounce/complaint rates
   - Check for any failed deliveries

### Step 6.3: Database Verification

```bash
# Check if users are being created properly
# (Use Supabase dashboard or SQL queries)

# Verify user profiles table
# Verify project_clients linking table
# Check for any orphaned records
```

## Phase 7: Performance and Security Testing

### Step 7.1: Performance Testing

1. **Response time testing**:
   ```bash
   # Measure function response time
   time curl -X POST \
     'https://your-project-ref.supabase.co/functions/v1/invite-client' \
     -H "Authorization: Bearer $JWT_TOKEN" \
     -H 'Content-Type: application/json' \
     -d '{
       "fullName": "Performance Test",
       "email": "perf.test@yourdomain.com",
       "projectId": "test-uuid"
     }'
   
   # Should complete in < 5 seconds
   ```

2. **Memory usage monitoring**:
   ```bash
   # Check function logs for memory usage
   supabase functions logs invite-client | grep -i memory
   ```

### Step 7.2: Security Testing

1. **Test authentication**:
   ```bash
   # Test without JWT token (should fail)
   curl -X POST \
     'https://your-project-ref.supabase.co/functions/v1/invite-client' \
     -H 'Content-Type: application/json' \
     -d '{"test": "unauthorized"}'
   
   # Expected: 401 Unauthorized
   ```

2. **Test input sanitization**:
   ```bash
   # Test with malicious input
   curl -X POST \
     'https://your-project-ref.supabase.co/functions/v1/invite-client' \
     -H "Authorization: Bearer $JWT_TOKEN" \
     -H 'Content-Type: application/json' \
     -d '{
       "fullName": "<script>alert(\"xss\")</script>",
       "email": "test@yourdomain.com",
       "projectId": "test-uuid"
     }'
   
   # Verify input is properly sanitized
   ```

## Phase 8: Troubleshooting Common Issues

### Issue 1: Function Returns 500 Error

**Debug Steps**:
```bash
# Check function logs
supabase functions logs invite-client

# Common causes:
# - Missing environment variables
# - Invalid Resend API key
# - Database connection issues
```

### Issue 2: Emails Not Being Sent

**Debug Steps**:
```bash
# Check Resend dashboard for errors
# Verify domain is still verified
# Check API key permissions
# Monitor function logs for email errors
```

### Issue 3: Emails Going to Spam

**Solutions**:
- Verify SPF, DKIM, DMARC records
- Check sender reputation
- Review email content for spam triggers
- Add text version to emails

## Testing Checklist

Before considering deployment complete:

- ✅ All unit tests pass
- ✅ Integration tests successful
- ✅ Frontend integration works
- ✅ Email delivery confirmed
- ✅ User account creation verified
- ✅ Project linking functional
- ✅ Error handling works properly
- ✅ Performance is acceptable
- ✅ Security tests pass
- ✅ Production monitoring set up

## Next Steps

After successful testing:

1. **Set up production monitoring**
2. **Configure email analytics**
3. **Document any custom configurations**
4. **Train team on troubleshooting**
5. **Schedule regular testing**

---

**Success!** Your email service integration has been thoroughly tested and is ready for production use.
