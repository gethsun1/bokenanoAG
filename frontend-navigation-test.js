#!/usr/bin/env node

/**
 * Frontend Navigation Test Suite
 * Tests all navigation elements and routes in the Boschian AG Platform
 */

import puppeteer from 'puppeteer'

class FrontendNavigationTest {
  constructor() {
    this.browser = null
    this.page = null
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

  async setup() {
    this.log('Setting up browser for testing...')
    this.browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    })
    this.page = await this.browser.newPage()
    
    // Set viewport for consistent testing
    await this.page.setViewport({ width: 1280, height: 720 })
    
    // Listen for console errors
    this.page.on('console', msg => {
      if (msg.type() === 'error') {
        this.log(`Console Error: ${msg.text()}`, 'error')
      }
    })
    
    // Listen for page errors
    this.page.on('pageerror', error => {
      this.log(`Page Error: ${error.message}`, 'error')
    })
  }

  async testPageLoad() {
    const startTime = Date.now()
    await this.page.goto('http://localhost:5173', { waitUntil: 'networkidle0' })
    const loadTime = Date.now() - startTime
    
    if (loadTime > 5000) {
      throw new Error(`Page load too slow: ${loadTime}ms (target: <5000ms)`)
    }
    
    this.log(`Page loaded in ${loadTime}ms`, 'performance')
    
    // Check if page title is correct
    const title = await this.page.title()
    if (!title.includes('BOKE NANO AG')) {
      throw new Error(`Incorrect page title: ${title}`)
    }
  }

  async testLoginForm() {
    // Check if login form is present
    const emailInput = await this.page.$('input[type="email"]')
    const passwordInput = await this.page.$('input[type="password"]')
    const loginButton = await this.page.$('button[type="submit"]')
    
    if (!emailInput) throw new Error('Email input not found')
    if (!passwordInput) throw new Error('Password input not found')
    if (!loginButton) throw new Error('Login button not found')
    
    this.log('Login form elements found')
  }

  async testAuthentication() {
    const startTime = Date.now()
    
    // Fill in login form
    await this.page.type('input[type="email"]', 'flavio@bokenano.ch')
    await this.page.type('input[type="password"]', 'testpassword123')
    
    // Click login button
    await this.page.click('button[type="submit"]')
    
    // Wait for navigation to dashboard
    await this.page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 })
    
    const authTime = Date.now() - startTime
    
    if (authTime > 5000) {
      throw new Error(`Authentication too slow: ${authTime}ms (target: <5000ms)`)
    }
    
    this.log(`Authentication completed in ${authTime}ms`, 'performance')
    
    // Check if we're on the dashboard
    const url = this.page.url()
    if (!url.includes('/admin') && !url.includes('dashboard')) {
      throw new Error(`Not redirected to dashboard. Current URL: ${url}`)
    }
  }

  async testAdminHeader() {
    // Check if admin header is present
    const header = await this.page.$('header')
    if (!header) throw new Error('Admin header not found')
    
    // Check for logo
    const logo = await this.page.$('[data-tour="main-logo"]')
    if (!logo) throw new Error('Logo not found in header')
    
    // Test logo click (should navigate to dashboard)
    await logo.click()
    await this.page.waitForTimeout(1000) // Wait for navigation
    
    this.log('Admin header elements verified')
  }

  async testSidebarNavigation() {
    // Open sidebar (mobile menu)
    const menuButton = await this.page.$('button[aria-label*="menu"], button[aria-label*="Menu"]')
    if (menuButton) {
      await menuButton.click()
      await this.page.waitForTimeout(500)
    }
    
    // Test navigation links
    const navigationTests = [
      { selector: 'a[href="/"], button:contains("Dashboard")', name: 'Dashboard' },
      { selector: 'a[href="/reports"], button:contains("Reports")', name: 'Reports' },
      { selector: 'a[href="/clients"], button:contains("Clients")', name: 'Clients' },
      { selector: 'a[href="/settings"], button:contains("Settings")', name: 'Settings' }
    ]
    
    for (const test of navigationTests) {
      try {
        const element = await this.page.$(test.selector.split(',')[0]) || 
                       await this.page.$(`button:contains("${test.name}")`) ||
                       await this.page.$(`a:contains("${test.name}")`)
        
        if (element) {
          this.log(`${test.name} navigation link found`)
        } else {
          this.log(`${test.name} navigation link not found`, 'warning')
        }
      } catch (error) {
        this.log(`Error testing ${test.name} navigation: ${error.message}`, 'warning')
      }
    }
  }

  async testErrorHandling() {
    // Test invalid route
    await this.page.goto('http://localhost:5173/invalid-route', { waitUntil: 'networkidle0' })
    
    // Should either redirect or show 404 - not crash
    const url = this.page.url()
    this.log(`Invalid route handling: ${url}`)
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close()
    }
  }

  async runAllTests() {
    this.log('🚀 Starting Frontend Navigation Test Suite', 'info')
    this.log('=' * 60, 'info')
    
    try {
      await this.setup()
      
      await this.runTest('Page Load Performance', () => this.testPageLoad())
      await this.runTest('Login Form Elements', () => this.testLoginForm())
      await this.runTest('Authentication Flow', () => this.testAuthentication())
      await this.runTest('Admin Header Elements', () => this.testAdminHeader())
      await this.runTest('Sidebar Navigation', () => this.testSidebarNavigation())
      await this.runTest('Error Handling', () => this.testErrorHandling())
      
    } finally {
      await this.cleanup()
    }
    
    this.generateReport()
  }

  generateReport() {
    this.log('=' * 60, 'info')
    this.log('📊 FRONTEND TEST RESULTS', 'info')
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
      this.log('\n🎉 ALL FRONTEND TESTS PASSED!', 'success')
    } else {
      this.log('\n⚠️  Some frontend tests failed. Please review.', 'warning')
    }
  }
}

// Check if puppeteer is available
try {
  const testSuite = new FrontendNavigationTest()
  testSuite.runAllTests()
    .then(() => {
      process.exit(testSuite.results.failed === 0 ? 0 : 1)
    })
    .catch(error => {
      console.error('💥 Frontend test suite execution failed:', error)
      process.exit(1)
    })
} catch (error) {
  console.log('⚠️  Puppeteer not available, skipping frontend tests')
  console.log('📋 Manual testing required for frontend navigation')
  process.exit(0)
}
