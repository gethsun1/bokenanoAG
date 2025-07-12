# Manual Testing Guide: Transport Claims with Mock Google Maps

This guide provides step-by-step instructions for testing the transport claims functionality with mock Google Maps integration.

## 🎯 Testing Objectives

1. ✅ Verify mock distance calculations work correctly
2. ✅ Test transport claims creation and billing
3. ✅ Validate Swiss address handling
4. ✅ Ensure invoice generation includes transport costs
5. ✅ Confirm error handling for invalid addresses

## 📋 Prerequisites

- ✅ Development server running at http://localhost:5173
- ✅ Admin account credentials: `flavio@bokenano.ch` / `testpassword123`
- ✅ Google Maps API key NOT configured (to test mock functionality)

## 🧪 Test Cases

### Test 1: Create Project with Transport Claims

**Objective**: Test complete workflow from project creation to transport billing

**Steps**:
1. Login to admin dashboard
2. Navigate to "Projects" section
3. Click "Create New Project"
4. Fill in project details:
   - **Project Name**: "Test Building Inspection Zurich"
   - **Client Name**: "Test Client AG"
   - **Client Email**: "test@example.com"
   - **Address**: "Bahnhofstrasse 1, 8001 Zürich, Switzerland"
   - **Building Type**: Select any type
5. Save the project
6. Navigate to the created project
7. Look for "Transport Claims" or "Travel" section
8. Create a transport claim with:
   - **Start Address**: "Limmatquai 1, 8001 Zürich, Switzerland" (your base)
   - **End Address**: "Bahnhofstrasse 1, 8001 Zürich, Switzerland" (project address)
   - **Rate per KM**: CHF 0.70
9. Save the transport claim

**Expected Results**:
- ✅ Distance calculated automatically (should be 2-8 km for local Zurich)
- ✅ Total cost calculated (distance × rate × 2 for round trip)
- ✅ No API errors in browser console
- ✅ Transport claim saved successfully

### Test 2: Long Distance Transport Claim

**Objective**: Test mock calculations for longer distances

**Steps**:
1. Create another transport claim with:
   - **Start Address**: "Bahnhofstrasse 1, 8001 Zürich, Switzerland"
   - **End Address**: "Bundesplatz 3, 3003 Bern, Switzerland"
   - **Rate per KM**: CHF 0.70
2. Save and observe results

**Expected Results**:
- ✅ Distance should be reasonable (100-150 km range)
- ✅ Cost calculation: distance × CHF 0.70 × 2 (round trip)
- ✅ Duration estimate provided (~1.2 min/km)

### Test 3: Same Address (Zero Distance)

**Objective**: Test edge case handling

**Steps**:
1. Create transport claim with identical addresses:
   - **Start Address**: "Bahnhofstrasse 1, 8001 Zürich, Switzerland"
   - **End Address**: "Bahnhofstrasse 1, 8001 Zürich, Switzerland"

**Expected Results**:
- ✅ Distance should be 0 km
- ✅ Total cost should be CHF 0.00
- ✅ No errors displayed

### Test 4: Invalid Address Handling

**Objective**: Test error handling for invalid addresses

**Steps**:
1. Try creating transport claim with:
   - **Start Address**: "Invalid Address 123"
   - **End Address**: "Another Invalid Address"

**Expected Results**:
- ✅ System should handle gracefully
- ✅ Either show validation error or fall back to mock calculation
- ✅ No application crashes

### Test 5: Invoice Generation with Transport Costs

**Objective**: Verify transport costs appear in invoices

**Steps**:
1. Navigate to project with transport claims
2. Generate invoice or report
3. Check if transport costs are included

**Expected Results**:
- ✅ Transport costs listed as line item
- ✅ Correct calculation displayed
- ✅ Professional formatting

## 🔍 Browser Console Monitoring

During testing, monitor the browser console (F12) for:

**Expected Messages**:
```
Google Maps API key not configured, falling back to mock calculation
```

**Unexpected Messages** (should NOT appear):
- API errors or network failures
- JavaScript errors
- Uncaught exceptions

## 📊 Test Results Checklist

### Core Functionality ✅
- [ ] Transport claims can be created
- [ ] Mock distances are calculated automatically
- [ ] Costs are calculated correctly (distance × rate × 2)
- [ ] Same addresses return 0 distance
- [ ] Invalid addresses are handled gracefully

### User Experience ✅
- [ ] Forms are intuitive and easy to use
- [ ] Loading states are shown during calculations
- [ ] Success/error messages are clear
- [ ] No application crashes or freezes

### Data Accuracy ✅
- [ ] Mock distances are realistic for Swiss geography (10-150 km)
- [ ] Duration estimates are reasonable (~1.2 min/km)
- [ ] Round trip calculations are correct
- [ ] Currency formatting is proper (CHF)

### Integration ✅
- [ ] Transport costs appear in invoices
- [ ] Data persists correctly in database
- [ ] Project workflow includes transport seamlessly

## 🚨 Common Issues to Watch For

### Issue 1: No Distance Calculated
**Symptoms**: Distance shows as 0 or undefined
**Possible Causes**: 
- JavaScript errors in console
- Mock function not working
- Form validation issues

### Issue 2: Unrealistic Distances
**Symptoms**: Distances like 500+ km for local addresses
**Possible Causes**: 
- Mock calculation logic error
- Address parsing issues

### Issue 3: Cost Calculation Errors
**Symptoms**: Wrong total costs
**Possible Causes**: 
- Round trip multiplication missing
- Currency conversion issues
- Decimal precision problems

## ✅ Success Criteria

The mock Google Maps integration is working correctly if:

1. **All test cases pass** without errors
2. **Realistic distances** are generated (10-150 km for Swiss addresses)
3. **Proper cost calculations** including round trip
4. **Graceful error handling** for edge cases
5. **Professional user experience** with clear feedback
6. **Invoice integration** shows transport costs correctly

## 📝 Next Steps After Testing

If all tests pass:
- ✅ **Proceed to email service configuration**
- ✅ **Document any issues found**
- ✅ **Update mock calculation logic if needed**

If tests fail:
- ❌ **Fix identified issues first**
- ❌ **Re-run tests until all pass**
- ❌ **Consider real Google Maps API if mock is insufficient**

---

**Testing completed by**: ________________  
**Date**: ________________  
**Overall Result**: ✅ PASS / ❌ FAIL  
**Notes**: ________________________________
