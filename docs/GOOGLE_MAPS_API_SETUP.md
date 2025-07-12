# Google Maps Distance Matrix API Setup Guide

This guide provides step-by-step instructions for setting up the Google Maps Distance Matrix API for accurate distance calculations in your building inspection platform.

## Overview

The Google Maps Distance Matrix API is used to calculate real distances between addresses, replacing the mock distance calculations. This is essential for:

- Accurate transport cost calculations
- Proper billing for travel expenses
- Realistic project planning and scheduling

## Prerequisites

- Google Cloud Platform account
- Credit card for billing setup (Google provides free tier)
- Admin access to your building inspection platform

## Step 1: Google Cloud Project Setup

### 1.1 Create or Select Project

1. **Go to Google Cloud Console**:
   - Visit [Google Cloud Console](https://console.cloud.google.com/)
   - Sign in with your Google account

2. **Create New Project** (or select existing):
   - Click the project dropdown at the top
   - Click "New Project"
   - Enter project name: `building-inspection-platform`
   - Select your organization (if applicable)
   - Click "Create"

3. **Note Your Project ID**:
   - After creation, note the Project ID (not the name)
   - You'll need this for billing setup

### 1.2 Enable Billing

1. **Set up Billing Account**:
   - Go to **Billing** in the left sidebar
   - Click "Link a billing account"
   - Follow the prompts to add your payment method
   - **Note**: Google provides $200 free credit for new accounts

2. **Understand Pricing**:
   - Distance Matrix API: $5 per 1,000 requests
   - Free tier: First 40,000 requests per month are free
   - For typical usage, costs should be minimal

## Step 2: Enable Distance Matrix API

### 2.1 Enable the API

1. **Navigate to APIs & Services**:
   - In Google Cloud Console, go to **APIs & Services** → **Library**

2. **Search and Enable**:
   - Search for "Distance Matrix API"
   - Click on "Distance Matrix API" result
   - Click **Enable** button
   - Wait for activation (usually takes a few seconds)

### 2.2 Verify API is Enabled

1. **Check Enabled APIs**:
   - Go to **APIs & Services** → **Enabled APIs & services**
   - Verify "Distance Matrix API" appears in the list

## Step 3: Create and Configure API Key

### 3.1 Create API Key

1. **Go to Credentials**:
   - Navigate to **APIs & Services** → **Credentials**

2. **Create New Credential**:
   - Click **+ Create Credentials**
   - Select **API Key**
   - Copy the generated key (starts with `AIza`)
   - **Important**: Save this key securely

### 3.2 Secure Your API Key (Critical)

1. **Edit API Key Restrictions**:
   - Click on your newly created API key
   - Click the pencil icon to edit

2. **Set Application Restrictions**:
   - Select **HTTP referrers (web sites)**
   - Add these referrers:
     ```
     http://localhost:5173/*
     https://yourdomain.com/*
     https://*.netlify.app/*
     ```
   - Replace `yourdomain.com` with your actual domain

3. **Set API Restrictions**:
   - Select **Restrict key**
   - Choose **Distance Matrix API** only
   - Click **Save**

### 3.3 Test Your API Key

1. **Test with curl**:
   ```bash
   curl "https://maps.googleapis.com/maps/api/distancematrix/json?origins=Zurich&destinations=Bern&key=YOUR_API_KEY"
   ```

2. **Expected Response**:
   ```json
   {
     "destination_addresses": ["Bern, Switzerland"],
     "origin_addresses": ["Zurich, Switzerland"],
     "rows": [
       {
         "elements": [
           {
             "distance": {
               "text": "126 km",
               "value": 125584
             },
             "duration": {
               "text": "1 hour 22 mins",
               "value": 4920
             },
             "status": "OK"
           }
         ]
       }
     ],
     "status": "OK"
   }
   ```

## Step 4: Configure Your Application

### 4.1 Add Environment Variable

1. **Local Development**:
   ```bash
   # Add to your .env file
   VITE_GOOGLE_MAPS_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
   ```

2. **Production (Netlify)**:
   - Go to your Netlify dashboard
   - Navigate to **Site settings** → **Environment variables**
   - Add new variable:
     - Key: `VITE_GOOGLE_MAPS_API_KEY`
     - Value: Your API key

### 4.2 Verify Integration

1. **Start Development Server**:
   ```bash
   npm run dev
   ```

2. **Test Distance Calculation**:
   - Go to a project with transport calculator
   - Enter start and end addresses
   - Click the calculate button
   - Verify real distances are returned (not random numbers)

## Step 5: Monitoring and Optimization

### 5.1 Monitor Usage

1. **Check API Usage**:
   - Go to **APIs & Services** → **Dashboard**
   - Click on "Distance Matrix API"
   - Monitor requests and quotas

2. **Set Up Alerts**:
   - Go to **Monitoring** → **Alerting**
   - Create alerts for high usage or quota limits

### 5.2 Optimize Costs

1. **Cache Results**:
   - The current implementation doesn't cache results
   - Consider implementing caching for frequently used routes

2. **Batch Requests**:
   - For multiple destinations, use batch requests
   - More efficient than individual requests

## Troubleshooting

### Common Issues

1. **"API key not valid" Error**:
   - Check API key is correct
   - Verify Distance Matrix API is enabled
   - Check API key restrictions

2. **"REQUEST_DENIED" Status**:
   - Usually due to API key restrictions
   - Check HTTP referrer restrictions
   - Verify billing is enabled

3. **"OVER_QUERY_LIMIT" Status**:
   - You've exceeded your quota
   - Check usage in Google Cloud Console
   - Consider upgrading your plan

### Getting Help

1. **Google Cloud Support**:
   - Available for billing and technical issues
   - Free tier includes community support

2. **API Documentation**:
   - [Distance Matrix API Documentation](https://developers.google.com/maps/documentation/distance-matrix)

## Security Best Practices

1. **Never Commit API Keys**:
   - Always use environment variables
   - Add `.env` to `.gitignore`

2. **Restrict API Keys**:
   - Always set HTTP referrer restrictions
   - Limit to specific APIs only

3. **Monitor Usage**:
   - Set up billing alerts
   - Regular usage reviews

4. **Rotate Keys Periodically**:
   - Create new keys every 6-12 months
   - Update all environments when rotating

## Cost Estimation

For a typical building inspection platform:

- **Small usage** (< 1,000 calculations/month): Free
- **Medium usage** (5,000 calculations/month): ~$25/month
- **High usage** (20,000 calculations/month): ~$100/month

The free tier of 40,000 requests per month should cover most small to medium platforms.
