# Email Service Setup Guide

This guide explains how to set up the Resend email service integration for client invitations.

## Prerequisites

1. **Resend Account**: Sign up at [resend.com](https://resend.com)
2. **Verified Domain**: Add and verify your domain in Resend
3. **Supabase Project**: Your Supabase project should be set up

## Step 1: Get Resend API Key

1. Go to [Resend API Keys](https://resend.com/api-keys)
2. Click "Create API Key"
3. Give it a name like "BOKE-NANO-Platform"
4. Select appropriate permissions (Send emails)
5. Copy the generated API key (starts with `re_`)

## Step 2: Configure Environment Variables

### For Local Development

Update your `.env` file:

```env
RESEND_API_KEY=re_your_actual_api_key_here
SITE_URL=http://localhost:5173
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### For Production (Supabase)

1. Go to your Supabase Dashboard
2. Navigate to **Settings** → **Edge Functions**
3. Add the following environment variables:

```
RESEND_API_KEY=re_your_actual_api_key_here
SITE_URL=https://your-production-domain.com
```

## Step 3: Update Email Domain

1. In `supabase/functions/invite-client/index.ts`, update the `from` field:

```typescript
from: 'BOKE NANO AG <noreply@yourdomain.com>'
```

Replace `yourdomain.com` with your verified domain in Resend.

## Step 4: Deploy Edge Function

```bash
# Deploy the invite-client function
supabase functions deploy invite-client

# Set environment variables (if not done via dashboard)
supabase secrets set RESEND_API_KEY=re_your_actual_api_key_here
supabase secrets set SITE_URL=https://your-production-domain.com
```

## Step 5: Test Email Functionality

### Using the Frontend

1. Go to your admin dashboard
2. Navigate to Projects
3. Try inviting a client
4. Check that the email is sent successfully

### Using curl (for testing)

```bash
curl -X POST \
  'https://your-project-ref.supabase.co/functions/v1/invite-client' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "company": "Test Company",
    "projectId": "your-project-uuid"
  }'
```

## Email Templates

The system includes professional email templates in both English and German:

- **English Template**: Modern design with company branding
- **German Template**: Localized version for German-speaking clients
- **Responsive Design**: Works on desktop and mobile devices
- **Security Features**: Includes password change reminders

## Troubleshooting

### Common Issues

1. **"RESEND_API_KEY environment variable is not set"**
   - Ensure the API key is properly set in Supabase secrets
   - Redeploy the edge function after setting secrets

2. **"Failed to send email"**
   - Check that your domain is verified in Resend
   - Verify the `from` email address matches your verified domain
   - Check Resend dashboard for delivery logs

3. **"Invalid email format"**
   - The system validates email addresses before sending
   - Ensure the email address is properly formatted

### Monitoring

1. **Supabase Logs**: Check edge function logs in Supabase Dashboard
2. **Resend Dashboard**: Monitor email delivery status
3. **Error Handling**: The system provides detailed error messages

## Security Considerations

1. **API Key Security**: Never commit API keys to version control
2. **Service Role Key**: Keep the service role key secure
3. **Email Validation**: The system validates all email addresses
4. **Password Security**: Generated passwords are cryptographically secure

## Next Steps

After setting up email service:

1. Test with real email addresses
2. Monitor delivery rates in Resend dashboard
3. Consider setting up email analytics
4. Implement email templates customization if needed
