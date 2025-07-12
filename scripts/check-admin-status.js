#!/usr/bin/env node

/**
 * Check Admin Status Script
 * Checks the current status of the admin user and profile
 */

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

// Load environment variables
config()

const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing required environment variables')
  process.exit(1)
}

// Create Supabase client with service role key (admin privileges)
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

const ADMIN_EMAIL = 'flavio@bokenano.ch'

async function checkAdminStatus() {
  console.log('🔍 Checking admin user status...')
  
  try {
    // Check auth users
    console.log('\n1️⃣ Checking authentication users...')
    const { data: users, error: usersError } = await supabase.auth.admin.listUsers()
    
    if (usersError) {
      console.error('❌ Error fetching users:', usersError)
      return
    }
    
    console.log(`📊 Total users in auth.users: ${users.users.length}`)
    
    const adminUser = users.users.find(u => u.email === ADMIN_EMAIL)
    
    if (!adminUser) {
      console.log('❌ Admin user not found in auth.users')
      return
    }
    
    console.log('✅ Admin user found in auth.users:')
    console.log(`   ID: ${adminUser.id}`)
    console.log(`   Email: ${adminUser.email}`)
    console.log(`   Created: ${adminUser.created_at}`)
    console.log(`   Email confirmed: ${adminUser.email_confirmed_at ? 'Yes' : 'No'}`)
    
    // Check user profiles
    console.log('\n2️⃣ Checking user profiles...')
    const { data: profiles, error: profilesError } = await supabase
      .from('user_profiles')
      .select('*')
    
    if (profilesError) {
      console.error('❌ Error fetching profiles:', profilesError)
    } else {
      console.log(`📊 Total profiles in user_profiles: ${profiles.length}`)
      
      const adminProfile = profiles.find(p => p.id === adminUser.id)
      
      if (adminProfile) {
        console.log('✅ Admin profile found:')
        console.log(`   Name: ${adminProfile.full_name}`)
        console.log(`   Role: ${adminProfile.role}`)
        console.log(`   Company: ${adminProfile.company}`)
        console.log(`   Active: ${adminProfile.is_active}`)
        console.log(`   Language: ${adminProfile.language_preference}`)
      } else {
        console.log('❌ Admin profile not found in user_profiles')
        
        // Try to create it manually
        console.log('\n3️⃣ Attempting to create admin profile...')
        
        const { data: newProfile, error: createError } = await supabase
          .from('user_profiles')
          .insert({
            id: adminUser.id,
            role: 'admin',
            full_name: 'Flavio Boschian',
            company: 'BOKE NANO AG',
            language_preference: 'en',
            is_active: true
          })
          .select()
        
        if (createError) {
          console.error('❌ Failed to create profile:', createError)
        } else {
          console.log('✅ Profile created successfully:', newProfile)
        }
      }
    }
    
    // Check admin settings
    console.log('\n4️⃣ Checking admin settings...')
    const { data: settings, error: settingsError } = await supabase
      .from('admin_settings')
      .select('*')
      .eq('user_id', adminUser.id)
      .single()
    
    if (settingsError) {
      if (settingsError.code === 'PGRST116') {
        console.log('❌ Admin settings not found')
      } else {
        console.error('❌ Error fetching admin settings:', settingsError)
      }
    } else {
      console.log('✅ Admin settings found:')
      console.log(`   Company: ${settings.company_name}`)
      console.log(`   Transport rate: CHF ${settings.transport_rate_per_km}/km`)
      console.log(`   Onboarded: ${settings.is_onboarded}`)
    }
    
    // Test login
    console.log('\n5️⃣ Testing login credentials...')
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: ADMIN_EMAIL,
      password: 'testpassword123'
    })
    
    if (loginError) {
      console.error('❌ Login failed:', loginError.message)
    } else {
      console.log('✅ Login successful!')
      console.log(`   Session expires: ${loginData.session?.expires_at}`)
      
      // Sign out
      await supabase.auth.signOut()
    }
    
  } catch (error) {
    console.error('❌ Unexpected error:', error)
  }
}

// Run the check
checkAdminStatus()
  .then(() => {
    console.log('\n🏁 Admin status check completed')
  })
  .catch(error => {
    console.error('💥 Check failed:', error)
    process.exit(1)
  })
