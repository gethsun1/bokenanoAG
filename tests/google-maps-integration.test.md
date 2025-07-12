# Google Maps Distance Matrix API Integration Tests

This document provides comprehensive testing procedures for the Google Maps Distance Matrix API integration in the building inspection platform.

## Test Environment Setup

### Prerequisites

1. **Environment Variables Set**:
   ```bash
   # Verify environment variables are set
   echo $VITE_GOOGLE_MAPS_API_KEY
   # Should output your API key (not empty)
   ```

2. **Development Server Running**:
   ```bash
   npm run dev
   # Server should start on http://localhost:5173
   ```

3. **Valid Google Maps API Key**:
   - API key should have Distance Matrix API enabled
   - Proper HTTP referrer restrictions configured
   - Billing account linked (if needed)

## Unit Tests

### Test 1: GoogleMapsService Basic Functionality

**Test Case**: Valid address calculation
```javascript
// Test in browser console or create a test file
import { GoogleMapsService } from '../src/services/googleMaps';

// Test 1.1: Valid Swiss addresses
const result1 = await GoogleMapsService.calculateDistance(
  'Nelkenstrasse 2, 6060 Sarnen',
  'Bahnhofstrasse 1, 8001 Zurich'
);
console.log('Test 1.1 Result:', result1);
// Expected: { distance: ~50-60, duration: ~45-60, status: 'success' }
```

**Test Case**: Same address calculation
```javascript
// Test 1.2: Same start and end address
const result2 = await GoogleMapsService.calculateDistance(
  'Nelkenstrasse 2, 6060 Sarnen',
  'Nelkenstrasse 2, 6060 Sarnen'
);
console.log('Test 1.2 Result:', result2);
// Expected: { distance: 0, duration: 0, status: 'success' }
```

**Test Case**: Invalid addresses
```javascript
// Test 1.3: Invalid addresses
const result3 = await GoogleMapsService.calculateDistance(
  'Invalid Address 123',
  'Another Invalid Address 456'
);
console.log('Test 1.3 Result:', result3);
// Expected: { distance: 0, status: 'error', error: 'No route found...' }
```

**Test Case**: Empty addresses
```javascript
// Test 1.4: Empty addresses
const result4 = await GoogleMapsService.calculateDistance('', '');
console.log('Test 1.4 Result:', result4);
// Expected: { distance: 0, status: 'error', error: 'Origin and destination addresses are required' }
```

### Test 2: TransportService Integration

**Test Case**: Transport service distance calculation
```javascript
// Test in browser console
import { TransportService } from '../src/services/transport';

// Test 2.1: Valid transport calculation
const distance = await TransportService.calculateDistance(
  'Nelkenstrasse 2, 6060 Sarnen',
  'Bahnhofstrasse 1, 8001 Zurich'
);
console.log('Transport Service Distance:', distance);
// Expected: Number > 0 (should match GoogleMapsService result)
```

**Test Case**: Transport claim creation
```javascript
// Test 2.2: Create transport claim with real distance
const claim = await TransportService.createTransportClaim({
  projectId: 'test-project-id',
  startAddress: 'Nelkenstrasse 2, 6060 Sarnen',
  endAddress: 'Bahnhofstrasse 1, 8001 Zurich',
  ratePerKm: 5.0
});
console.log('Transport Claim:', claim);
// Expected: Claim object with real distance and calculated cost
```

## Integration Tests

### Test 3: UI Component Testing

**Test Case**: TransportCalculator component
1. **Navigate to Transport Calculator**:
   - Go to a project page
   - Find the Transport Calculator section

2. **Test Distance Calculation**:
   - Enter start address: `Nelkenstrasse 2, 6060 Sarnen`
   - Enter end address: `Bahnhofstrasse 1, 8001 Zurich`
   - Click the calculator button
   - **Expected**: 
     - Loading spinner appears
     - Real distance appears (not random number)
     - Total cost is calculated correctly

3. **Test Error Handling**:
   - Enter invalid addresses
   - Click calculate button
   - **Expected**: Error message displayed

4. **Test Loading State**:
   - Enter valid addresses
   - Click calculate button quickly
   - **Expected**: Button shows loading spinner and is disabled

### Test 4: End-to-End Workflow

**Test Case**: Complete transport claim workflow
1. **Create New Project**:
   - Create a project with address: `Bahnhofstrasse 1, 8001 Zurich`

2. **Calculate Transport**:
   - Go to transport calculator
   - Default start address should be: `Nelkenstrasse 2, 6060 Sarnen`
   - End address should be project address
   - Click calculate
   - **Expected**: Real distance calculated

3. **Save Transport Claim**:
   - Verify calculated distance and cost
   - Save the transport claim
   - **Expected**: Claim saved with real distance data

## Error Handling Tests

### Test 5: API Key Issues

**Test Case**: Missing API key
1. **Remove API key**:
   ```bash
   # Temporarily remove from .env
   # VITE_GOOGLE_MAPS_API_KEY=
   ```
2. **Test calculation**:
   - Should fall back to mock calculation
   - Console should show warning message

**Test Case**: Invalid API key
1. **Set invalid API key**:
   ```bash
   # Set invalid key in .env
   VITE_GOOGLE_MAPS_API_KEY=invalid_key_123
   ```
2. **Test calculation**:
   - Should fall back to mock calculation
   - Console should show API error

### Test 6: Network Issues

**Test Case**: Network failure simulation
1. **Disable network** (in browser dev tools):
   - Open Network tab
   - Set to "Offline"
2. **Test calculation**:
   - Should fall back to mock calculation
   - Error should be handled gracefully

## Performance Tests

### Test 7: Response Time

**Test Case**: API response time
```javascript
// Test response time
const startTime = Date.now();
const result = await GoogleMapsService.calculateDistance(
  'Nelkenstrasse 2, 6060 Sarnen',
  'Bahnhofstrasse 1, 8001 Zurich'
);
const endTime = Date.now();
console.log('Response time:', endTime - startTime, 'ms');
// Expected: < 2000ms for most requests
```

### Test 8: Multiple Requests

**Test Case**: Concurrent requests
```javascript
// Test multiple simultaneous requests
const promises = [
  GoogleMapsService.calculateDistance('Zurich', 'Bern'),
  GoogleMapsService.calculateDistance('Basel', 'Geneva'),
  GoogleMapsService.calculateDistance('Lucerne', 'St. Gallen')
];

const results = await Promise.all(promises);
console.log('Concurrent results:', results);
// Expected: All requests should complete successfully
```

## Validation Tests

### Test 9: Data Accuracy

**Test Case**: Known distance validation
```javascript
// Test known distances for accuracy
const knownRoutes = [
  {
    from: 'Zurich',
    to: 'Bern',
    expectedDistance: 126, // km (approximate)
    tolerance: 10 // ±10km tolerance
  },
  {
    from: 'Basel',
    to: 'Geneva',
    expectedDistance: 279, // km (approximate)
    tolerance: 20 // ±20km tolerance
  }
];

for (const route of knownRoutes) {
  const result = await GoogleMapsService.calculateDistance(route.from, route.to);
  const difference = Math.abs(result.distance - route.expectedDistance);
  console.log(`${route.from} to ${route.to}:`, {
    calculated: result.distance,
    expected: route.expectedDistance,
    difference: difference,
    withinTolerance: difference <= route.tolerance
  });
}
```

## Test Results Documentation

### Expected Results Summary

| Test | Expected Result | Pass/Fail | Notes |
|------|----------------|-----------|-------|
| Valid addresses | Real distance returned | | |
| Same address | Distance = 0 | | |
| Invalid addresses | Error with fallback | | |
| Empty addresses | Error message | | |
| UI loading state | Spinner shows | | |
| Network failure | Graceful fallback | | |
| Missing API key | Mock calculation | | |
| Response time | < 2 seconds | | |
| Data accuracy | Within tolerance | | |

### Test Execution Checklist

- [ ] All unit tests pass
- [ ] Integration tests complete successfully
- [ ] Error handling works correctly
- [ ] Performance meets requirements
- [ ] UI provides good user experience
- [ ] Fallback mechanisms work
- [ ] Documentation is accurate

## Troubleshooting Test Issues

### Common Test Failures

1. **API Key Errors**:
   - Verify API key is correct
   - Check Google Cloud Console for API status
   - Verify billing is enabled

2. **Network Timeouts**:
   - Check internet connection
   - Verify Google Maps API is accessible
   - Consider increasing timeout values

3. **Unexpected Results**:
   - Verify addresses are valid and specific
   - Check for typos in test addresses
   - Consider regional differences in results

### Debug Mode

Enable debug logging:
```javascript
// Add to GoogleMapsService for debugging
console.log('API Request URL:', url.toString());
console.log('API Response:', data);
```

This comprehensive testing ensures the Google Maps Distance Matrix API integration works correctly and handles all edge cases properly.
