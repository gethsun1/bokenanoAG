#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing Supabase environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey)

class CRUDAuditor {
  constructor() {
    this.testResults = []
    this.adminUser = null
    this.clientUser = null
    this.testProject = null
    this.testReport = null
    this.errors = []
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString()
    const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : type === 'warning' ? '⚠️' : 'ℹ️'
    console.log(`${prefix} [${timestamp}] ${message}`)
  }

  async runTest(testName, testFunction) {
    try {
      this.log(`Running: ${testName}`, 'info')
      const startTime = Date.now()
      await testFunction()
      const duration = Date.now() - startTime
      this.testResults.push({ name: testName, status: 'PASSED', duration })
      this.log(`✅ ${testName} - PASSED (${duration}ms)`, 'success')
    } catch (error) {
      this.testResults.push({ name: testName, status: 'FAILED', error: error.message })
      this.errors.push({ test: testName, error: error.message })
      this.log(`❌ ${testName} - FAILED: ${error.message}`, 'error')
    }
  }

  // Test 1: Database Connectivity & Schema Verification
  async testDatabaseConnectivity() {
    // Test basic connectivity
    const { data, error } = await supabase
      .from('user_profiles')
      .select('count')
      .limit(1)

    if (error) throw new Error(`Database connection failed: ${error.message}`)

    // Verify all required tables exist
    const requiredTables = [
      'user_profiles', 'admin_settings', 'projects', 'reports', 
      'report_sections', 'annotated_photos', 'transport_claims', 
      'client_comments', 'client_credentials'
    ]

    for (const table of requiredTables) {
      const { error: tableError } = await supabase
        .from(table)
        .select('*')
        .limit(1)

      if (tableError) {
        throw new Error(`Table ${table} not accessible: ${tableError.message}`)
      }
    }

    this.log(`All ${requiredTables.length} required tables verified`)
  }

  // Test 2: Authentication & Admin Setup
  async testAuthenticationSetup() {
    // Check if admin user exists
    const { data: adminProfiles, error: adminError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('role', 'admin')
      .limit(1)

    if (adminError) throw new Error(`Admin profile query failed: ${adminError.message}`)
    if (!adminProfiles || adminProfiles.length === 0) {
      throw new Error('No admin profile found')
    }

    this.adminUser = adminProfiles[0]
    this.log(`Admin user verified: ${this.adminUser.full_name}`)

    // Verify admin settings exist
    const { data: adminSettings, error: settingsError } = await supabase
      .from('admin_settings')
      .select('*')
      .eq('user_id', this.adminUser.id)
      .single()

    if (settingsError) {
      this.log(`Admin settings missing, will create: ${settingsError.message}`, 'warning')
      
      // Create admin settings
      const { error: createError } = await supabase
        .from('admin_settings')
        .insert({
          user_id: this.adminUser.id,
          full_name: this.adminUser.full_name,
          company_name: this.adminUser.company || 'BOKE NANO AG',
          department: 'Inspection Services',
          email: 'flavio@bokenano.ch',
          base_address: 'Hauptstrasse 123',
          base_city: 'Zurich',
          base_zip_code: '8001',
          transport_rate_per_km: 5.0,
          language_preference: 'en',
          is_onboarded: true,
          admin_initials: 'FB',
          hourly_rate: 200.0,
          transport_hourly_rate: 150.0,
          invoice_prefix: 'BOKE',
          payment_terms: '30 days',
          vat_rate: 7.7
        })

      if (createError) throw new Error(`Failed to create admin settings: ${createError.message}`)
      this.log('Admin settings created successfully')
    } else {
      this.log('Admin settings verified')
    }
  }

  // Test 3: Client CRUD Operations
  async testClientCRUD() {
    const clientEmail = `test-client-${Date.now()}@example.com`
    const tempPassword = this.generatePassword()

    // CREATE: Create client user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: clientEmail,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        full_name: 'Test Client User',
        company: 'Test Company Ltd'
      }
    })

    if (authError) throw new Error(`Client auth creation failed: ${authError.message}`)
    if (!authData.user) throw new Error('No user returned from auth creation')

    // Create user profile
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        id: authData.user.id,
        role: 'client',
        full_name: 'Test Client User',
        company: 'Test Company Ltd',
        language_preference: 'en',
        is_active: true,
        invited_by: this.adminUser.id,
        invited_at: new Date().toISOString()
      })
      .select()
      .single()

    if (profileError) throw new Error(`Client profile creation failed: ${profileError.message}`)

    this.clientUser = { ...authData.user, profile }
    this.log(`Client created: ${clientEmail}`)

    // READ: Fetch the client
    const { data: readClient, error: readError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single()

    if (readError) throw new Error(`Client read failed: ${readError.message}`)
    if (!readClient) throw new Error('Client not found after creation')

    // UPDATE: Update client information
    const { error: updateError } = await supabase
      .from('user_profiles')
      .update({
        company: 'Updated Test Company Ltd',
        language_preference: 'de'
      })
      .eq('id', authData.user.id)

    if (updateError) throw new Error(`Client update failed: ${updateError.message}`)

    // Verify update
    const { data: updatedClient, error: verifyError } = await supabase
      .from('user_profiles')
      .select('company, language_preference')
      .eq('id', authData.user.id)
      .single()

    if (verifyError) throw new Error(`Client update verification failed: ${verifyError.message}`)
    if (updatedClient.company !== 'Updated Test Company Ltd') {
      throw new Error('Client update not persisted correctly')
    }

    this.log('Client CRUD operations verified')
  }

  generatePassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'
    let password = ''
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return password
  }

  async runAllTests() {
    this.log('🚀 Starting Comprehensive CRUD Audit for Digital Ocean Deployment', 'info')
    this.log('=' * 70, 'info')
    
    await this.runTest('Database Connectivity & Schema', () => this.testDatabaseConnectivity())
    await this.runTest('Authentication & Admin Setup', () => this.testAuthenticationSetup())
    await this.runTest('Client CRUD Operations', () => this.testClientCRUD())
    
    this.generateReport()
  }

  generateReport() {
    this.log('\n📊 CRUD Audit Results Summary', 'info')
    this.log('=' * 50, 'info')
    
    const passed = this.testResults.filter(r => r.status === 'PASSED').length
    const failed = this.testResults.filter(r => r.status === 'FAILED').length
    
    this.testResults.forEach(result => {
      const status = result.status === 'PASSED' ? '✅' : '❌'
      const duration = result.duration ? ` (${result.duration}ms)` : ''
      this.log(`${status} ${result.name}${duration}`)
      if (result.error) {
        this.log(`   Error: ${result.error}`, 'error')
      }
    })
    
    this.log(`\n📈 Summary: ${passed} passed, ${failed} failed`, passed === this.testResults.length ? 'success' : 'error')
    
    if (this.errors.length > 0) {
      this.log('\n🔧 Issues to Fix:', 'warning')
      this.errors.forEach(error => {
        this.log(`   ${error.test}: ${error.error}`, 'warning')
      })
    }
    
    return failed === 0
  }
}

// Run the audit
const auditor = new CRUDAuditor()
auditor.runAllTests().then(success => {
  if (!success) {
    process.exit(1)
  }
}).catch(error => {
  console.error('❌ Audit failed:', error)
  process.exit(1)
})
