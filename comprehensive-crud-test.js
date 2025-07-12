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

const supabase = createClient(supabaseUrl, supabaseKey)

class CRUDTester {
  constructor() {
    this.testResults = []
    this.adminUser = null
    this.clientUser = null
    this.testProject = null
    this.testReport = null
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
      this.log(`❌ ${testName} - FAILED: ${error.message}`, 'error')
    }
  }

  // Test authentication and get admin user
  async testAuthentication() {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'flavio@bokenano.ch',
      password: 'BokeNano2024!'
    })

    if (error) throw error
    if (!data.user) throw new Error('No user returned from authentication')

    this.adminUser = data.user
    this.log(`Authenticated as admin: ${data.user.email}`)
  }

  // Test client CRUD operations
  async testClientCRUD() {
    // CREATE: Add a new client
    const clientEmail = `test-client-${Date.now()}@example.com`
    const tempPassword = this.generatePassword()

    // Step 1: Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: clientEmail,
      password: tempPassword,
      options: {
        data: {
          full_name: 'Test Client User',
          company: 'Test Company Ltd'
        }
      }
    })

    if (authError) throw authError
    if (!authData.user) throw new Error('Failed to create client auth user')

    // Step 2: Create user profile
    const { error: profileError } = await supabase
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

    if (profileError) throw profileError

    this.clientUser = authData.user
    this.log(`Created client: ${clientEmail}`)

    // READ: Fetch the client
    const { data: clientData, error: readError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single()

    if (readError) throw readError
    if (!clientData) throw new Error('Failed to read client data')

    this.log(`Read client data: ${clientData.full_name}`)

    // UPDATE: Update client information
    const { error: updateError } = await supabase
      .from('user_profiles')
      .update({
        company: 'Updated Test Company Ltd',
        language_preference: 'de'
      })
      .eq('id', authData.user.id)

    if (updateError) throw updateError

    this.log(`Updated client: ${authData.user.id}`)

    // Verify update
    const { data: updatedData, error: verifyError } = await supabase
      .from('user_profiles')
      .select('company, language_preference')
      .eq('id', authData.user.id)
      .single()

    if (verifyError) throw verifyError
    if (updatedData.company !== 'Updated Test Company Ltd') {
      throw new Error('Client update verification failed')
    }

    this.log(`Verified client update`)
  }

  generatePassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'
    let password = ''
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return password
  }

  // Test project CRUD operations
  async testProjectCRUD() {
    if (!this.adminUser || !this.clientUser) {
      throw new Error('Admin and client users required for project testing')
    }

    // CREATE: Create a new project
    const projectData = {
      name: `Test Project ${Date.now()}`,
      client_name: 'Test Client User',
      client_email: this.clientUser.email,
      client_company: 'Test Company Ltd',
      street_address: 'Test Street 123',
      zip_code: '8001',
      city: 'Zurich',
      building_type: 'new',
      status: 'draft',
      budget: 5000.00,
      admin_id: this.adminUser.id,
      client_id: this.clientUser.id
    }

    // Generate project number
    const { data: projectNumber, error: numberError } = await supabase
      .rpc('generate_project_number')

    if (numberError) throw numberError

    const { data: createdProject, error: createError } = await supabase
      .from('projects')
      .insert({
        ...projectData,
        project_number: projectNumber
      })
      .select()
      .single()

    if (createError) throw createError
    if (!createdProject) throw new Error('Failed to create project')

    this.testProject = createdProject
    this.log(`Created project: ${createdProject.name} (${createdProject.project_number})`)

    // READ: Fetch the project
    const { data: readProject, error: readError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', createdProject.id)
      .single()

    if (readError) throw readError
    if (!readProject) throw new Error('Failed to read project')

    this.log(`Read project: ${readProject.name}`)

    // UPDATE: Update project status
    const { error: updateError } = await supabase
      .from('projects')
      .update({
        status: 'active',
        budget: 7500.00
      })
      .eq('id', createdProject.id)

    if (updateError) throw updateError

    this.log(`Updated project status to active`)

    // Verify update
    const { data: updatedProject, error: verifyError } = await supabase
      .from('projects')
      .select('status, budget')
      .eq('id', createdProject.id)
      .single()

    if (verifyError) throw verifyError
    if (updatedProject.status !== 'active' || updatedProject.budget !== 7500.00) {
      throw new Error('Project update verification failed')
    }

    this.log(`Verified project update`)
  }

  // Test report CRUD operations
  async testReportCRUD() {
    if (!this.testProject) {
      throw new Error('Test project required for report testing')
    }

    // CREATE: Create a new report
    const reportData = {
      project_id: this.testProject.id,
      title: `Test Report ${Date.now()}`,
      inspection_date: new Date().toISOString().split('T')[0],
      status: 'draft'
    }

    // Generate report number
    const { data: reportNumber, error: numberError } = await supabase
      .rpc('generate_report_number', { project_uuid: this.testProject.id })

    if (numberError) throw numberError

    const { data: createdReport, error: createError } = await supabase
      .from('reports')
      .insert({
        ...reportData,
        report_number: reportNumber
      })
      .select()
      .single()

    if (createError) throw createError
    if (!createdReport) throw new Error('Failed to create report')

    this.testReport = createdReport
    this.log(`Created report: ${createdReport.title} (${createdReport.report_number})`)

    // READ: Fetch the report
    const { data: readReport, error: readError } = await supabase
      .from('reports')
      .select('*')
      .eq('id', createdReport.id)
      .single()

    if (readError) throw readError
    if (!readReport) throw new Error('Failed to read report')

    this.log(`Read report: ${readReport.title}`)

    // UPDATE: Update report status
    const { error: updateError } = await supabase
      .from('reports')
      .update({
        status: 'finalized',
        finalized_at: new Date().toISOString()
      })
      .eq('id', createdReport.id)

    if (updateError) throw updateError

    this.log(`Updated report status to finalized`)

    // Verify update
    const { data: updatedReport, error: verifyError } = await supabase
      .from('reports')
      .select('status, finalized_at')
      .eq('id', createdReport.id)
      .single()

    if (verifyError) throw verifyError
    if (updatedReport.status !== 'finalized' || !updatedReport.finalized_at) {
      throw new Error('Report update verification failed')
    }

    this.log(`Verified report update`)
  }

  async runAllTests() {
    this.log('🚀 Starting Comprehensive CRUD Test Suite', 'info')
    this.log('=' * 60, 'info')

    await this.runTest('Authentication', () => this.testAuthentication())
    await this.runTest('Client CRUD Operations', () => this.testClientCRUD())
    await this.runTest('Project CRUD Operations', () => this.testProjectCRUD())
    await this.runTest('Report CRUD Operations', () => this.testReportCRUD())

    this.generateReport()
  }

  generateReport() {
    this.log('\n📊 CRUD Test Results Summary', 'info')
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
    
    if (failed > 0) {
      process.exit(1)
    }
  }
}

// Run the tests
const tester = new CRUDTester()
tester.runAllTests().catch(error => {
  console.error('❌ Test suite failed:', error)
  process.exit(1)
})
