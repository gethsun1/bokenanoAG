#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabase = createClient(
  process.env.VITE_SUPABASE_URL, 
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function createAdminProfile() {
  try {
    // Get admin user ID
    const { data: users } = await supabase.auth.admin.listUsers()
    const adminUser = users.users.find(u => u.email === 'flavio@bokenano.ch')

    if (!adminUser) {
      console.log('❌ Admin user not found')
      return false
    }

    console.log('✅ Found admin user:', adminUser.id)

    // Insert profile directly
    const { data: profile, error } = await supabase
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
      .single()

    if (error) {
      console.error('❌ Profile error:', error.message)
      return false
    }

    console.log('✅ Admin profile created:', profile.full_name)
    return true

  } catch (error) {
    console.error('❌ Error:', error.message)
    return false
  }
}

createAdminProfile().then(success => {
  if (success) {
    console.log('🎉 Admin profile setup complete!')
  } else {
    console.log('💥 Admin profile setup failed!')
    process.exit(1)
  }
})
