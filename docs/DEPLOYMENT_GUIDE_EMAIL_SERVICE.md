# Complete Deployment Guide: Resend Email Service Integration

This comprehensive guide will walk you through deploying the Resend email service integration for your BOKE NANO AG building inspection platform.

## Prerequisites

Before starting, ensure you have:
- ✅ Supabase project set up and running
- ✅ Supabase CLI installed (`npm install -g supabase`)
- ✅ Access to your domain's DNS settings
- ✅ Admin access to your Supabase project

## Phase 1: Resend Account Setup and Domain Verification

### Step 1.1: Create Resend Account

1. **Sign up for Resend**:
   ```bash
   # Visit Resend website
   open https://resend.com
   ```

2. **Create your account**:
   - Click "Sign Up"
   - Use your business email address
   - Verify your email address
   - Complete the onboarding process

### Step 1.2: Domain Verification

1. **Add your domain**:
   - Go to [Resend Domains](https://resend.com/domains)
   - Click "Add Domain"
   - Enter your domain (e.g., `yourdomain.com`)

2. **Configure DNS records**:
   Resend will provide DNS records to add. Add these to your DNS provider:

   ```dns
   # Example DNS records (yours will be different)
   Type: TXT
   Name: @
   Value: resend-verification=abc123def456...

   Type: MX
   Name: @
   Value: 10 feedback-smtp.resend.com

   Type: TXT
   Name: @
   Value: v=spf1 include:_spf.resend.com ~all

   Type: TXT
   Name: resend._domainkey
   Value: p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC...
   ```

3. **Verify domain**:
   - Wait for DNS propagation (5-30 minutes)
   - Click "Verify Domain" in Resend dashboard
   - Status should change to "Verified" ✅

### Step 1.3: Generate API Key

1. **Create API Key**:
   - Go to [API Keys](https://resend.com/api-keys)
   - Click "Create API Key"
   - Name: `BOKE-NANO-Platform-Production`
   - Permission: "Sending access"
   - Click "Add"

2. **Save the API Key**:
   ```bash
   # Copy the key (starts with re_)
   # Example: re_123abc456def789ghi012jkl345mno678pqr
   # ⚠️ Save this securely - you won't see it again!
   ```

## Phase 2: Environment Variables Configuration

### Step 2.1: Local Development Setup

1. **Update your `.env` file**:
   ```bash
   # Navigate to your project root
   cd /path/to/your/project

   # Edit .env file
   nano .env
   ```

2. **Add the following variables**:
   ```env
   # Existing Supabase config
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key

   # Resend Email Service Configuration
   RESEND_API_KEY=re_your_actual_api_key_here

   # Platform Configuration
   SITE_URL=http://localhost:5173

   # Supabase Service Role Key (get from Supabase Dashboard > Settings > API)
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
   ```

3. **Get your Supabase Service Role Key**:
   - Go to [Supabase Dashboard](https://app.supabase.com)
   - Select your project
   - Go to Settings → API
   - Copy the `service_role` key (not the `anon` key)

### Step 2.2: Production Environment Setup

1. **Set Supabase Secrets**:
   ```bash
   # Login to Supabase CLI
   supabase login

   # Link to your project
   supabase link --project-ref your-project-ref

   # Set production secrets
   supabase secrets set RESEND_API_KEY=re_your_actual_api_key_here
   supabase secrets set SITE_URL=https://your-production-domain.com
   ```

2. **Verify secrets are set**:
   ```bash
   # List all secrets (values will be hidden)
   supabase secrets list
   ```

   Expected output:
   ```
   NAME              VALUE
   RESEND_API_KEY    re_***
   SITE_URL          https://***
   ```

## Phase 3: Update Email Configuration

### Step 3.1: Update Email From Address

1. **Edit the edge function**:
   ```bash
   # Open the invite-client function
   nano supabase/functions/invite-client/index.ts
   ```

2. **Find and update the from address**:
   ```typescript
   // Find this line (around line 275):
   from: 'BOKE NANO AG <noreply@your-domain.com>',

   // Replace with your verified domain:
   from: 'BOKE NANO AG <noreply@yourdomain.com>',
   ```

3. **Update SITE_URL references** (if needed):
   ```typescript
   // Ensure SITE_URL is used correctly in templates
   href="${Deno.env.get('SITE_URL') || 'https://your-platform-url.com'}"
   ```

## Phase 4: Deploy Edge Function

### Step 4.1: Deploy to Supabase

1. **Deploy the function**:
   ```bash
   # Deploy the invite-client function
   supabase functions deploy invite-client

   # You should see output like:
   # Deploying function invite-client...
   # Function invite-client deployed successfully ✅
   ```

2. **Verify deployment**:
   ```bash
   # List deployed functions
   supabase functions list
   ```

   Expected output:
   ```
   NAME                STATUS
   invite-client       ACTIVE
   generate-report-pdf ACTIVE
   ```

### Step 4.2: Test Function Deployment

1. **Test with curl**:
   ```bash
   # Get your JWT token from browser dev tools or Supabase dashboard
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

2. **Expected response**:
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

## Phase 5: Testing and Verification

### Step 5.1: Frontend Integration Test

1. **Start your development server**:
   ```bash
   npm run dev
   ```

2. **Test through the UI**:
   - Login as admin
   - Navigate to Projects
   - Try to invite a client
   - Check for success/error messages

### Step 5.2: Email Delivery Test

1. **Use the test script**:
   ```bash
   # Run the automated test
   npm run test:email
   ```

2. **Manual email test**:
   ```bash
   # Update the test email in the script first
   nano scripts/test-email-service.js
   # Change: email: 'your-real-email@example.com'

   # Run email template test
   npm run test:email:templates
   ```

3. **Check email delivery**:
   - Check your inbox (and spam folder)
   - Verify email formatting
   - Test the login credentials
   - Ensure all links work

### Step 5.3: Monitor Logs

1. **Check Supabase logs**:
   ```bash
   # View function logs
   supabase functions logs invite-client
   ```

2. **Check Resend dashboard**:
   - Go to [Resend Logs](https://resend.com/logs)
   - Verify emails are being sent
   - Check delivery status

## Phase 6: Security and Best Practices

### Step 6.1: Security Checklist

- ✅ API keys are stored as secrets, not in code
- ✅ Service role key is properly secured
- ✅ Email domain is verified
- ✅ CORS headers are properly configured
- ✅ Input validation is in place

### Step 6.2: Production Monitoring

1. **Set up monitoring**:
   ```bash
   # Monitor function performance
   supabase functions logs invite-client --follow
   ```

2. **Resend monitoring**:
   - Monitor delivery rates
   - Set up webhooks for delivery status
   - Check bounce/complaint rates

## Troubleshooting Common Issues

### Issue 1: "RESEND_API_KEY environment variable is not set"

**Solution**:
```bash
# Verify secrets are set
supabase secrets list

# If missing, set the secret
supabase secrets set RESEND_API_KEY=re_your_key_here

# Redeploy function
supabase functions deploy invite-client
```

### Issue 2: "Failed to send email" / Domain not verified

**Solution**:
1. Check domain verification in Resend dashboard
2. Verify DNS records are properly set
3. Wait for DNS propagation (up to 24 hours)
4. Ensure "from" email matches verified domain

### Issue 3: Emails going to spam

**Solution**:
1. Ensure SPF, DKIM, and DMARC records are set
2. Use a professional "from" name and address
3. Avoid spam trigger words in subject/content
4. Monitor sender reputation in Resend

### Issue 4: Function timeout errors

**Solution**:
```bash
# Check function logs for specific errors
supabase functions logs invite-client

# Common fixes:
# - Verify database connection
# - Check API rate limits
# - Optimize function performance
```

## Next Steps After Deployment

1. **Monitor email delivery rates** in Resend dashboard
2. **Set up email analytics** and tracking
3. **Configure webhooks** for delivery status updates
4. **Implement email templates** customization if needed
5. **Set up automated monitoring** and alerts

## Support and Resources

- **Resend Documentation**: https://resend.com/docs
- **Supabase Edge Functions**: https://supabase.com/docs/guides/functions
- **Project Support**: Check the `docs/EMAIL_SERVICE_SETUP.md` file

---

**🎉 Congratulations!** Your email service integration is now deployed and ready for production use.
