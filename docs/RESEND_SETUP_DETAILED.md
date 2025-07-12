# Detailed Resend Account Setup Guide

This guide provides detailed instructions for setting up your Resend account and verifying your domain for email sending.

## Step 1: Create Resend Account

### 1.1 Sign Up Process

1. **Visit Resend**:
   ```bash
   # Open Resend in your browser
   open https://resend.com
   ```

2. **Create Account**:
   - Click the "Sign Up" button (top right)
   - Enter your business email address
   - Create a strong password
   - Accept terms of service
   - Click "Create Account"

3. **Email Verification**:
   - Check your email inbox
   - Click the verification link
   - Complete the email verification process

4. **Complete Profile**:
   - Add your company name: "BOKE NANO AG"
   - Select your use case: "Transactional emails"
   - Choose your team size
   - Complete the onboarding survey

### 1.2 Account Dashboard Overview

Once logged in, you'll see:
- **Dashboard**: Overview of email activity
- **Domains**: Manage your sending domains
- **API Keys**: Create and manage API keys
- **Logs**: View email sending logs
- **Settings**: Account and billing settings

## Step 2: Domain Verification Process

### 2.1 Add Your Domain

1. **Navigate to Domains**:
   - Click "Domains" in the left sidebar
   - Click "Add Domain" button

2. **Enter Domain Information**:
   ```
   Domain: yourdomain.com
   # Example: boke-nano.com
   # Don't include www or https://
   ```

3. **Choose Verification Method**:
   - Select "DNS Records" (recommended)
   - Click "Add Domain"

### 2.2 DNS Configuration

Resend will provide you with DNS records to add. Here's what you'll typically see:

#### Required DNS Records

1. **SPF Record** (TXT):
   ```dns
   Type: TXT
   Name: @ (or your domain)
   Value: v=spf1 include:_spf.resend.com ~all
   TTL: 3600
   ```

2. **DKIM Record** (TXT):
   ```dns
   Type: TXT
   Name: resend._domainkey
   Value: p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC... (long key)
   TTL: 3600
   ```

3. **Domain Verification** (TXT):
   ```dns
   Type: TXT
   Name: @ (or your domain)
   Value: resend-verification=abc123def456... (unique to your domain)
   TTL: 3600
   ```

4. **MX Record** (for bounce handling):
   ```dns
   Type: MX
   Name: @ (or your domain)
   Value: 10 feedback-smtp.resend.com
   TTL: 3600
   ```

### 2.3 Adding DNS Records

The process varies by DNS provider. Here are examples for common providers:

#### Cloudflare
1. Login to Cloudflare dashboard
2. Select your domain
3. Go to "DNS" tab
4. Click "Add record"
5. Add each record type with the values from Resend

#### GoDaddy
1. Login to GoDaddy account
2. Go to "My Products" → "DNS"
3. Click "Manage" next to your domain
4. Add each DNS record

#### Namecheap
1. Login to Namecheap account
2. Go to "Domain List"
3. Click "Manage" next to your domain
4. Go to "Advanced DNS" tab
5. Add each record

#### Generic DNS Provider Steps
```bash
# For each DNS record provided by Resend:
# 1. Login to your DNS provider
# 2. Find DNS management section
# 3. Add new record with:
#    - Type: (TXT, MX, etc.)
#    - Name/Host: (@ or subdomain)
#    - Value: (exact value from Resend)
#    - TTL: 3600 (or default)
```

### 2.4 Verify Domain

1. **Wait for DNS Propagation**:
   ```bash
   # Check if DNS records are propagated (optional)
   dig TXT yourdomain.com
   dig TXT resend._domainkey.yourdomain.com
   ```

2. **Verify in Resend**:
   - Go back to Resend Domains page
   - Click "Verify" next to your domain
   - Wait for verification (can take 5-30 minutes)

3. **Verification Status**:
   - ✅ **Verified**: Domain is ready for sending
   - ⏳ **Pending**: DNS records not yet propagated
   - ❌ **Failed**: DNS records incorrect or missing

### 2.5 Troubleshooting Domain Verification

#### Common Issues and Solutions

1. **DNS Records Not Found**:
   ```bash
   # Check DNS propagation
   nslookup -type=TXT yourdomain.com
   
   # If records not found:
   # - Double-check record values
   # - Wait longer for propagation (up to 24 hours)
   # - Contact DNS provider support
   ```

2. **Incorrect Record Values**:
   - Copy values exactly from Resend (no extra spaces)
   - Use @ for root domain (not yourdomain.com)
   - Ensure TTL is set correctly

3. **Multiple TXT Records**:
   - Some providers require separate TXT records
   - Others allow multiple values in one record
   - Check your provider's documentation

## Step 3: API Key Generation

### 3.1 Create API Key

1. **Navigate to API Keys**:
   - Click "API Keys" in the left sidebar
   - Click "Create API Key"

2. **Configure API Key**:
   ```
   Name: BOKE-NANO-Platform-Production
   Permission: Sending access
   Domain: yourdomain.com (select your verified domain)
   ```

3. **Generate Key**:
   - Click "Add"
   - Copy the generated key immediately
   - Store it securely (you won't see it again)

### 3.2 API Key Security

**Important Security Notes**:
- ⚠️ **Never commit API keys to version control**
- ⚠️ **Store keys as environment variables only**
- ⚠️ **Use different keys for development and production**
- ⚠️ **Rotate keys regularly (every 90 days)**

**API Key Format**:
```
re_AbCdEfGh123456789IjKlMnOpQrStUvWxYz
```

### 3.3 Test API Key

You can test your API key with a simple curl command:

```bash
curl -X POST 'https://api.resend.com/emails' \
  -H 'Authorization: Bearer re_your_api_key_here' \
  -H 'Content-Type: application/json' \
  -d '{
    "from": "BOKE NANO AG <noreply@yourdomain.com>",
    "to": ["your-test-email@example.com"],
    "subject": "Test Email",
    "html": "<p>This is a test email from Resend!</p>"
  }'
```

Expected response:
```json
{
  "id": "49a3999c-0ce1-4ea6-ab68-afcd6dc2e794"
}
```

## Step 4: Additional Configuration

### 4.1 Webhook Setup (Optional)

For advanced email tracking:

1. **Create Webhook**:
   - Go to "Webhooks" in Resend dashboard
   - Click "Add Webhook"
   - Enter your endpoint URL
   - Select events to track

2. **Webhook Events**:
   - `email.sent`: Email was sent
   - `email.delivered`: Email was delivered
   - `email.bounced`: Email bounced
   - `email.complained`: Spam complaint

### 4.2 Email Templates (Optional)

For consistent branding:

1. **Create Templates**:
   - Go to "Templates" in Resend dashboard
   - Create reusable email templates
   - Use variables for dynamic content

## Step 5: Verification Checklist

Before proceeding to the next phase, verify:

- ✅ Resend account created and verified
- ✅ Domain added and verified (green checkmark)
- ✅ All DNS records properly configured
- ✅ API key generated and stored securely
- ✅ Test email sent successfully
- ✅ Domain shows "Verified" status in Resend dashboard

## Next Steps

Once your Resend account is set up:

1. **Configure Environment Variables** (see next guide)
2. **Update Email Configuration** in your code
3. **Deploy Edge Function** to Supabase
4. **Test Email Integration** end-to-end

## Support Resources

- **Resend Documentation**: https://resend.com/docs
- **DNS Propagation Checker**: https://dnschecker.org/
- **Resend Support**: support@resend.com
- **Community Forum**: https://github.com/resendlabs/resend/discussions

---

**Next**: Proceed to environment variables configuration once your domain is verified.
