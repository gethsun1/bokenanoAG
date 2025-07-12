#!/usr/bin/env node

/**
 * Create Admin User Script
 * Creates the admin user account for BOKE NANO AG platform
 */

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

// Load environment variables
config()

const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing required environment variables:')
  console.error('   VITE_SUPABASE_URL:', !!SUPABASE_URL)
  console.error('   SUPABASE_SERVICE_ROLE_KEY:', !!SUPABASE_SERVICE_ROLE_KEY)
  process.exit(1)
}

// Create Supabase client with service role key (admin privileges)
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

const ADMIN_EMAIL = 'flavio@bokenano.ch'
const ADMIN_PASSWORD = 'testpassword123'
const ADMIN_NAME = 'Flavio Boschian'
const COMPANY_NAME = 'BOKE NANO AG'

async function createAdminUser() {
  console.log('🚀 Creating admin user for BOKE NANO AG platform...')
  console.log(`📧 Email: ${ADMIN_EMAIL}`)
  console.log(`🔑 Password: ${ADMIN_PASSWORD}`)
  
  try {
    // Step 1: Check if user already exists
    console.log('\n1️⃣ Checking if admin user already exists...')
    const { data: existingUsers } = await supabase.auth.admin.listUsers()
    const existingUser = existingUsers.users.find(u => u.email === ADMIN_EMAIL)
    
    if (existingUser) {
      console.log('⚠️  Admin user already exists!')
      console.log(`   User ID: ${existingUser.id}`)
      console.log(`   Created: ${existingUser.created_at}`)
      
      // Check if profile exists
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', existingUser.id)
        .single()
      
      if (profile) {
        console.log('✅ User profile already exists')
        console.log('🎉 Admin user is ready to use!')
        return true
      } else {
        console.log('⚠️  User exists but profile missing, creating profile...')
        return await createUserProfile(existingUser.id)
      }
    }
    
    // Step 2: Create new admin user
    console.log('\n2️⃣ Creating new admin user...')
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true, // Skip email confirmation
      user_metadata: {
        full_name: ADMIN_NAME,
        company: COMPANY_NAME,
        role: 'admin'
      }
    })
    
    if (authError) {
      console.error('❌ Failed to create admin user:', authError.message)
      return false
    }
    
    if (!authData.user) {
      console.error('❌ No user data returned')
      return false
    }
    
    console.log('✅ Admin user created successfully!')
    console.log(`   User ID: ${authData.user.id}`)
    console.log(`   Email: ${authData.user.email}`)
    
    // Step 3: Create user profile
    console.log('\n3️⃣ Creating user profile...')
    const profileSuccess = await createUserProfile(authData.user.id)
    
    if (!profileSuccess) {
      return false
    }
    
    // Step 4: Create admin settings
    console.log('\n4️⃣ Creating admin settings...')
    const settingsSuccess = await createAdminSettings(authData.user.id)
    
    if (!settingsSuccess) {
      return false
    }
    
    console.log('\n🎉 Admin user setup completed successfully!')
    console.log('\n📋 Login credentials:')
    console.log(`   Email: ${ADMIN_EMAIL}`)
    console.log(`   Password: ${ADMIN_PASSWORD}`)
    console.log('\n🌐 You can now login at: http://localhost:5173')
    
    return true
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message)
    return false
  }
}

async function createUserProfile(userId) {
  try {
    console.log('   Creating profile for user ID:', userId)

    const profileData = {
      id: userId,
      role: 'admin',
      full_name: ADMIN_NAME,
      company: COMPANY_NAME,
      language_preference: 'en',
      is_active: true
    }

    console.log('   Profile data:', JSON.stringify(profileData, null, 2))

    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .insert(profileData)
      .select()

    if (profileError) {
      console.error('❌ Failed to create user profile:', profileError)
      console.error('   Full error details:', JSON.stringify(profileError, null, 2))
      return false
    }

    // Check if we got data back
    if (!profile || profile.length === 0) {
      console.error('❌ No profile data returned, but no error either')

      // Try to fetch the profile to see if it was created
      const { data: existingProfile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (existingProfile) {
        console.log('✅ Profile was created successfully (found in database)')
        console.log(`   Name: ${existingProfile.full_name}`)
        console.log(`   Role: ${existingProfile.role}`)
        console.log(`   Company: ${existingProfile.company}`)
        return true
      } else {
        console.error('❌ Profile was not created')
        return false
      }
    }

    const createdProfile = profile[0] || profile

    console.log('✅ User profile created successfully!')
    console.log(`   Name: ${createdProfile.full_name}`)
    console.log(`   Role: ${createdProfile.role}`)
    console.log(`   Company: ${createdProfile.company}`)
    
    return true
    
  } catch (error) {
    console.error('❌ Error creating user profile:', error.message)
    return false
  }
}

async function createAdminSettings(userId) {
  try {
    const { data: settings, error: settingsError } = await supabase
      .from('admin_settings')
      .insert({
        user_id: userId,
        full_name: ADMIN_NAME,
        company_name: COMPANY_NAME,
        department: 'Inspection Services',
        email: ADMIN_EMAIL,
        base_address: 'Hauptstrasse 123',
        base_city: 'Zurich',
        base_zip_code: '8001',
        transport_rate_per_km: 0.70, // CHF per km
        language_preference: 'en',
        is_onboarded: true,
        admin_initials: 'FB',
        hourly_rate: 200.0,
        transport_hourly_rate: 150.0,
        invoice_prefix: 'FBO',
        payment_terms: '30 days',
        vat_rate: 7.7
      })
      .select()
      .single()
    
    if (settingsError) {
      console.error('❌ Failed to create admin settings:', settingsError)
      console.error('   Full error details:', JSON.stringify(settingsError, null, 2))
      return false
    }
    
    console.log('✅ Admin settings created successfully!')
    console.log(`   Transport rate: CHF ${settings.transport_rate_per_km}/km`)
    console.log(`   Hourly rate: CHF ${settings.hourly_rate}/hour`)
    console.log(`   Invoice prefix: ${settings.invoice_prefix}`)
    
    return true
    
  } catch (error) {
    console.error('❌ Error creating admin settings:', error.message)
    return false
  }
}

// Run the script
createAdminUser()
  .then(success => {
    if (success) {
      console.log('\n🚀 Ready to test the platform!')
      process.exit(0)
    } else {
      console.log('\n💥 Setup failed. Please check the errors above.')
      process.exit(1)
    }
  })
  .catch(error => {
    console.error('💥 Script execution failed:', error)
    process.exit(1)
  })
