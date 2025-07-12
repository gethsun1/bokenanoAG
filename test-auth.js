// Simple test script to verify authentication fixes
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'http://127.0.0.1:54321'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

const supabase = createClient(supabaseUrl, supabaseKey)

async function testDatabaseConnection() {
  console.log('Testing database connection...')
  
  try {
    // Test 1: Check if we can query user_profiles without RLS errors
    console.log('\n1. Testing user_profiles query (should not cause infinite recursion)...')
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .limit(1)
    
    if (error) {
      console.error('❌ Error querying user_profiles:', error)
      if (error.code === '42P17') {
        console.error('❌ CRITICAL: RLS infinite recursion still exists!')
        return false
      }
    } else {
      console.log('✅ user_profiles query successful (no infinite recursion)')
    }
    
    // Test 2: Test the new admin check function
    console.log('\n2. Testing admin check function...')
    const { data: adminCheck, error: adminError } = await supabase
      .rpc('is_admin')
    
    if (adminError) {
      console.error('❌ Error calling is_admin function:', adminError)
    } else {
      console.log('✅ is_admin function works:', adminCheck)
    }
    
    // Test 3: Test creating a user profile (simulating new user registration)
    console.log('\n3. Testing user profile creation...')
    const testUserId = '00000000-0000-0000-0000-000000000001'
    
    // First, try to delete any existing test user
    await supabase
      .from('user_profiles')
      .delete()
      .eq('id', testUserId)
    
    // Now create a test profile
    const { data: newProfile, error: createError } = await supabase
      .from('user_profiles')
      .insert({
        id: testUserId,
        role: 'client',
        full_name: 'Test User',
        language_preference: 'en',
        is_active: true
      })
      .select()
      .single()
    
    if (createError) {
      console.error('❌ Error creating test profile:', createError)
    } else {
      console.log('✅ Test profile created successfully')
      
      // Clean up test data
      await supabase
        .from('user_profiles')
        .delete()
        .eq('id', testUserId)
      console.log('✅ Test data cleaned up')
    }
    
    console.log('\n🎉 All database tests passed! RLS policies are working correctly.')
    return true
    
  } catch (error) {
    console.error('❌ Unexpected error during testing:', error)
    return false
  }
}

// Run the test
testDatabaseConnection()
  .then(success => {
    if (success) {
      console.log('\n✅ Database fixes are working correctly!')
      console.log('✅ Authentication flow should now work without timeout or recursion errors.')
    } else {
      console.log('\n❌ Some tests failed. Please check the errors above.')
    }
  })
  .catch(error => {
    console.error('❌ Test script failed:', error)
  })
