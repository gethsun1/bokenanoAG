# Troubleshooting and Security Guide

This guide provides comprehensive troubleshooting steps and security best practices for your email service integration.

## Part 1: Common Issues and Solutions

### Issue 1: "RESEND_API_KEY environment variable is not set"

**Symptoms**:
- Function returns 500 error
- Logs show "RESEND_API_KEY environment variable is not set"

**Solutions**:

```bash
# Step 1: Verify secrets are set
supabase secrets list

# Step 2: If missing, set the secret
supabase secrets set RESEND_API_KEY=re_your_actual_api_key_here

# Step 3: Redeploy function
supabase functions deploy invite-client

# Step 4: Test the function
curl -X POST \
  'https://your-project-ref.supabase.co/functions/v1/invite-client' \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"fullName": "Test", "email": "test@yourdomain.com", "projectId": "test"}'
```

**Prevention**:
- Always verify secrets after setting them
- Use `supabase secrets list` to confirm
- Document your environment variables

### Issue 2: "Failed to send email" / Domain Not Verified

**Symptoms**:
- Function creates user but fails to send email
- Resend API returns domain verification errors

**Solutions**:

```bash
# Step 1: Check domain verification in Resend
open https://resend.com/domains

# Step 2: Verify DNS records
dig TXT yourdomain.com
dig TXT resend._domainkey.yourdomain.com

# Step 3: Check from address in code
grep -n "from:" supabase/functions/invite-client/index.ts

# Step 4: Ensure from address matches verified domain
# Update: from: 'BOKE NANO AG <noreply@yourdomain.com>'
```

**DNS Troubleshooting**:
```bash
# Check SPF record
dig TXT yourdomain.com | grep "v=spf1"

# Check DKIM record
dig TXT resend._domainkey.yourdomain.com

# Check domain verification
dig TXT yourdomain.com | grep "resend-verification"

# If records are missing, re-add them to your DNS provider
```

### Issue 3: Emails Going to Spam

**Symptoms**:
- Emails are sent but not received
- Emails appear in spam/junk folder
- Low delivery rates in Resend dashboard

**Solutions**:

1. **Check email authentication**:
   ```bash
   # Verify SPF, DKIM, DMARC are properly configured
   # Use tools like mail-tester.com to check email score
   ```

2. **Improve email content**:
   ```typescript
   // Add text version to emails
   const result = await resend.emails.send({
     from: 'BOKE NANO AG <noreply@yourdomain.com>',
     to: [email],
     subject: template.subject,
     html: template.html,
     text: getTextVersion(fullName, email, password, projectTitle), // Add this
   })
   ```

3. **Monitor sender reputation**:
   - Check Resend dashboard for bounce/complaint rates
   - Keep bounce rate < 5%
   - Keep complaint rate < 0.1%

### Issue 4: Function Timeout Errors

**Symptoms**:
- Function takes too long to execute
- Timeout errors in logs
- Inconsistent email delivery

**Solutions**:

```bash
# Step 1: Check function logs for performance issues
supabase functions logs invite-client | grep -i timeout

# Step 2: Optimize function code
# - Reduce database queries
# - Use connection pooling
# - Minimize external API calls

# Step 3: Monitor function performance
supabase functions logs invite-client | grep -i "duration"
```

**Code Optimization**:
```typescript
// Add timeout to Resend API calls
const controller = new AbortController()
const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

try {
  const result = await resend.emails.send({
    // ... email config
  }, { signal: controller.signal })
  clearTimeout(timeoutId)
} catch (error) {
  clearTimeout(timeoutId)
  if (error.name === 'AbortError') {
    throw new Error('Email sending timed out')
  }
  throw error
}
```

### Issue 5: Authentication Errors

**Symptoms**:
- "Invalid JWT token" errors
- 401 Unauthorized responses
- Function accessible without authentication

**Solutions**:

```bash
# Step 1: Verify JWT token format
echo $JWT_TOKEN | cut -d'.' -f1 | base64 -d

# Step 2: Check token expiration
# JWT tokens expire after 1 hour by default

# Step 3: Get fresh token from your app
# Login to your app and copy new token from browser storage

# Step 4: Verify Supabase auth configuration
supabase status
```

## Part 2: Security Best Practices

### Security Practice 1: API Key Management

**Best Practices**:

```bash
# 1. Use different API keys for different environments
RESEND_API_KEY_DEV=re_dev_key_here
RESEND_API_KEY_STAGING=re_staging_key_here
RESEND_API_KEY_PROD=re_prod_key_here

# 2. Rotate API keys regularly (every 90 days)
# Create new key in Resend dashboard
# Update Supabase secrets
# Test functionality
# Delete old key

# 3. Monitor API key usage
# Check Resend dashboard for unusual activity
# Set up alerts for high usage
```

**API Key Security Checklist**:
- ✅ Never commit API keys to version control
- ✅ Use environment variables only
- ✅ Limit API key permissions in Resend
- ✅ Monitor API key usage regularly
- ✅ Rotate keys every 90 days
- ✅ Use different keys per environment

### Security Practice 2: Input Validation and Sanitization

**Implement Comprehensive Validation**:

```typescript
// Enhanced input validation
function validateInviteInput(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  
  // Required fields
  if (!data.fullName || typeof data.fullName !== 'string') {
    errors.push('fullName is required and must be a string')
  }
  
  if (!data.email || typeof data.email !== 'string') {
    errors.push('email is required and must be a string')
  }
  
  if (!data.projectId || typeof data.projectId !== 'string') {
    errors.push('projectId is required and must be a string')
  }
  
  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (data.email && !emailRegex.test(data.email)) {
    errors.push('Invalid email format')
  }
  
  // Name sanitization (remove HTML/script tags)
  if (data.fullName && /<[^>]*>/g.test(data.fullName)) {
    errors.push('fullName contains invalid characters')
  }
  
  // Length limits
  if (data.fullName && data.fullName.length > 100) {
    errors.push('fullName too long (max 100 characters)')
  }
  
  if (data.company && data.company.length > 200) {
    errors.push('company name too long (max 200 characters)')
  }
  
  return { valid: errors.length === 0, errors }
}

// Use in your function
const validation = validateInviteInput(requestData)
if (!validation.valid) {
  return new Response(
    JSON.stringify({
      success: false,
      error: validation.errors.join(', ')
    }),
    { status: 400, headers: corsHeaders }
  )
}
```

### Security Practice 3: Rate Limiting

**Implement Rate Limiting**:

```typescript
// Simple rate limiting (store in memory or database)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

function checkRateLimit(email: string): boolean {
  const now = Date.now()
  const windowMs = 60 * 1000 // 1 minute window
  const maxRequests = 5 // Max 5 invitations per minute per email
  
  const current = rateLimitMap.get(email)
  
  if (!current || now > current.resetTime) {
    rateLimitMap.set(email, { count: 1, resetTime: now + windowMs })
    return true
  }
  
  if (current.count >= maxRequests) {
    return false
  }
  
  current.count++
  return true
}

// Use in your function
if (!checkRateLimit(email)) {
  return new Response(
    JSON.stringify({
      success: false,
      error: 'Rate limit exceeded. Please try again later.'
    }),
    { status: 429, headers: corsHeaders }
  )
}
```

### Security Practice 4: Logging and Monitoring

**Secure Logging Practices**:

```typescript
// Safe logging (never log sensitive data)
function logSecurely(action: string, data: any) {
  const safeData = {
    action,
    email: data.email ? data.email.replace(/(.{2}).*(@.*)/, '$1***$2') : 'unknown',
    projectId: data.projectId || 'unknown',
    timestamp: new Date().toISOString(),
    // Never log: passwords, API keys, full email addresses
  }
  
  console.log('AUDIT:', JSON.stringify(safeData))
}

// Use throughout your function
logSecurely('invitation_started', { email, projectId })
logSecurely('user_created', { email, clientId })
logSecurely('email_sent', { email, success: true })
```

**Monitoring Setup**:

```bash
# Set up log monitoring
supabase functions logs invite-client --follow | grep "ERROR\|WARN"

# Monitor for suspicious patterns
# - High error rates
# - Unusual email patterns
# - Failed authentication attempts
# - Rate limit violations
```

### Security Practice 5: Error Handling

**Secure Error Responses**:

```typescript
// Don't expose internal errors to clients
function createSafeErrorResponse(error: any, context: string): Response {
  // Log full error internally
  console.error(`Error in ${context}:`, error)
  
  // Return generic error to client
  const safeMessage = error.message?.includes('validation') 
    ? error.message 
    : 'An internal error occurred'
  
  return new Response(
    JSON.stringify({
      success: false,
      error: safeMessage
    }),
    {
      status: 500,
      headers: corsHeaders
    }
  )
}
```

## Part 3: Production Monitoring

### Monitoring Setup

**1. Function Performance Monitoring**:

```bash
# Create monitoring script
cat > monitor-email-service.sh << 'EOF'
#!/bin/bash

echo "Email Service Health Check - $(date)"
echo "=================================="

# Check function status
echo "Function Status:"
supabase functions list | grep invite-client

# Check recent errors
echo -e "\nRecent Errors:"
supabase functions logs invite-client --limit 10 | grep -i error

# Check success rate
echo -e "\nRecent Activity:"
supabase functions logs invite-client --limit 20 | grep -c "Email sent successfully"

echo "=================================="
EOF

chmod +x monitor-email-service.sh

# Run monitoring
./monitor-email-service.sh
```

**2. Email Delivery Monitoring**:

```bash
# Check Resend dashboard programmatically (if API available)
# Monitor:
# - Delivery rates
# - Bounce rates
# - Complaint rates
# - API usage
```

### Alerting Setup

**Set up alerts for**:
- Function error rate > 5%
- Email delivery rate < 95%
- High bounce rate (> 5%)
- API rate limit approaching
- Unusual traffic patterns

## Part 4: Backup and Recovery

### Backup Procedures

```bash
# 1. Backup function code
git add supabase/functions/invite-client/
git commit -m "Backup email service function"
git push

# 2. Document configuration
cat > email-service-config-backup.md << 'EOF'
# Email Service Configuration Backup

## Resend Configuration
- Domain: yourdomain.com
- API Key: re_*** (stored in Supabase secrets)
- From Address: BOKE NANO AG <noreply@yourdomain.com>

## Supabase Configuration
- Project: your-project-ref
- Function: invite-client
- Environment Variables: RESEND_API_KEY, SITE_URL

## DNS Records
- SPF: v=spf1 include:_spf.resend.com ~all
- DKIM: resend._domainkey TXT record
- Domain Verification: resend-verification TXT record

## Last Updated: $(date)
EOF
```

### Recovery Procedures

**If email service fails**:

1. **Check function status**:
   ```bash
   supabase functions list
   supabase functions logs invite-client
   ```

2. **Verify environment variables**:
   ```bash
   supabase secrets list
   ```

3. **Test Resend API directly**:
   ```bash
   curl -X POST 'https://api.resend.com/emails' \
     -H 'Authorization: Bearer re_your_api_key' \
     -H 'Content-Type: application/json' \
     -d '{"from": "test@yourdomain.com", "to": ["test@example.com"], "subject": "Test", "html": "Test"}'
   ```

4. **Redeploy if necessary**:
   ```bash
   supabase functions deploy invite-client
   ```

## Part 5: Security Incident Response

### If Security Breach Suspected

**Immediate Actions**:

1. **Rotate API keys**:
   ```bash
   # Generate new API key in Resend
   # Update Supabase secrets
   supabase secrets set RESEND_API_KEY=new_key_here
   # Delete old API key
   ```

2. **Check access logs**:
   ```bash
   supabase functions logs invite-client | grep -i "unauthorized\|error\|failed"
   ```

3. **Monitor for unusual activity**:
   - Check Resend dashboard for unusual sending patterns
   - Monitor function invocation rates
   - Review recent user creations

4. **Update security measures**:
   - Implement additional rate limiting
   - Add IP-based restrictions if needed
   - Review and update input validation

---

**Remember**: Security is an ongoing process. Regularly review and update your security measures, monitor for threats, and keep your dependencies up to date.
