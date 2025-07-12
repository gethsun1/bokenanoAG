# Deployment Guide - BOKE NANO AG Platform

This guide covers the complete deployment process for the BOKE NANO AG building inspection platform.

## 🎯 Overview

The platform consists of:
- **Frontend**: React application deployed on Netlify
- **Backend**: Supabase (Database, Auth, Storage, Edge Functions)
- **Domain**: Custom domain configuration

## 📋 Prerequisites

- Supabase account with project created
- Netlify account
- Domain name (optional)
- Git repository access

## 🗄️ Database Setup

### 1. Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Click "New Project"
3. Choose organization and enter project details:
   - **Name**: `boke-nano-platform`
   - **Database Password**: Generate strong password
   - **Region**: Choose closest to Switzerland (eu-central-1)

### 2. Configure Authentication

1. Go to **Authentication** → **Settings**
2. Configure **Site URL**: `https://your-domain.com`
3. **Email Auth Settings**:
   - Enable email confirmations: `false` (for demo)
   - Enable email change confirmations: `true`
   - Enable secure email change: `true`

### 3. Run Database Migrations

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref YOUR_PROJECT_REF

# Push database schema
supabase db push
```

### 4. Configure Storage

1. Go to **Storage** in Supabase Dashboard
2. Create buckets:
   - `photos` (for inspection photos)
   - `reports` (for generated PDFs)
3. Set bucket policies:

```sql
-- Photos bucket policy (authenticated users)
CREATE POLICY "Authenticated users can upload photos" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'photos');

CREATE POLICY "Users can view photos" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'photos');

-- Reports bucket policy
CREATE POLICY "Authenticated users can access reports" ON storage.objects
FOR ALL TO authenticated
USING (bucket_id = 'reports');
```

### 5. Deploy Edge Functions

```bash
# Deploy all edge functions
supabase functions deploy invite-client
supabase functions deploy generate-report-pdf

# Set environment variables for functions
supabase secrets set RESEND_API_KEY=your_resend_api_key
supabase secrets set SITE_URL=https://your-domain.com
```

## 🌐 Frontend Deployment

### 1. Environment Configuration

Create production environment variables:

```env
# .env.production
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 2. Build Application

```bash
# Install dependencies
npm install

# Build for production
npm run build
```

### 3. Deploy to Netlify

#### Option A: Netlify CLI
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Deploy
netlify deploy --prod --dir=dist
```

#### Option B: Git Integration
1. Push code to GitHub/GitLab
2. Connect repository in Netlify Dashboard
3. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Environment variables**: Add Supabase keys

### 4. Configure Redirects

Create `public/_redirects` file:
```
# SPA fallback
/*    /index.html   200

# API redirects (if needed)
/api/*  https://your-project-ref.supabase.co/rest/v1/:splat  200
```

## 🔧 Production Configuration

### 1. Custom Domain Setup

1. **In Netlify**:
   - Go to Site Settings → Domain Management
   - Add custom domain
   - Configure DNS records

2. **In Supabase**:
   - Update Site URL in Authentication settings
   - Update CORS origins if needed

### 2. SSL Certificate

Netlify automatically provides SSL certificates for custom domains.

### 3. Performance Optimization

1. **Enable Netlify Features**:
   - Asset optimization
   - Prerendering (if applicable)
   - Edge functions (for caching)

2. **Configure Headers** (`public/_headers`):
```
/*
  X-Frame-Options: DENY
  X-XSS-Protection: 1; mode=block
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin

/static/*
  Cache-Control: public, max-age=31536000, immutable
```

## 🔒 Security Configuration

### 1. Supabase Security

1. **RLS Policies**: Ensure all tables have proper RLS policies
2. **API Keys**: Rotate keys if needed
3. **Database Access**: Restrict to necessary IPs only

### 2. Environment Security

1. **Environment Variables**: Never commit secrets to Git
2. **API Keys**: Use environment-specific keys
3. **CORS**: Configure allowed origins properly

## 📊 Monitoring Setup

### 1. Supabase Monitoring

1. Enable **Database Logs**
2. Set up **Alert Policies** for:
   - High CPU usage
   - Storage limits
   - API rate limits

### 2. Netlify Analytics

1. Enable **Netlify Analytics**
2. Set up **Form Notifications** (if using forms)
3. Configure **Deploy Notifications**

## 🧪 Testing Production

### 1. Smoke Tests

```bash
# Test critical paths
curl https://your-domain.com/health
curl https://your-domain.com/api/status
```

### 2. User Acceptance Testing

1. **Admin Flow**:
   - Complete onboarding
   - Create project
   - Generate report
   - Invite client

2. **Client Flow**:
   - Login with invitation
   - View reports
   - Add comments
   - Download PDFs

## 🔄 Maintenance

### 1. Database Backups

Supabase automatically backs up your database. Configure:
- **Point-in-time Recovery**: Enable for production
- **Manual Backups**: Schedule weekly exports

### 2. Updates and Migrations

```bash
# For database schema updates
supabase db push

# For edge function updates
supabase functions deploy function-name

# For frontend updates
npm run build
netlify deploy --prod --dir=dist
```

### 3. Monitoring

1. **Set up alerts** for:
   - Application errors
   - Database performance
   - Storage usage
   - API rate limits

2. **Regular checks**:
   - SSL certificate expiry
   - Domain renewal
   - Dependency updates

## 🚨 Troubleshooting

### Common Issues

1. **CORS Errors**:
   - Check Supabase CORS settings
   - Verify Site URL configuration

2. **Authentication Issues**:
   - Verify environment variables
   - Check Supabase Auth settings

3. **Build Failures**:
   - Check Node.js version compatibility
   - Verify all dependencies are installed

4. **Database Connection**:
   - Verify Supabase URL and keys
   - Check network connectivity

### Emergency Procedures

1. **Rollback Deployment**:
   ```bash
   netlify rollback
   ```

2. **Database Recovery**:
   - Use Supabase point-in-time recovery
   - Restore from manual backup

3. **Emergency Contacts**:
   - Supabase Support: support@supabase.com
   - Netlify Support: support@netlify.com

## 📈 Performance Optimization

### 1. Frontend Optimization

- **Code Splitting**: Implemented with React.lazy()
- **Image Optimization**: Use WebP format where possible
- **Bundle Analysis**: Regular bundle size monitoring

### 2. Database Optimization

- **Indexes**: Ensure proper indexing on frequently queried columns
- **Query Optimization**: Use EXPLAIN ANALYZE for slow queries
- **Connection Pooling**: Configured automatically by Supabase

## 🔐 Backup Strategy

### 1. Database Backups

- **Automatic**: Supabase daily backups (7-day retention)
- **Manual**: Weekly exports to external storage
- **Point-in-time**: Available for last 7 days

### 2. Code Backups

- **Git Repository**: Primary backup
- **Netlify**: Deployment history
- **Local**: Developer machine backups

## 📞 Support and Maintenance

### Support Contacts

- **Technical Issues**: support@bokenano.ch
- **Supabase Issues**: support@supabase.com
- **Netlify Issues**: support@netlify.com

### Maintenance Schedule

- **Weekly**: Dependency updates check
- **Monthly**: Performance review
- **Quarterly**: Security audit
- **Annually**: Full system review

---

**Deployment completed successfully! 🚀**

The BOKE NANO AG platform is now live and ready for professional building inspections.