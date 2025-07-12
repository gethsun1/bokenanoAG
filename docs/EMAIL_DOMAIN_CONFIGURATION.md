# Email Domain Configuration Guide

This guide walks you through updating the email "from" address and domain configuration in your code to match your verified Resend domain.

## Prerequisites

Before configuring email domains, ensure:
- ✅ Domain is verified in Resend dashboard
- ✅ DNS records are properly configured
- ✅ Edge function code is accessible for editing

## Part 1: Identify Current Configuration

### Step 1.1: Locate Email Configuration

```bash
# Navigate to your project
cd /path/to/your/building-inspection-platform

# Find the edge function file
ls -la supabase/functions/invite-client/
# Should show: index.ts

# Check current email configuration
grep -n "from:" supabase/functions/invite-client/index.ts
```

You should see something like:
```typescript
from: 'BOKE NANO AG <noreply@your-domain.com>',
```

### Step 1.2: Verify Your Verified Domain

1. **Check Resend Dashboard**:
   ```bash
   # Open Resend domains page
   open https://resend.com/domains
   ```

2. **Note your verified domain**:
   - Look for domains with "Verified" status ✅
   - Note the exact domain name (e.g., `boke-nano.com`)

## Part 2: Update Email From Address

### Step 2.1: Edit the Edge Function

```bash
# Open the edge function file
nano supabase/functions/invite-client/index.ts
# or use your preferred editor:
# code supabase/functions/invite-client/index.ts
# vim supabase/functions/invite-client/index.ts
```

### Step 2.2: Update From Address

Find and update the email from address in the `sendInvitationEmail` function:

**Before** (around line 275):
```typescript
const result = await resend.emails.send({
  from: 'BOKE NANO AG <noreply@your-domain.com>', // ← Update this line
  to: [email],
  subject: template.subject,
  html: template.html,
})
```

**After** (replace with your verified domain):
```typescript
const result = await resend.emails.send({
  from: 'BOKE NANO AG <noreply@yourdomain.com>', // ← Your verified domain
  to: [email],
  subject: template.subject,
  html: template.html,
})
```

### Step 2.3: Email Address Options

Choose an appropriate email address format:

1. **No-reply address** (recommended for invitations):
   ```typescript
   from: 'BOKE NANO AG <noreply@yourdomain.com>'
   ```

2. **Support address** (if you want replies):
   ```typescript
   from: 'BOKE NANO AG <support@yourdomain.com>'
   ```

3. **Specific department**:
   ```typescript
   from: 'BOKE NANO AG Inspections <inspections@yourdomain.com>'
   ```

4. **Personal name** (more personal touch):
   ```typescript
   from: 'Silvio D. Boschian - BOKE NANO AG <silvio@yourdomain.com>'
   ```

## Part 3: Update Email Templates

### Step 3.1: Update Template Links

In the same file, find the email templates and update any hardcoded domain references:

**English Template** (around line 70):
```typescript
<a href="${Deno.env.get('SITE_URL') || 'https://your-platform-url.com'}"
```

**German Template** (around line 200):
```typescript
<a href="${Deno.env.get('SITE_URL') || 'https://your-platform-url.com'}"
```

Update the fallback URL:
```typescript
<a href="${Deno.env.get('SITE_URL') || 'https://yourdomain.com'}"
```

### Step 3.2: Update Company Contact Information

Find the footer sections in both templates and update contact information:

**English Template Footer**:
```html
<div style="text-align: center; padding: 25px 20px; color: #9ca3af; font-size: 13px; line-height: 1.5;">
  <p style="margin: 0 0 10px 0; font-weight: 500;">BOKE NANO AG Zweigstelle Nidwalden</p>
  <p style="margin: 0 0 5px 0;">Abteilung Expertisen Silvio D. Boschian</p>
  <p style="margin: 0 0 5px 0;">Nelkenstrasse 2 Schürmatt 16</p>
  <p style="margin: 0;">6060 Sarnen, 6362 Stansstad NW</p>
  <!-- Add your website or contact email if desired -->
  <p style="margin: 10px 0 0 0;">
    <a href="https://yourdomain.com" style="color: #6b7280;">www.yourdomain.com</a>
  </p>
</div>
```

**German Template Footer** (similar update):
```html
<!-- Same structure, update the website link -->
```

## Part 4: Advanced Email Configuration

### Step 4.1: Add Reply-To Address (Optional)

If you want replies to go to a specific address:

```typescript
const result = await resend.emails.send({
  from: 'BOKE NANO AG <noreply@yourdomain.com>',
  reply_to: 'support@yourdomain.com', // ← Add this line
  to: [email],
  subject: template.subject,
  html: template.html,
})
```

### Step 4.2: Add Email Headers (Optional)

For better email tracking and organization:

```typescript
const result = await resend.emails.send({
  from: 'BOKE NANO AG <noreply@yourdomain.com>',
  to: [email],
  subject: template.subject,
  html: template.html,
  headers: {
    'X-Entity-Ref-ID': projectTitle.replace(/\s+/g, '-').toLowerCase(),
    'X-Priority': '1', // High priority for invitations
  },
})
```

### Step 4.3: Add Text Version (Recommended)

Add a plain text version for better deliverability:

```typescript
// Add this function before sendInvitationEmail
function getTextVersion(fullName: string, email: string, password: string, projectTitle: string, isExistingUser: boolean = false): string {
  return `
BOKE NANO AG - Building Inspection Platform

Dear ${fullName},

${isExistingUser 
  ? `You have been granted access to a new building inspection project: ${projectTitle}`
  : `You have been invited to access our professional building inspection platform for the project: ${projectTitle}`
}

${!isExistingUser ? `
Your Login Credentials:
Email: ${email}
Temporary Password: ${password}

Please change your password after your first login for security purposes.
` : `
Please use your existing login credentials to access the new project.
`}

Access Platform: ${Deno.env.get('SITE_URL') || 'https://yourdomain.com'}

Best regards,
BOKE NANO AG Team
Building Inspection Services

BOKE NANO AG Zweigstelle Nidwalden
Abteilung Expertisen Silvio D. Boschian
Nelkenstrasse 2 Schürmatt 16
6060 Sarnen, 6362 Stansstad NW
  `.trim()
}

// Update the email send call
const result = await resend.emails.send({
  from: 'BOKE NANO AG <noreply@yourdomain.com>',
  to: [email],
  subject: template.subject,
  html: template.html,
  text: getTextVersion(fullName, email, password, projectTitle, isExistingUser), // ← Add this line
})
```

## Part 5: Validation and Testing

### Step 5.1: Validate Email Address Format

Add validation to ensure the from address is correct:

```typescript
// Add this function at the top of the file
function validateEmailDomain(fromAddress: string): boolean {
  const emailRegex = /^[^<]+<([^>]+)>$|^([^<>\s]+)$/
  const match = fromAddress.match(emailRegex)
  const email = match ? (match[1] || match[2]) : null
  
  if (!email) return false
  
  // Check if domain matches your verified domain
  const domain = email.split('@')[1]
  const verifiedDomain = 'yourdomain.com' // Replace with your domain
  
  return domain === verifiedDomain
}

// Use in sendInvitationEmail function
const fromAddress = 'BOKE NANO AG <noreply@yourdomain.com>'
if (!validateEmailDomain(fromAddress)) {
  throw new Error('From address domain not verified')
}
```

### Step 5.2: Test Configuration Changes

```bash
# Save your changes
# Deploy the updated function
supabase functions deploy invite-client

# Test with a real email
curl -X POST \
  'https://your-project-ref.supabase.co/functions/v1/invite-client' \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "fullName": "Test User",
    "email": "your-test-email@example.com",
    "company": "Test Company",
    "projectId": "test-project-uuid"
  }'
```

### Step 5.3: Verify Email Delivery

1. **Check your test email inbox**
2. **Verify sender information**:
   - From: BOKE NANO AG <noreply@yourdomain.com>
   - Subject line is correct
   - Links work properly

3. **Check email headers** (in email client):
   - SPF: PASS
   - DKIM: PASS
   - DMARC: PASS

## Part 6: Domain-Specific Configurations

### Step 6.1: Multiple Domain Support (Advanced)

If you have multiple domains or subdomains:

```typescript
// Add domain selection logic
function getFromAddress(projectType?: string): string {
  switch (projectType) {
    case 'commercial':
      return 'BOKE NANO AG Commercial <commercial@yourdomain.com>'
    case 'residential':
      return 'BOKE NANO AG Residential <residential@yourdomain.com>'
    default:
      return 'BOKE NANO AG <noreply@yourdomain.com>'
  }
}
```

### Step 6.2: Subdomain Configuration

If using subdomains (e.g., `platform.yourdomain.com`):

```typescript
// Update SITE_URL references
const platformUrl = Deno.env.get('SITE_URL') || 'https://platform.yourdomain.com'

// Update email links
href="${platformUrl}/login"
```

## Part 7: Troubleshooting

### Common Issues and Solutions

1. **"Domain not verified" error**:
   ```bash
   # Check domain status in Resend
   # Verify DNS records are correct
   # Wait for DNS propagation
   ```

2. **Emails going to spam**:
   ```bash
   # Ensure SPF, DKIM, DMARC records are set
   # Use consistent from address
   # Avoid spam trigger words
   # Include text version
   ```

3. **"From address not allowed"**:
   ```bash
   # Ensure from address uses verified domain
   # Check Resend domain settings
   # Verify API key permissions
   ```

## Next Steps

After configuring email domains:

1. **Deploy the updated function**
2. **Test email delivery thoroughly**
3. **Monitor email deliverability**
4. **Set up email analytics** (optional)

---

**Important**: Always test email configuration changes with real email addresses before deploying to production.
