# PDF Generation Implementation Guide

## Overview
This guide covers the implementation of Puppeteer-based PDF generation in the Supabase Edge Function for the building inspection platform.

## Implementation Details

### Edge Function Changes
The `supabase/functions/generate-report-pdf/index.ts` has been updated with:

1. **Puppeteer Integration**: Added proper Puppeteer import and PDF generation
2. **Enhanced HTML Template**: Improved CSS for better PDF rendering with print-specific styles
3. **Error Handling**: Comprehensive error handling for browser operations
4. **PDF Configuration**: Professional PDF settings with A4 format and proper margins

### Key Features
- **Real PDF Generation**: Replaces the placeholder HTML encoding with actual PDF creation
- **Print-Optimized CSS**: Added print-specific styles and page break controls
- **Image Support**: Handles images with proper loading and rendering
- **Professional Layout**: Company branding and structured report format

### Frontend Integration
The `ReportViewer.tsx` component has been updated to:
- Use the actual `ReportsService.generatePDF()` method
- Provide user feedback during PDF generation
- Handle download links properly
- Show appropriate error messages

## Testing the Implementation

### Prerequisites
1. Supabase CLI installed
2. Project deployed to Supabase
3. Edge Functions enabled

### Local Testing
```bash
# Install Supabase CLI
npm install -g supabase

# Start local development
supabase start

# Deploy function locally
supabase functions deploy generate-report-pdf --local

# Test the function
curl -X POST 'http://localhost:54321/functions/v1/generate-report-pdf' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{"reportId": "test-id", "language": "en"}'
```

### Production Deployment
```bash
# Deploy to production
supabase functions deploy generate-report-pdf

# Test in production
curl -X POST 'https://YOUR_PROJECT.supabase.co/functions/v1/generate-report-pdf' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{"reportId": "actual-report-id", "language": "en"}'
```

## Configuration Requirements

### Environment Variables
Ensure these are set in your Supabase project:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

### Storage Bucket
The function uploads PDFs to the `reports` bucket. Ensure:
1. Bucket exists and is configured
2. Proper RLS policies are in place
3. Public access is configured for downloads

## Troubleshooting

### Common Issues
1. **Puppeteer Launch Fails**: Check browser arguments and memory limits
2. **PDF Generation Timeout**: Increase timeout values for complex reports
3. **Image Loading Issues**: Ensure images are accessible and properly formatted
4. **Storage Upload Fails**: Check bucket permissions and file size limits

### Performance Optimization
- Consider implementing PDF caching
- Optimize image sizes and formats
- Use lazy loading for large reports
- Implement progress indicators for long operations

## Next Steps
1. Test the implementation with real report data
2. Monitor performance and optimize as needed
3. Add PDF caching if generation times are too long
4. Consider adding PDF templates for different report types
