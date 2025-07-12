#!/usr/bin/env node

/**
 * Test script to verify authentication performance
 * This script tests the complete authentication flow to ensure it completes within 2-3 seconds
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'http://127.0.0.1:54321'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

const supabase = createClient(supabaseUrl, supabaseKey)

async function testAuthPerformance() {
  console.log('🧪 Testing authentication performance...')
  
  const startTime = Date.now()
  
  try {
    // Test 1: Authentication
    console.log('1️⃣ Testing authentication...')
    const authStart = Date.now()
    
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'flavio@bokenano.ch',
      password: 'testpassword123'
    })
    
    const authTime = Date.now() - authStart
    console.log(`   ✅ Authentication completed in ${authTime}ms`)
    
    if (authError) {
      console.error('   ❌ Authentication failed:', authError.message)
      return false
    }
    
    if (!authData.user) {
      console.error('   ❌ No user data returned')
      return false
    }
    
    // Test 2: Profile fetch
    console.log('2️⃣ Testing profile fetch...')
    const profileStart = Date.now()
    
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single()
    
    const profileTime = Date.now() - profileStart
    console.log(`   ✅ Profile fetch completed in ${profileTime}ms`)
    
    if (profileError) {
      console.error('   ❌ Profile fetch failed:', profileError.message)
      return false
    }
    
    // Test 3: Admin settings fetch (if admin)
    if (profile.role === 'admin') {
      console.log('3️⃣ Testing admin settings fetch...')
      const adminStart = Date.now()
      
      const { data: adminSettings, error: adminError } = await supabase
        .from('admin_settings')
        .select('*')
        .eq('user_id', authData.user.id)
        .single()
      
      const adminTime = Date.now() - adminStart
      console.log(`   ✅ Admin settings fetch completed in ${adminTime}ms`)
      
      if (adminError) {
        console.error('   ❌ Admin settings fetch failed:', adminError.message)
        return false
      }
    }
    
    const totalTime = Date.now() - startTime
    console.log(`\n🎯 Total authentication flow completed in ${totalTime}ms`)
    
    // Performance evaluation
    if (totalTime <= 2000) {
      console.log('🚀 EXCELLENT: Authentication completed within 2 seconds!')
    } else if (totalTime <= 3000) {
      console.log('✅ GOOD: Authentication completed within 3 seconds')
    } else if (totalTime <= 5000) {
      console.log('⚠️  ACCEPTABLE: Authentication completed within 5 seconds')
    } else {
      console.log('❌ SLOW: Authentication took longer than 5 seconds')
    }
    
    // Cleanup
    await supabase.auth.signOut()
    console.log('🧹 Signed out successfully')
    
    return totalTime <= 3000
    
  } catch (error) {
    const totalTime = Date.now() - startTime
    console.error(`❌ Authentication test failed after ${totalTime}ms:`, error.message)
    return false
  }
}

// Run the test
testAuthPerformance()
  .then(success => {
    if (success) {
      console.log('\n✅ Authentication performance test PASSED')
      process.exit(0)
    } else {
      console.log('\n❌ Authentication performance test FAILED')
      process.exit(1)
    }
  })
  .catch(error => {
    console.error('\n💥 Test execution failed:', error)
    process.exit(1)
  })
