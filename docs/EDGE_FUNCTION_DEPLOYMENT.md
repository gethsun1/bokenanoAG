# Edge Function Deployment Guide

This guide provides step-by-step instructions for deploying the invite-client edge function to Supabase.

## Prerequisites

Before deploying, ensure you have:
- ✅ Supabase CLI installed and authenticated
- ✅ Project linked to your Supabase account
- ✅ Environment variables configured
- ✅ Resend account set up and domain verified

## Part 1: Pre-Deployment Verification

### Step 1.1: Verify Project Structure

```bash
# Navigate to your project root
cd /path/to/your/building-inspection-platform

# Verify the edge function exists
ls -la supabase/functions/
# Should show: invite-client/ and generate-report-pdf/

# Check the function file
ls -la supabase/functions/invite-client/
# Should show: index.ts
```

### Step 1.2: Verify Supabase CLI Setup

```bash
# Check Supabase CLI version
supabase --version
# Should show version 1.x.x or higher

# Check authentication status
supabase status
# Should show your project details

# Verify project link
supabase projects list
# Your project should be listed and marked as linked
```

### Step 1.3: Test Function Locally (Optional)

```bash
# Start local Supabase services
supabase start

# Serve functions locally
supabase functions serve

# In another terminal, test the function
curl -X POST 'http://localhost:54321/functions/v1/invite-client' \
  -H 'Content-Type: application/json' \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "projectId": "test-uuid"
  }'
```

## Part 2: Function Deployment

### Step 2.1: Deploy the Function

```bash
# Deploy the invite-client function
supabase functions deploy invite-client

# Expected output:
# Deploying function invite-client...
# Function invite-client deployed successfully ✅
# Function URL: https://your-project-ref.supabase.co/functions/v1/invite-client
```

### Step 2.2: Verify Deployment

```bash
# List all deployed functions
supabase functions list

# Expected output:
# NAME                STATUS    VERSION    CREATED
# invite-client       ACTIVE    1          2024-01-XX XX:XX:XX
# generate-report-pdf ACTIVE    1          2024-01-XX XX:XX:XX
```

### Step 2.3: Check Function Logs

```bash
# View recent logs
supabase functions logs invite-client

# Follow logs in real-time
supabase functions logs invite-client --follow
```

## Part 3: Post-Deployment Testing

### Step 3.1: Test Function Endpoint

1. **Get your JWT token**:
   ```bash
   # Option 1: From browser dev tools
   # - Login to your app
   # - Open dev tools → Application → Local Storage
   # - Find 'sb-your-project-ref-auth-token'
   # - Copy the access_token value

   # Option 2: Using Supabase CLI (for testing)
   supabase auth login
   ```

2. **Test the deployed function**:
   ```bash
   # Set your JWT token
   export JWT_TOKEN="your-jwt-token-here"

   # Test the function
   curl -X POST \
     'https://your-project-ref.supabase.co/functions/v1/invite-client' \
     -H "Authorization: Bearer $JWT_TOKEN" \
     -H 'Content-Type: application/json' \
     -d '{
       "fullName": "Test User",
       "email": "test@yourdomain.com",
       "company": "Test Company",
       "projectId": "test-project-uuid"
     }'
   ```

3. **Expected successful response**:
   ```json
   {
     "success": true,
     "message": "Client invited successfully",
     "clientId": "uuid-here",
     "credentials": {
       "email": "test@yourdomain.com",
       "password": "generated-password"
     }
   }
   ```

### Step 3.2: Test Error Handling

1. **Test missing fields**:
   ```bash
   curl -X POST \
     'https://your-project-ref.supabase.co/functions/v1/invite-client' \
     -H "Authorization: Bearer $JWT_TOKEN" \
     -H 'Content-Type: application/json' \
     -d '{
       "fullName": "Test User"
     }'
   ```

   Expected response:
   ```json
   {
     "success": false,
     "error": "Missing required fields: fullName, email, and projectId are required"
   }
   ```

2. **Test invalid email**:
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

   Expected response:
   ```json
   {
     "success": false,
     "error": "Invalid email format"
   }
   ```

## Part 4: Function Updates and Redeployment

### Step 4.1: Making Changes

When you need to update the function:

```bash
# Edit the function
nano supabase/functions/invite-client/index.ts

# Make your changes
# Save the file
```

### Step 4.2: Redeploy

```bash
# Deploy the updated function
supabase functions deploy invite-client

# The deployment will automatically update the existing function
# No downtime is required
```

### Step 4.3: Verify Updates

```bash
# Check logs for any deployment issues
supabase functions logs invite-client

# Test the updated functionality
# Use the same curl commands as above
```

## Part 5: Monitoring and Maintenance

### Step 5.1: Monitor Function Performance

```bash
# View function logs
supabase functions logs invite-client

# Monitor in real-time
supabase functions logs invite-client --follow

# Filter logs by time
supabase functions logs invite-client --since="2024-01-01 10:00:00"
```

### Step 5.2: Check Function Metrics

1. **Via Supabase Dashboard**:
   ```bash
   # Open dashboard
   open https://app.supabase.com
   ```
   - Go to Edge Functions
   - Click on invite-client
   - View metrics and logs

2. **Key metrics to monitor**:
   - Invocation count
   - Error rate
   - Response time
   - Memory usage

### Step 5.3: Set Up Alerts (Optional)

Configure alerts for:
- High error rates
- Slow response times
- Function failures
- Unusual traffic patterns

## Part 6: Troubleshooting Common Issues

### Issue 1: Deployment Fails

**Error**: "Failed to deploy function"

**Solutions**:
```bash
# Check authentication
supabase login

# Verify project link
supabase link --project-ref your-project-ref

# Check function syntax
cd supabase/functions/invite-client
npx tsc index.ts --noEmit

# Try deploying again
supabase functions deploy invite-client
```

### Issue 2: Function Returns 500 Error

**Error**: Internal server error

**Solutions**:
```bash
# Check function logs
supabase functions logs invite-client

# Common causes:
# - Missing environment variables
# - Invalid Resend API key
# - Database connection issues
# - Syntax errors in code

# Verify environment variables
supabase secrets list
```

### Issue 3: Environment Variables Not Available

**Error**: "RESEND_API_KEY environment variable is not set"

**Solutions**:
```bash
# Set the missing variable
supabase secrets set RESEND_API_KEY=re_your_key_here

# Redeploy function
supabase functions deploy invite-client

# Verify variable is set
supabase secrets list
```

### Issue 4: CORS Errors

**Error**: CORS policy blocks requests

**Solutions**:
```bash
# Check CORS headers in function code
# Ensure corsHeaders are properly set

# Verify request headers
# Make sure Authorization header is included

# Check Supabase project settings
# Verify allowed origins in dashboard
```

### Issue 5: Authentication Errors

**Error**: "Invalid JWT token"

**Solutions**:
```bash
# Get a fresh JWT token
# Login to your app and copy new token

# Verify token format
# Should be: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Check token expiration
# Tokens expire after 1 hour by default

# Use service role key for testing (be careful!)
export JWT_TOKEN="your-service-role-key"
```

## Part 7: Performance Optimization

### Step 7.1: Function Optimization

1. **Minimize cold starts**:
   - Keep function code lean
   - Avoid heavy imports
   - Use connection pooling

2. **Optimize response times**:
   - Cache frequently used data
   - Use async/await properly
   - Minimize database queries

### Step 7.2: Resource Management

```bash
# Monitor function resource usage
supabase functions logs invite-client | grep "Memory"

# Optimize for memory usage:
# - Avoid large objects in memory
# - Clean up resources properly
# - Use streaming for large responses
```

## Part 8: Security Considerations

### Step 8.1: Function Security

1. **Input validation**:
   - Validate all input parameters
   - Sanitize email addresses
   - Check for SQL injection attempts

2. **Authentication**:
   - Always verify JWT tokens
   - Use appropriate authorization levels
   - Log security events

### Step 8.2: API Security

```bash
# Monitor for suspicious activity
supabase functions logs invite-client | grep "error"

# Set up rate limiting (if needed)
# Monitor API usage patterns
# Alert on unusual traffic
```

## Next Steps

After successful deployment:

1. **Update Email Configuration** (see email configuration guide)
2. **Test Email Functionality** end-to-end
3. **Monitor Production Usage**
4. **Set up automated monitoring**

---

**Success!** Your invite-client edge function is now deployed and ready to send email invitations.
