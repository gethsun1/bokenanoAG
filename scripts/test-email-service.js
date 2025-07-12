#!/usr/bin/env node

/**
 * Email Service Test Script
 * 
 * This script tests the client invitation email functionality
 * Run with: node scripts/test-email-service.js
 */

import fetch from 'node-fetch';

// Configuration
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'http://localhost:54321';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_ANON_KEY) {
  console.error('❌ VITE_SUPABASE_ANON_KEY environment variable is required');
  process.exit(1);
}

// Test data
const testCases = [
  {
    name: 'New Client Invitation (English)',
    data: {
      fullName: 'John Doe',
      email: 'john.doe.test@example.com',
      company: 'ABC Construction',
      projectId: 'test-project-uuid'
    },
    expectedStatus: 200
  },
  {
    name: 'New Client Invitation with Company',
    data: {
      fullName: 'Jane Smith',
      email: 'jane.smith.test@example.com',
      company: 'Smith Engineering Ltd',
      projectId: 'test-project-uuid'
    },
    expectedStatus: 200
  },
  {
    name: 'Missing Required Fields',
    data: {
      fullName: 'Test User'
      // Missing email and projectId
    },
    expectedStatus: 400
  },
  {
    name: 'Invalid Email Format',
    data: {
      fullName: 'Test User',
      email: 'invalid-email-format',
      projectId: 'test-project-uuid'
    },
    expectedStatus: 400
  },
  {
    name: 'Non-existent Project',
    data: {
      fullName: 'Test User',
      email: 'test@example.com',
      projectId: 'non-existent-project-uuid'
    },
    expectedStatus: 404
  }
];

/**
 * Test the invite-client edge function
 */
async function testInviteClient(testCase) {
  console.log(`\n🧪 Testing: ${testCase.name}`);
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

    const responseData = await response.json();
    
    console.log(`📥 Status: ${response.status}`);
    console.log(`📥 Response:`, JSON.stringify(responseData, null, 2));

    // Check if status matches expected
    if (response.status === testCase.expectedStatus) {
      console.log(`✅ Test passed: Status ${response.status} as expected`);
      
      // Additional checks for successful invitations
      if (response.status === 200) {
        if (responseData.success && responseData.clientId) {
          console.log(`✅ Client created with ID: ${responseData.clientId}`);
        }
        if (responseData.credentials) {
          console.log(`✅ Credentials generated for: ${responseData.credentials.email}`);
        }
      }
      
      return true;
    } else {
      console.log(`❌ Test failed: Expected status ${testCase.expectedStatus}, got ${response.status}`);
      return false;
    }

  } catch (error) {
    console.log(`❌ Test failed with error:`, error.message);
    return false;
  }
}

/**
 * Run all test cases
 */
async function runTests() {
  console.log('🚀 Starting Email Service Tests');
  console.log(`🔗 Testing against: ${SUPABASE_URL}`);
  
  let passedTests = 0;
  let totalTests = testCases.length;

  for (const testCase of testCases) {
    const passed = await testInviteClient(testCase);
    if (passed) passedTests++;
    
    // Wait a bit between tests to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('\n📊 Test Results Summary');
  console.log(`✅ Passed: ${passedTests}/${totalTests}`);
  console.log(`❌ Failed: ${totalTests - passedTests}/${totalTests}`);

  if (passedTests === totalTests) {
    console.log('\n🎉 All tests passed!');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests failed. Check the output above for details.');
    process.exit(1);
  }
}

/**
 * Test email template rendering (visual test)
 */
async function testEmailTemplates() {
  console.log('\n📧 Email Template Test');
  console.log('This test will attempt to send a real email to verify templates.');
  console.log('Make sure you have a valid test email address configured.');

  const testEmail = {
    fullName: 'Test User',
    email: 'your-test-email@example.com', // Update this with a real test email
    company: 'Test Company',
    projectId: 'test-project-uuid'
  };

  console.log('⚠️  Update the email address in the script before running this test');
  console.log('📤 Test data:', JSON.stringify(testEmail, null, 2));
  
  // Uncomment the following lines to actually send a test email
  // const result = await testInviteClient({
  //   name: 'Email Template Test',
  //   data: testEmail,
  //   expectedStatus: 200
  // });
  
  // if (result) {
  //   console.log('✅ Check your email inbox for the invitation email');
  // }
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--email-test')) {
    await testEmailTemplates();
  } else {
    await runTests();
  }
}

// Handle uncaught errors
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled error:', error);
  process.exit(1);
});

// Run the tests
main().catch(console.error);
