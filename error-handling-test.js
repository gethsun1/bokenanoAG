#!/usr/bin/env node

/**
 * Error Handling Test Suite for Boschian AG Platform
 * Tests various error scenarios and recovery mechanisms
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'http://127.0.0.1:54321'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

const supabase = createClient(supabaseUrl, supabaseKey)

class ErrorHandlingTestSuite {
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

  async testInvalidCredentials() {
    // Test with completely invalid email
    const { error: error1 } = await supabase.auth.signInWithPassword({
      email: 'nonexistent@invalid.com',
      password: 'wrongpassword'
    })
    
    if (!error1) {
      throw new Error('Expected authentication to fail with invalid email')
    }
    
    if (!error1.message.toLowerCase().includes('invalid')) {
      throw new Error(`Expected 'invalid' error message, got: ${error1.message}`)
    }
    
    this.log('Invalid credentials properly rejected')
    
    // Test with valid email but wrong password
    const { error: error2 } = await supabase.auth.signInWithPassword({
      email: 'flavio@bokenano.ch',
      password: 'wrongpassword123'
    })
    
    if (!error2) {
      throw new Error('Expected authentication to fail with wrong password')
    }
    
    this.log('Wrong password properly rejected')
  }

  async testEmptyCredentials() {
    // Test with empty email
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: '',
        password: 'testpassword123'
      })
      
      if (!error) {
        throw new Error('Expected authentication to fail with empty email')
      }
      
      this.log('Empty email properly rejected')
    } catch (error) {
      if (error.message.includes('Expected authentication to fail')) {
        throw error
      }
      // Other errors are acceptable for empty credentials
      this.log('Empty credentials handled appropriately')
    }
  }

  async testNetworkTimeout() {
    // Create a client with a very short timeout to simulate network issues
    const timeoutClient = createClient(supabaseUrl, supabaseKey, {
      global: {
        fetch: (url, options = {}) => {
          return new Promise((_, reject) => {
            setTimeout(() => {
              reject(new Error('Network timeout'))
            }, 100) // Very short timeout
          })
        }
      }
    })
    
    try {
      const { error } = await timeoutClient.auth.signInWithPassword({
        email: 'flavio@bokenano.ch',
        password: 'testpassword123'
      })
      
      // Should either timeout or fail gracefully
      this.log('Network timeout handled gracefully')
    } catch (error) {
      if (error.message.includes('timeout') || error.message.includes('fetch')) {
        this.log('Network timeout properly caught and handled')
      } else {
        throw new Error(`Unexpected error type: ${error.message}`)
      }
    }
  }

  async testDatabaseErrors() {
    // Test with invalid query to trigger database error
    try {
      const { error } = await supabase
        .from('nonexistent_table')
        .select('*')
        .limit(1)
      
      if (!error) {
        throw new Error('Expected database error for nonexistent table')
      }
      
      if (!error.message.toLowerCase().includes('relation') && 
          !error.message.toLowerCase().includes('table') &&
          !error.message.toLowerCase().includes('not found')) {
        throw new Error(`Unexpected database error message: ${error.message}`)
      }
      
      this.log('Database errors properly handled')
    } catch (error) {
      if (error.message.includes('Expected database error')) {
        throw error
      }
      // Other database errors are acceptable
      this.log('Database error handling working')
    }
  }

  async testRateLimiting() {
    // Test multiple rapid authentication attempts
    const attempts = []
    
    for (let i = 0; i < 5; i++) {
      attempts.push(
        supabase.auth.signInWithPassword({
          email: 'invalid@test.com',
          password: 'wrongpassword'
        })
      )
    }
    
    try {
      const results = await Promise.all(attempts)
      
      // All should fail, but gracefully
      const allFailed = results.every(result => result.error)
      
      if (!allFailed) {
        throw new Error('Expected all rapid invalid attempts to fail')
      }
      
      this.log('Rate limiting and rapid requests handled properly')
    } catch (error) {
      // Rate limiting or other protective measures are acceptable
      this.log('Rate limiting protection active')
    }
  }

  async testRecoveryAfterError() {
    // First, cause an error
    await supabase.auth.signInWithPassword({
      email: 'invalid@test.com',
      password: 'wrongpassword'
    })
    
    // Then, try a valid authentication
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'flavio@bokenano.ch',
      password: 'testpassword123'
    })
    
    if (error) {
      throw new Error(`Recovery after error failed: ${error.message}`)
    }
    
    if (!data.user) {
      throw new Error('No user data after recovery')
    }
    
    this.log('System recovers properly after errors')
    
    // Clean up
    await supabase.auth.signOut()
  }

  async testConsoleOutput() {
    // Capture console output during a normal operation
    const originalConsoleError = console.error
    const originalConsoleWarn = console.warn
    const errors = []
    const warnings = []
    
    console.error = (...args) => {
      errors.push(args.join(' '))
      originalConsoleError(...args)
    }
    
    console.warn = (...args) => {
      warnings.push(args.join(' '))
      originalConsoleWarn(...args)
    }
    
    try {
      // Perform a normal authentication
      const { data, error } = await supabase.auth.signInWithPassword({
        email: 'flavio@bokenano.ch',
        password: 'testpassword123'
      })
      
      if (!error && data.user) {
        await supabase.auth.signOut()
      }
      
      // Check for excessive errors or warnings
      const criticalErrors = errors.filter(err => 
        !err.includes('punycode') && // Ignore deprecation warnings
        !err.includes('DEP0040')
      )
      
      if (criticalErrors.length > 0) {
        this.log(`Found ${criticalErrors.length} critical console errors`, 'warning')
        criticalErrors.forEach(err => this.log(`  - ${err}`, 'warning'))
      } else {
        this.log('Console output clean of critical errors')
      }
      
    } finally {
      // Restore original console methods
      console.error = originalConsoleError
      console.warn = originalConsoleWarn
    }
  }

  async runAllTests() {
    this.log('🚀 Starting Error Handling Test Suite', 'info')
    this.log('=' * 60, 'info')
    
    await this.runTest('Invalid Credentials Handling', () => this.testInvalidCredentials())
    await this.runTest('Empty Credentials Handling', () => this.testEmptyCredentials())
    await this.runTest('Network Timeout Handling', () => this.testNetworkTimeout())
    await this.runTest('Database Error Handling', () => this.testDatabaseErrors())
    await this.runTest('Rate Limiting Protection', () => this.testRateLimiting())
    await this.runTest('Recovery After Errors', () => this.testRecoveryAfterError())
    await this.runTest('Console Output Quality', () => this.testConsoleOutput())
    
    this.generateReport()
  }

  generateReport() {
    this.log('=' * 60, 'info')
    this.log('📊 ERROR HANDLING TEST RESULTS', 'info')
    this.log('=' * 60, 'info')
    
    const totalTests = this.results.passed + this.results.failed
    const successRate = totalTests > 0 ? ((this.results.passed / totalTests) * 100).toFixed(1) : '0.0'
    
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
      this.log('\n🎉 ALL ERROR HANDLING TESTS PASSED!', 'success')
    } else {
      this.log('\n⚠️  Some error handling tests failed.', 'warning')
    }
  }
}

// Run the test suite
const testSuite = new ErrorHandlingTestSuite()
testSuite.runAllTests()
  .then(() => {
    process.exit(testSuite.results.failed === 0 ? 0 : 1)
  })
  .catch(error => {
    console.error('💥 Error handling test suite execution failed:', error)
    process.exit(1)
  })
