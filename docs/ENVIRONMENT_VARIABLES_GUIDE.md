# Environment Variables Configuration Guide

This guide provides detailed instructions for configuring environment variables for both local development and production environments.

## Overview of Required Variables

Your platform requires these environment variables:

| Variable | Purpose | Environment | Example |
|----------|---------|-------------|---------|
| `RESEND_API_KEY` | Resend API authentication | Both | `re_AbCdEf123...` |
| `SITE_URL` | Platform URL for email links | Both | `https://yourdomain.com` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase admin operations | Edge Functions | `eyJhbGciOiJIUzI1...` |
| `VITE_SUPABASE_URL` | Supabase project URL | Frontend | `https://abc123.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Supabase public key | Frontend | `eyJhbGciOiJIUzI1...` |
| `VITE_GOOGLE_MAPS_API_KEY` | Google Maps Distance Matrix API | Frontend | `AIzaSyXXXXXXXXXXXXXXXXXX...` |

## Part 1: Local Development Setup

### Step 1.1: Locate Your Project Files

```bash
# Navigate to your project root
cd /path/to/your/building-inspection-platform

# Verify you're in the right directory
ls -la
# You should see: package.json, supabase/, src/, .env (or .env.example)
```

### Step 1.2: Get Supabase Keys

1. **Get Supabase Project URL and Keys**:
   ```bash
   # Open Supabase Dashboard
   open https://app.supabase.com
   ```

2. **Navigate to API Settings**:
   - Select your project
   - Go to **Settings** → **API**
   - Copy the following values:

   ```
   Project URL: https://your-project-ref.supabase.co
   anon/public key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

### Step 1.3: Create/Update .env File

1. **Create .env file** (if it doesn't exist):
   ```bash
   # Copy from example
   cp .env.example .env
   
   # Or create new file
   touch .env
   ```

2. **Edit .env file**:
   ```bash
   # Open in your preferred editor
   nano .env
   # or
   code .env
   ```

3. **Add all required variables**:
   ```env
   # Supabase Configuration
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlvdXItcHJvamVjdC1yZWYiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTY4ODU2NzIwMCwiZXhwIjoyMDA0MTQzMjAwfQ.your-anon-key-here

   # Resend Email Service Configuration
   RESEND_API_KEY=re_your_resend_api_key_here

   # Platform Configuration
   SITE_URL=http://localhost:5173

   # Supabase Service Role Key (for edge functions)
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlvdXItcHJvamVjdC1yZWYiLCJyb2xlIjoic2VydmljZV9yb2xlIiwiaWF0IjoxNjg4NTY3MjAwLCJleHAiOjIwMDQxNDMyMDB9.your-service-role-key-here

   # Google Maps API Configuration
   VITE_GOOGLE_MAPS_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
   ```

### Step 1.4: Google Maps API Setup

1. **Create Google Cloud Project**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Note your project ID

2. **Enable Distance Matrix API**:
   - In Google Cloud Console, go to **APIs & Services** → **Library**
   - Search for "Distance Matrix API"
   - Click on it and press **Enable**

3. **Create API Key**:
   - Go to **APIs & Services** → **Credentials**
   - Click **Create Credentials** → **API Key**
   - Copy the generated API key (starts with `AIza`)

4. **Secure Your API Key** (Recommended):
   - Click on your API key to edit it
   - Under **Application restrictions**, select **HTTP referrers**
   - Add your domain(s):
     - `http://localhost:5173/*` (for development)
     - `https://yourdomain.com/*` (for production)
   - Under **API restrictions**, select **Restrict key**
   - Choose **Distance Matrix API**
   - Save changes

5. **Add to Environment Variables**:
   ```env
   VITE_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
   ```

### Step 1.5: Verify Local Configuration

1. **Test environment variables**:
   ```bash
   # Check if variables are loaded
   npm run dev
   
   # In another terminal, test the variables
   node -e "console.log('RESEND_API_KEY:', process.env.RESEND_API_KEY ? 'Set' : 'Not set')"
   ```

2. **Test Supabase connection**:
   ```bash
   # Test Supabase CLI connection
   supabase status
   
   # Should show your local development setup
   ```

## Part 2: Production Environment Setup

### Step 2.1: Supabase CLI Setup

1. **Install Supabase CLI** (if not already installed):
   ```bash
   npm install -g supabase
   
   # Verify installation
   supabase --version
   ```

2. **Login to Supabase**:
   ```bash
   supabase login
   
   # This will open a browser for authentication
   # Follow the prompts to authenticate
   ```

3. **Link to your project**:
   ```bash
   # Link to your production project
   supabase link --project-ref your-project-ref
   
   # Verify link
   supabase status
   ```

### Step 2.2: Set Production Secrets

1. **Set Resend API Key**:
   ```bash
   # Set the Resend API key
   supabase secrets set RESEND_API_KEY=re_your_actual_production_api_key_here
   ```

2. **Set Site URL**:
   ```bash
   # Set your production domain
   supabase secrets set SITE_URL=https://your-production-domain.com
   ```

3. **Verify secrets are set**:
   ```bash
   # List all secrets (values will be hidden for security)
   supabase secrets list
   ```

   Expected output:
   ```
   NAME              VALUE
   RESEND_API_KEY    re_***
   SITE_URL          https://***
   ```

### Step 2.3: Alternative: Set Secrets via Dashboard

If you prefer using the web interface:

1. **Open Supabase Dashboard**:
   ```bash
   open https://app.supabase.com
   ```

2. **Navigate to Edge Functions**:
   - Select your project
   - Go to **Edge Functions** → **Settings**
   - Click **Environment Variables**

3. **Add variables**:
   ```
   Name: RESEND_API_KEY
   Value: re_your_actual_production_api_key_here
   
   Name: SITE_URL
   Value: https://your-production-domain.com
   ```

## Part 3: Security Best Practices

### Step 3.1: Environment Variable Security

1. **Never commit secrets to version control**:
   ```bash
   # Ensure .env is in .gitignore
   echo ".env" >> .gitignore
   
   # Verify .env is ignored
   git status
   # .env should not appear in untracked files
   ```

2. **Use different keys for different environments**:
   ```
   Development: re_dev_key_here
   Staging: re_staging_key_here
   Production: re_prod_key_here
   ```

3. **Rotate keys regularly**:
   ```bash
   # Every 90 days, generate new API keys
   # Update in both Resend dashboard and Supabase secrets
   ```

### Step 3.2: Access Control

1. **Limit API key permissions**:
   - In Resend dashboard, create keys with minimal required permissions
   - Use "Sending access" only (not full account access)

2. **Monitor API key usage**:
   - Check Resend logs regularly
   - Set up alerts for unusual activity

### Step 3.3: Backup and Recovery

1. **Document your configuration**:
   ```bash
   # Create a secure document with:
   # - Resend account details
   # - Domain verification steps
   # - API key creation dates
   # - Environment variable names (not values)
   ```

2. **Test recovery procedures**:
   ```bash
   # Periodically test:
   # - Creating new API keys
   # - Updating environment variables
   # - Redeploying functions
   ```

## Part 4: Validation and Testing

### Step 4.1: Local Environment Validation

1. **Test environment loading**:
   ```bash
   # Create a test script
   cat > test-env.js << 'EOF'
   console.log('Environment Variables Check:');
   console.log('RESEND_API_KEY:', process.env.RESEND_API_KEY ? '✅ Set' : '❌ Missing');
   console.log('SITE_URL:', process.env.SITE_URL || '❌ Missing');
   console.log('SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅ Set' : '❌ Missing');
   EOF
   
   # Run the test
   node test-env.js
   ```

2. **Test Supabase connection**:
   ```bash
   # Test local Supabase functions
   supabase functions serve
   
   # In another terminal, test the function
   curl -X POST 'http://localhost:54321/functions/v1/invite-client' \
     -H 'Content-Type: application/json' \
     -d '{"test": true}'
   ```

### Step 4.2: Production Environment Validation

1. **Test secrets in production**:
   ```bash
   # Deploy a test function to verify secrets
   supabase functions deploy invite-client
   
   # Check function logs for environment variable loading
   supabase functions logs invite-client
   ```

2. **Test API connectivity**:
   ```bash
   # Test Resend API from production
   curl -X POST 'https://your-project-ref.supabase.co/functions/v1/invite-client' \
     -H 'Authorization: Bearer your-jwt-token' \
     -H 'Content-Type: application/json' \
     -d '{
       "fullName": "Test User",
       "email": "test@yourdomain.com",
       "projectId": "test-uuid"
     }'
   ```

## Part 5: Troubleshooting

### Common Issues and Solutions

1. **"Environment variable not found"**:
   ```bash
   # Check if variable is set
   supabase secrets list
   
   # If missing, set it
   supabase secrets set VARIABLE_NAME=value
   
   # Redeploy function
   supabase functions deploy invite-client
   ```

2. **"Invalid API key"**:
   ```bash
   # Verify API key format (should start with re_)
   # Check if key is active in Resend dashboard
   # Regenerate key if necessary
   ```

3. **"CORS errors in development"**:
   ```bash
   # Ensure SITE_URL matches your dev server
   # For local development: http://localhost:5173
   # Check Supabase CORS settings
   ```

4. **"Function deployment fails"**:
   ```bash
   # Check Supabase CLI authentication
   supabase login
   
   # Verify project link
   supabase link --project-ref your-project-ref
   
   # Try deploying again
   supabase functions deploy invite-client
   ```

## Next Steps

After configuring environment variables:

1. **Deploy Edge Function** (see deployment guide)
2. **Update Email Configuration** in code
3. **Test Email Functionality** end-to-end
4. **Monitor Production Usage**

---

**Security Reminder**: Never share or commit your actual API keys. Always use environment variables and keep your secrets secure.
