#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY)

async function quickTest() {
  console.log('🚀 Quick CRUD Test for Digital Ocean Deployment')
  console.log('=' * 50)

  try {
    // Test 1: Check database connectivity
    console.log('📡 Testing database connectivity...')
    const { data, error } = await supabase
      .from('user_profiles')
      .select('count')
      .limit(1)

    if (error) {
      console.error('❌ Database connection failed:', error.message)
      return false
    }
    console.log('✅ Database connected successfully')

    // Test 2: Check admin account exists
    console.log('👤 Checking admin account...')
    const { data: adminData, error: adminError } = await supabase
      .from('user_profiles')
      .select('id, full_name, role')
      .eq('role', 'admin')
      .limit(1)

    if (adminError || !adminData || adminData.length === 0) {
      console.error('❌ No admin account found')
      return false
    }
    console.log(`✅ Admin account found: ${adminData[0].full_name}`)

    // Test 3: Test project creation
    console.log('📋 Testing project creation...')
    const testProject = {
      name: `Quick Test Project ${Date.now()}`,
      client_name: 'Test Client',
      client_email: 'test@example.com',
      street_address: 'Test Street 123',
      zip_code: '8001',
      city: 'Zurich',
      building_type: 'new',
      admin_id: adminData[0].id,
      status: 'draft'
    }

    // Generate project number
    const { data: projectNumber, error: numberError } = await supabase
      .rpc('generate_project_number')

    if (numberError) {
      console.error('❌ Project number generation failed:', numberError.message)
      return false
    }

    const { data: createdProject, error: createError } = await supabase
      .from('projects')
      .insert({
        ...testProject,
        project_number: projectNumber
      })
      .select()
      .single()

    if (createError) {
      console.error('❌ Project creation failed:', createError.message)
      return false
    }
    console.log(`✅ Project created: ${createdProject.project_number}`)

    // Test 4: Test project read
    console.log('📖 Testing project read...')
    const { data: readProject, error: readError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', createdProject.id)
      .single()

    if (readError) {
      console.error('❌ Project read failed:', readError.message)
      return false
    }
    console.log(`✅ Project read successful: ${readProject.name}`)

    // Test 5: Test project update
    console.log('✏️ Testing project update...')
    const { error: updateError } = await supabase
      .from('projects')
      .update({ status: 'active' })
      .eq('id', createdProject.id)

    if (updateError) {
      console.error('❌ Project update failed:', updateError.message)
      return false
    }
    console.log('✅ Project updated successfully')

    // Test 6: Test project delete (cleanup)
    console.log('🗑️ Cleaning up test project...')
    const { error: deleteError } = await supabase
      .from('projects')
      .delete()
      .eq('id', createdProject.id)

    if (deleteError) {
      console.error('❌ Project deletion failed:', deleteError.message)
      return false
    }
    console.log('✅ Test project cleaned up')

    console.log('\n🎉 ALL CRUD OPERATIONS WORKING PERFECTLY!')
    console.log('✅ Ready for Digital Ocean deployment')
    return true

  } catch (error) {
    console.error('❌ Test failed:', error.message)
    return false
  }
}

// Run the test
quickTest().then(success => {
  if (!success) {
    process.exit(1)
  }
}).catch(error => {
  console.error('❌ Test suite failed:', error)
  process.exit(1)
})
