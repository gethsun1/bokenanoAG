#!/usr/bin/env node

/**
 * Comprehensive Email Service Test Suite
 * Tests both mock and real email functionality for BOKE NANO AG platform
 */

const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Missing required environment variables:');
  console.error('   VITE_SUPABASE_URL:', SUPABASE_URL ? '✅' : '❌');
  console.error('   VITE_SUPABASE_ANON_KEY:', SUPABASE_ANON_KEY ? '✅' : '❌');
  process.exit(1);
}

// Test configuration
const TEST_CONFIG = {
  // Test project ID - you may need to update this with a real project ID
  testProjectId: 'test-project-uuid',
  // Test email addresses
  testEmails: [
    'test.client1@example.com',
    'test.client2@example.com',
    'jane.doe@testcompany.com'
  ],
  // Expected response times (ms)
  maxResponseTime: 10000,
  // Mock mode settings
  mockMode: process.env.EMAIL_SERVICE_MODE === 'mock'
};

console.log('🚀 BOKE NANO AG Email Service Test Suite');
console.log('==========================================');
console.log(`📧 Email Mode: ${TEST_CONFIG.mockMode ? 'MOCK' : 'REAL'}`);
console.log(`🔗 Testing against: ${SUPABASE_URL}`);
console.log(`📊 Max response time: ${TEST_CONFIG.maxResponseTime}ms`);
console.log('');

// Test cases
const testCases = [
  {
    name: 'Valid Client Invitation',
    description: 'Test successful client invitation with all required fields',
    data: {
      fullName: 'John Doe',
      email: TEST_CONFIG.testEmails[0],
      company: 'ABC Construction Ltd',
      projectId: TEST_CONFIG.testProjectId
    },
    expectedStatus: 200,
    shouldPass: true
  },
  {
    name: 'Client Invitation Without Company',
    description: 'Test client invitation with optional company field empty',
    data: {
      fullName: 'Jane Smith',
      email: TEST_CONFIG.testEmails[1],
      projectId: TEST_CONFIG.testProjectId
    },
    expectedStatus: 200,
    shouldPass: true
  },
  {
    name: 'Missing Required Fields',
    description: 'Test validation with missing required fields',
    data: {
      fullName: 'Test User'
      // Missing email and projectId
    },
    expectedStatus: 400,
    shouldPass: false
  },
  {
    name: 'Invalid Email Format',
    description: 'Test validation with invalid email format',
    data: {
      fullName: 'Test User',
      email: 'invalid-email-format',
      projectId: TEST_CONFIG.testProjectId
    },
    expectedStatus: 400,
    shouldPass: false
  },
  {
    name: 'Empty Email Field',
    description: 'Test validation with empty email field',
    data: {
      fullName: 'Test User',
      email: '',
      projectId: TEST_CONFIG.testProjectId
    },
    expectedStatus: 400,
    shouldPass: false
  },
  {
    name: 'Non-existent Project',
    description: 'Test handling of non-existent project ID',
    data: {
      fullName: 'Test User',
      email: TEST_CONFIG.testEmails[2],
      projectId: 'non-existent-project-uuid-12345'
    },
    expectedStatus: 404,
    shouldPass: false
  }
];

/**
 * Test individual invite-client function call
 */
async function testInviteClient(testCase) {
  const startTime = Date.now();
  
  console.log(`\n🧪 Testing: ${testCase.name}`);
  console.log(`📝 Description: ${testCase.description}`);
  console.log(`📤 Data:`, JSON.stringify(testCase.data, null, 2));

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/invite-client`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testCase.data)
    });

    const responseTime = Date.now() - startTime;
    const responseData = await response.json();
    
    console.log(`📥 Status: ${response.status}`);
    console.log(`⏱️  Response Time: ${responseTime}ms`);
    console.log(`📥 Response:`, JSON.stringify(responseData, null, 2));

    // Check response time
    if (responseTime > TEST_CONFIG.maxResponseTime) {
      console.log(`⚠️  Warning: Response time (${responseTime}ms) exceeded maximum (${TEST_CONFIG.maxResponseTime}ms)`);
    }

    // Check if status matches expected
    if (response.status === testCase.expectedStatus) {
      console.log(`✅ Status Check: ${response.status} as expected`);
      
      // Additional checks for successful invitations
      if (response.status === 200 && testCase.shouldPass) {
        if (responseData.success && responseData.clientId) {
          console.log(`✅ Client created with ID: ${responseData.clientId}`);
        }
        if (responseData.credentials) {
          console.log(`✅ Credentials generated for: ${responseData.credentials.email}`);
          console.log(`🔑 Password length: ${responseData.credentials.password.length} characters`);
        }
        if (TEST_CONFIG.mockMode) {
          console.log(`📧 Mock email should be logged in function console`);
        }
      }
      
      // Check error responses
      if (!testCase.shouldPass && responseData.error) {
        console.log(`✅ Error message: ${responseData.error}`);
      }
      
      return true;
    } else {
      console.log(`❌ Status Check Failed: Expected ${testCase.expectedStatus}, got ${response.status}`);
      return false;
    }

  } catch (error) {
    const responseTime = Date.now() - startTime;
    console.log(`❌ Test failed with error after ${responseTime}ms:`, error.message);
    
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      console.log(`💡 Hint: Check if Supabase is running and the URL is correct`);
    }
    
    return false;
  }
}

/**
 * Run all test cases
 */
async function runAllTests() {
  console.log('🏃 Running All Test Cases');
  console.log('========================');
  
  let passedTests = 0;
  let totalTests = testCases.length;
  const results = [];

  for (const testCase of testCases) {
    const passed = await testInviteClient(testCase);
    results.push({
      name: testCase.name,
      passed,
      expectedStatus: testCase.expectedStatus
    });
    
    if (passed) passedTests++;
    
    // Wait between tests to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Summary
  console.log('\n📊 Test Results Summary');
  console.log('======================');
  console.log(`✅ Passed: ${passedTests}/${totalTests}`);
  console.log(`❌ Failed: ${totalTests - passedTests}/${totalTests}`);
  console.log(`📈 Success Rate: ${Math.round((passedTests / totalTests) * 100)}%`);
  
  console.log('\n📋 Detailed Results:');
  results.forEach(result => {
    const status = result.passed ? '✅' : '❌';
    console.log(`${status} ${result.name} (expected: ${result.expectedStatus})`);
  });

  if (passedTests === totalTests) {
    console.log('\n🎉 All tests passed! Email service is working correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the configuration and try again.');
  }

  return passedTests === totalTests;
}

/**
 * Test environment configuration
 */
function testEnvironmentConfig() {
  console.log('🔧 Environment Configuration Check');
  console.log('==================================');
  
  const requiredVars = [
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'EMAIL_SERVICE_MODE',
    'SITE_URL'
  ];
  
  const optionalVars = [
    'RESEND_API_KEY',
    'EMAIL_FROM_DOMAIN'
  ];
  
  console.log('Required Variables:');
  requiredVars.forEach(varName => {
    const value = process.env[varName];
    const status = value ? '✅' : '❌';
    console.log(`${status} ${varName}: ${value ? 'Set' : 'Missing'}`);
  });
  
  console.log('\nOptional Variables:');
  optionalVars.forEach(varName => {
    const value = process.env[varName];
    const status = value ? '✅' : '⚠️ ';
    console.log(`${status} ${varName}: ${value ? 'Set' : 'Not set'}`);
  });
  
  console.log(`\n📧 Email Service Mode: ${process.env.EMAIL_SERVICE_MODE || 'Not set (will default to real)'}`);
  
  if (process.env.EMAIL_SERVICE_MODE === 'mock') {
    console.log('📝 Mock mode enabled - emails will be logged instead of sent');
  } else {
    console.log('📮 Real email mode - emails will be sent via Resend API');
    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY.includes('mock')) {
      console.log('⚠️  Warning: RESEND_API_KEY appears to be a placeholder');
    }
  }
}

/**
 * Main execution
 */
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--env-check')) {
    testEnvironmentConfig();
    return;
  }
  
  if (args.includes('--help')) {
    console.log('Usage: node test-email-service-comprehensive.js [options]');
    console.log('');
    console.log('Options:');
    console.log('  --env-check    Check environment configuration only');
    console.log('  --help         Show this help message');
    console.log('');
    console.log('Examples:');
    console.log('  node test-email-service-comprehensive.js');
    console.log('  node test-email-service-comprehensive.js --env-check');
    return;
  }
  
  // Run environment check first
  testEnvironmentConfig();
  console.log('');
  
  // Run all tests
  const allPassed = await runAllTests();
  
  // Exit with appropriate code
  process.exit(allPassed ? 0 : 1);
}

// Handle uncaught errors
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled error:', error);
  process.exit(1);
});

// Run if called directly
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

module.exports = { testInviteClient, runAllTests, testEnvironmentConfig };
