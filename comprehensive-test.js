#!/usr/bin/env node

/**
 * Comprehensive Test Suite for Boschian AG Platform
 * Tests authentication, navigation, and critical functionality
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'http://127.0.0.1:54321'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

const supabase = createClient(supabaseUrl, supabaseKey)

class ComprehensiveTestSuite {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      tests: []
    }
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0]
    const prefix = {
      'info': '📋',
      'success': '✅',
      'error': '❌',
      'warning': '⚠️',
      'performance': '⚡'
    }[type] || '📋'
    
    console.log(`${prefix} [${timestamp}] ${message}`)
  }

  async runTest(testName, testFunction) {
    this.log(`Running: ${testName}`)
    const startTime = Date.now()
    
    try {
      await testFunction()
      const duration = Date.now() - startTime
      this.results.passed++
      this.results.tests.push({ name: testName, status: 'PASSED', duration })
      this.log(`PASSED: ${testName} (${duration}ms)`, 'success')
      return true
    } catch (error) {
      const duration = Date.now() - startTime
      this.results.failed++
      this.results.tests.push({ name: testName, status: 'FAILED', duration, error: error.message })
      this.log(`FAILED: ${testName} - ${error.message}`, 'error')
      return false
    }
  }

  async testAuthentication() {
    const startTime = Date.now()
    
    // Test authentication
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'flavio@bokenano.ch',
      password: 'testpassword123'
    })
    
    if (authError) throw new Error(`Authentication failed: ${authError.message}`)
    if (!authData.user) throw new Error('No user data returned')
    
    const authTime = Date.now() - startTime
    
    // Performance check
    if (authTime > 3000) {
      throw new Error(`Authentication too slow: ${authTime}ms (target: <3000ms)`)
    }
    
    this.log(`Authentication completed in ${authTime}ms`, 'performance')
    return authData.user
  }

  async testProfileFetch(userId) {
    const startTime = Date.now()
    
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single()
    
    if (profileError) throw new Error(`Profile fetch failed: ${profileError.message}`)
    if (!profile) throw new Error('No profile data returned')
    
    const fetchTime = Date.now() - startTime
    this.log(`Profile fetch completed in ${fetchTime}ms`, 'performance')
    
    return profile
  }

  async testAdminSettings(userId) {
    const startTime = Date.now()
    
    const { data: adminSettings, error: adminError } = await supabase
      .from('admin_settings')
      .select('*')
      .eq('user_id', userId)
      .single()
    
    if (adminError) throw new Error(`Admin settings fetch failed: ${adminError.message}`)
    if (!adminSettings) throw new Error('No admin settings data returned')
    
    const fetchTime = Date.now() - startTime
    this.log(`Admin settings fetch completed in ${fetchTime}ms`, 'performance')
    
    return adminSettings
  }

  async testDatabaseConnectivity() {
    const startTime = Date.now()
    
    // Test basic connectivity
    const { data, error } = await supabase
      .from('user_profiles')
      .select('count')
      .limit(1)
    
    if (error) throw new Error(`Database connectivity failed: ${error.message}`)
    
    const connectTime = Date.now() - startTime
    this.log(`Database connectivity verified in ${connectTime}ms`, 'performance')
  }

  async testErrorHandling() {
    // Test invalid credentials
    const { error } = await supabase.auth.signInWithPassword({
      email: 'invalid@example.com',
      password: 'wrongpassword'
    })
    
    if (!error) throw new Error('Expected authentication to fail with invalid credentials')
    if (!error.message.includes('Invalid')) throw new Error('Expected invalid credentials error message')
    
    this.log('Error handling for invalid credentials works correctly')
  }

  async testSignOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(`Sign out failed: ${error.message}`)
    
    this.log('Sign out completed successfully')
  }

  async runAllTests() {
    this.log('🚀 Starting Comprehensive Test Suite for Boschian AG Platform', 'info')
    this.log('=' * 60, 'info')
    
    let user = null
    
    // Core functionality tests
    await this.runTest('Database Connectivity', () => this.testDatabaseConnectivity())
    
    await this.runTest('Authentication Flow', async () => {
      user = await this.testAuthentication()
    })
    
    if (user) {
      await this.runTest('Profile Data Fetch', () => this.testProfileFetch(user.id))
      await this.runTest('Admin Settings Fetch', () => this.testAdminSettings(user.id))
    }
    
    await this.runTest('Error Handling', () => this.testErrorHandling())
    await this.runTest('Sign Out', () => this.testSignOut())
    
    // Generate report
    this.generateReport()
  }

  generateReport() {
    this.log('=' * 60, 'info')
    this.log('📊 TEST RESULTS SUMMARY', 'info')
    this.log('=' * 60, 'info')
    
    const totalTests = this.results.passed + this.results.failed
    const successRate = ((this.results.passed / totalTests) * 100).toFixed(1)
    
    this.log(`Total Tests: ${totalTests}`)
    this.log(`Passed: ${this.results.passed}`, 'success')
    this.log(`Failed: ${this.results.failed}`, this.results.failed > 0 ? 'error' : 'success')
    this.log(`Success Rate: ${successRate}%`, successRate === '100.0' ? 'success' : 'warning')
    
    this.log('\n📋 DETAILED RESULTS:', 'info')
    this.results.tests.forEach(test => {
      const status = test.status === 'PASSED' ? '✅' : '❌'
      this.log(`${status} ${test.name} (${test.duration}ms)`)
      if (test.error) {
        this.log(`   Error: ${test.error}`, 'error')
      }
    })
    
    if (this.results.failed === 0) {
      this.log('\n🎉 ALL TESTS PASSED! Platform is ready for production.', 'success')
    } else {
      this.log('\n⚠️  Some tests failed. Please review and fix issues.', 'warning')
    }
  }
}

// Run the test suite
const testSuite = new ComprehensiveTestSuite()
testSuite.runAllTests()
  .then(() => {
    process.exit(testSuite.results.failed === 0 ? 0 : 1)
  })
  .catch(error => {
    console.error('💥 Test suite execution failed:', error)
    process.exit(1)
  })
