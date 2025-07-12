# Google Maps API: Mock to Real Migration Guide

## Current Status: Mock Data Mode ✅

Your BOKE NANO AG Building Inspection Platform is currently configured to use **mock distance calculations** instead of the real Google Maps Distance Matrix API. This allows you to:

- ✅ Test all transport claim functionality
- ✅ Generate realistic distance calculations (10-150km for Swiss geography)
- ✅ Create invoices with transport costs
- ✅ Demo the complete platform without API costs
- ✅ Avoid Google Cloud setup complexity during initial testing

## How Mock Data Works

### Mock Distance Generation
- **Range**: 10-150 km (realistic for Swiss geography)
- **Duration**: Calculated as ~1.2 minutes per km
- **Consistency**: Same addresses will generate different distances each time (simulates real-world traffic variations)
- **Validation**: Addresses are validated for basic format (must contain letters and numbers)

### Mock Data Examples
```
Zurich → Bern: ~87.3 km, ~105 minutes
Basel → Geneva: ~142.7 km, ~171 minutes
Lucerne → St. Gallen: ~95.2 km, ~114 minutes
```

## Current Configuration

### Environment Variables (.env)
```env
# Google Maps API Configuration
# Currently using MOCK DATA for demo purposes
# Get your real API key from: https://console.cloud.google.com/apis/credentials
# Enable the Distance Matrix API for your project
# VITE_GOOGLE_MAPS_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

### Code Behavior
- **No API Key**: Automatically falls back to mock calculations
- **Invalid API Key**: Falls back to mock calculations with warning
- **API Errors**: Falls back to mock calculations with error logging

## When to Migrate to Real Google Maps API

Consider migrating when you need:

1. **Accurate Distances**: Real-world precise distances for billing
2. **Traffic Conditions**: Real-time traffic-aware duration estimates
3. **Route Optimization**: Actual driving routes vs. straight-line distances
4. **Professional Billing**: Client confidence in accurate distance calculations
5. **Compliance**: If your business requires verified distance measurements

## Migration Steps: Mock → Real API

### Step 1: Google Cloud Setup

1. **Create Google Cloud Project**
   ```bash
   # Go to: https://console.cloud.google.com/
   # Click "Create Project"
   # Name: "BOKE-NANO-Building-Inspection"
   ```

2. **Enable Billing**
   - Google Maps APIs require a billing account
   - Set up billing limits to control costs
   - Distance Matrix API costs ~$5-10 per 1000 requests

3. **Enable Distance Matrix API**
   ```bash
   # In Google Cloud Console:
   # APIs & Services → Library
   # Search: "Distance Matrix API"
   # Click "Enable"
   ```

### Step 2: Create and Secure API Key

1. **Generate API Key**
   ```bash
   # APIs & Services → Credentials
   # Create Credentials → API Key
   # Copy the key (starts with AIza...)
   ```

2. **Restrict API Key** (Important for Security)
   ```bash
   # Click on your API key to edit
   # Application restrictions → HTTP referrers
   # Add domains:
   #   - http://localhost:5173/* (development)
   #   - https://yourdomain.com/* (production)
   # API restrictions → Restrict key
   # Select: Distance Matrix API only
   ```

### Step 3: Update Environment Configuration

1. **Local Development (.env)**
   ```env
   # Google Maps API Configuration
   # Real API key for production use
   VITE_GOOGLE_MAPS_API_KEY=AIzaSyYourRealApiKeyHere123456789
   ```

2. **Production Environment**
   ```bash
   # For Vercel/Netlify deployment
   # Add environment variable in dashboard:
   # VITE_GOOGLE_MAPS_API_KEY=AIzaSyYourRealApiKeyHere123456789
   ```

### Step 4: Test Real API Integration

1. **Run Test Script**
   ```bash
   npm run test:google-maps
   ```

2. **Expected Output**
   ```
   ✅ API Key is valid
   ✅ Distance Matrix API is accessible
   ✅ Real distance calculations working
   ```

3. **Verify in Application**
   - Create a new transport claim
   - Enter real addresses
   - Verify distances match Google Maps

### Step 5: Monitor Usage and Costs

1. **Set Up Billing Alerts**
   ```bash
   # Google Cloud Console → Billing
   # Set budget alerts at $10, $25, $50
   ```

2. **Monitor API Usage**
   ```bash
   # APIs & Services → Distance Matrix API
   # Check quotas and usage statistics
   ```

## Cost Estimation

### Google Maps Distance Matrix API Pricing
- **First 40,000 requests/month**: Free
- **Additional requests**: $5.00 per 1,000 requests
- **Typical usage**: 50-200 requests/month for small inspection business

### Example Monthly Costs
```
Small business (100 projects/month): $0 (within free tier)
Medium business (500 projects/month): $2.50/month
Large business (2000 projects/month): $10/month
```

## Rollback Plan

If you need to revert to mock data:

1. **Comment out API key**
   ```env
   # VITE_GOOGLE_MAPS_API_KEY=AIzaSyYourRealApiKeyHere123456789
   ```

2. **Restart application**
   ```bash
   npm run dev
   ```

3. **Verify mock mode**
   - Check console for "falling back to mock calculation" message
   - Test distance calculations still work

## Testing Checklist

### Mock Data Testing ✅
- [ ] Transport claims create successfully
- [ ] Distance calculations return realistic values (10-150km)
- [ ] Duration calculations are reasonable (~1.2 min/km)
- [ ] Invalid addresses are handled gracefully
- [ ] Same addresses return 0 distance
- [ ] Invoice generation includes transport costs
- [ ] No API errors in console

### Real API Testing (When Ready)
- [ ] API key validation passes
- [ ] Real distances match Google Maps
- [ ] Traffic-aware durations provided
- [ ] API usage stays within budget
- [ ] Error handling works for API failures
- [ ] Fallback to mock data on API errors

## Support

- **Mock Data Issues**: Check console for warnings, verify address format
- **Real API Issues**: Check Google Cloud Console for API errors and billing
- **Migration Questions**: Review this guide or contact support

---

**Current Status**: ✅ Mock data mode active and working perfectly for demo/testing purposes.

**Next Step**: When ready for production accuracy, follow the migration steps above.
