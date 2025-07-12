#!/usr/bin/env node

/**
 * Google Maps Distance Matrix API Test Script
 * 
 * This script tests the Google Maps integration without requiring the full application.
 * Run with: node scripts/test-google-maps.js
 */

import fetch from 'node-fetch';
import { config } from 'dotenv';

// Load environment variables
config();

const API_KEY = process.env.VITE_GOOGLE_MAPS_API_KEY;
const BASE_URL = 'https://maps.googleapis.com/maps/api/distancematrix/json';

// Test cases
const testCases = [
  {
    name: 'Swiss cities - Zurich to Bern',
    origin: 'Zurich, Switzerland',
    destination: 'Bern, Switzerland',
    expectedDistance: { min: 120, max: 135 } // km
  },
  {
    name: 'Office to Zurich',
    origin: 'Nelkenstrasse 2, 6060 Sarnen',
    destination: 'Bahnhofstrasse 1, 8001 Zurich',
    expectedDistance: { min: 45, max: 65 } // km
  },
  {
    name: 'Same location',
    origin: 'Nelkenstrasse 2, 6060 Sarnen',
    destination: 'Nelkenstrasse 2, 6060 Sarnen',
    expectedDistance: { min: 0, max: 1 } // km (should be 0 or very close)
  },
  {
    name: 'Invalid addresses',
    origin: 'Invalid Address 123',
    destination: 'Another Invalid Address 456',
    expectError: true
  }
];

/**
 * Test Google Maps Distance Matrix API
 */
async function testGoogleMapsAPI() {
  console.log('🗺️  Google Maps Distance Matrix API Test');
  console.log('==========================================\n');

  // Check API key
  if (!API_KEY) {
    console.error('❌ VITE_GOOGLE_MAPS_API_KEY environment variable not set');
    console.log('Please add your Google Maps API key to .env file:');
    console.log('VITE_GOOGLE_MAPS_API_KEY=your_api_key_here\n');
    process.exit(1);
  }

  console.log('✅ API Key found (length:', API_KEY.length, 'characters)');
  console.log('🔑 API Key preview:', API_KEY.substring(0, 10) + '...\n');

  let passedTests = 0;
  let totalTests = testCases.length;

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    console.log(`Test ${i + 1}/${totalTests}: ${testCase.name}`);
    console.log(`Origin: ${testCase.origin}`);
    console.log(`Destination: ${testCase.destination}`);

    try {
      const result = await calculateDistance(testCase.origin, testCase.destination);
      
      if (testCase.expectError) {
        if (result.status !== 'OK' || !result.distance) {
          console.log('✅ Expected error occurred - PASS');
          passedTests++;
        } else {
          console.log('❌ Expected error but got valid result - FAIL');
        }
      } else {
        if (result.status === 'OK' && result.distance !== undefined) {
          const distance = result.distance;
          const withinRange = distance >= testCase.expectedDistance.min && 
                            distance <= testCase.expectedDistance.max;
          
          console.log(`📏 Distance: ${distance} km`);
          console.log(`⏱️  Duration: ${result.duration} minutes`);
          console.log(`📊 Expected range: ${testCase.expectedDistance.min}-${testCase.expectedDistance.max} km`);
          
          if (withinRange) {
            console.log('✅ Distance within expected range - PASS');
            passedTests++;
          } else {
            console.log('❌ Distance outside expected range - FAIL');
          }
        } else {
          console.log('❌ API call failed:', result.error || 'Unknown error');
        }
      }
    } catch (error) {
      console.log('❌ Test failed with error:', error.message);
    }

    console.log(''); // Empty line for readability
  }

  // Summary
  console.log('==========================================');
  console.log(`📊 Test Results: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log('🎉 All tests passed! Google Maps integration is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Please check your API configuration.');
  }

  return passedTests === totalTests;
}

/**
 * Calculate distance using Google Maps Distance Matrix API
 */
async function calculateDistance(origin, destination) {
  try {
    const url = new URL(BASE_URL);
    url.searchParams.append('origins', origin);
    url.searchParams.append('destinations', destination);
    url.searchParams.append('units', 'metric');
    url.searchParams.append('mode', 'driving');
    url.searchParams.append('key', API_KEY);

    const response = await fetch(url.toString());
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (data.status !== 'OK') {
      return {
        status: data.status,
        error: `Google Maps API error: ${data.status}`,
        distance: null,
        duration: null
      };
    }

    const element = data.rows[0]?.elements[0];
    
    if (!element || element.status !== 'OK') {
      return {
        status: element?.status || 'UNKNOWN_ERROR',
        error: `No route found: ${element?.status || 'Unknown error'}`,
        distance: null,
        duration: null
      };
    }

    if (!element.distance) {
      return {
        status: 'NO_DISTANCE_DATA',
        error: 'Distance data not available',
        distance: null,
        duration: null
      };
    }

    // Convert meters to kilometers
    const distanceKm = Math.round((element.distance.value / 1000) * 100) / 100;
    const durationMinutes = element.duration ? Math.round(element.duration.value / 60) : null;

    return {
      status: 'OK',
      distance: distanceKm,
      duration: durationMinutes,
      rawResponse: {
        distanceText: element.distance.text,
        durationText: element.duration?.text
      }
    };

  } catch (error) {
    return {
      status: 'ERROR',
      error: error.message,
      distance: null,
      duration: null
    };
  }
}

/**
 * Test API key validity
 */
async function testApiKey() {
  console.log('🔑 Testing API Key validity...');
  
  try {
    const result = await calculateDistance('Zurich', 'Bern');
    
    if (result.status === 'OK') {
      console.log('✅ API Key is valid and working');
      return true;
    } else if (result.status === 'REQUEST_DENIED') {
      console.log('❌ API Key is invalid or restricted');
      console.log('Please check:');
      console.log('- API key is correct');
      console.log('- Distance Matrix API is enabled');
      console.log('- Billing is set up (if required)');
      console.log('- API key restrictions allow your domain');
      return false;
    } else {
      console.log('⚠️  API Key might be valid but there was an issue:', result.error);
      return false;
    }
  } catch (error) {
    console.log('❌ Failed to test API key:', error.message);
    return false;
  }
}

// Run tests if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    console.log('Starting Google Maps API tests...\n');
    
    // First test API key
    const apiKeyValid = await testApiKey();
    console.log('');
    
    if (apiKeyValid) {
      // Run full test suite
      const allTestsPassed = await testGoogleMapsAPI();
      process.exit(allTestsPassed ? 0 : 1);
    } else {
      console.log('❌ API key test failed. Please fix API configuration before running full tests.');
      process.exit(1);
    }
  })();
}

export { testGoogleMapsAPI, calculateDistance, testApiKey };
