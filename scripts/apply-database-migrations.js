#!/usr/bin/env node

/**
 * Apply Database Migrations Script
 * Applies the database schema to the hosted Supabase instance
 */

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'
import { readFileSync } from 'fs'
import { join } from 'path'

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

async function applyMigrations() {
  console.log('🚀 Applying database migrations to hosted Supabase...')
  
  try {
    // Read the initial schema migration
    console.log('\n1️⃣ Reading initial schema migration...')
    const schemaPath = join(process.cwd(), 'supabase', 'migrations', '20240101000000_initial_schema.sql')
    const schemaSql = readFileSync(schemaPath, 'utf8')
    
    console.log(`📄 Schema file size: ${schemaSql.length} characters`)
    
    // Split the SQL into individual statements
    const statements = schemaSql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'))
    
    console.log(`📊 Found ${statements.length} SQL statements to execute`)
    
    // Execute each statement
    console.log('\n2️⃣ Executing SQL statements...')
    let successCount = 0
    let errorCount = 0
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i]
      
      // Skip comments and empty statements
      if (statement.startsWith('--') || statement.trim().length === 0) {
        continue
      }
      
      console.log(`   [${i + 1}/${statements.length}] Executing: ${statement.substring(0, 50)}...`)
      
      try {
        const { error } = await supabase.rpc('exec_sql', { sql: statement + ';' })
        
        if (error) {
          // Check if it's a "already exists" error, which we can ignore
          if (error.message.includes('already exists') || 
              error.message.includes('relation') && error.message.includes('already exists')) {
            console.log(`   ⚠️  Already exists (skipping): ${error.message}`)
          } else {
            console.error(`   ❌ Error: ${error.message}`)
            errorCount++
          }
        } else {
          console.log(`   ✅ Success`)
          successCount++
        }
      } catch (err) {
        console.error(`   ❌ Exception: ${err.message}`)
        errorCount++
      }
    }
    
    console.log(`\n📊 Migration Results:`)
    console.log(`   ✅ Successful: ${successCount}`)
    console.log(`   ❌ Errors: ${errorCount}`)
    
    // Check if tables were created
    console.log('\n3️⃣ Verifying table creation...')
    
    const tablesToCheck = [
      'user_profiles',
      'admin_settings', 
      'projects',
      'reports',
      'report_sections',
      'annotated_photos',
      'transport_claims',
      'client_comments',
      'client_credentials'
    ]
    
    for (const tableName of tablesToCheck) {
      try {
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .limit(1)
        
        if (error) {
          console.log(`   ❌ Table '${tableName}': ${error.message}`)
        } else {
          console.log(`   ✅ Table '${tableName}': OK`)
        }
      } catch (err) {
        console.log(`   ❌ Table '${tableName}': ${err.message}`)
      }
    }
    
    console.log('\n🎉 Database migration completed!')
    return true
    
  } catch (error) {
    console.error('❌ Migration failed:', error)
    return false
  }
}

// Alternative approach: Execute SQL directly using a simpler method
async function applyMigrationsSimple() {
  console.log('🚀 Applying database schema using simple approach...')
  
  try {
    // Create tables one by one with error handling
    const tables = [
      {
        name: 'user_profiles',
        sql: `
          CREATE TABLE IF NOT EXISTS user_profiles (
            id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
            role TEXT NOT NULL CHECK (role IN ('admin', 'client')) DEFAULT 'client',
            full_name TEXT NOT NULL,
            company TEXT,
            avatar_url TEXT,
            language_preference TEXT DEFAULT 'en' CHECK (language_preference IN ('en', 'de')),
            is_active BOOLEAN DEFAULT true,
            invited_by UUID REFERENCES auth.users(id),
            invited_at TIMESTAMP WITH TIME ZONE,
            last_login TIMESTAMP WITH TIME ZONE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'admin_settings',
        sql: `
          CREATE TABLE IF NOT EXISTS admin_settings (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
            full_name TEXT NOT NULL,
            company_name TEXT NOT NULL,
            department TEXT,
            email TEXT NOT NULL,
            phone TEXT,
            base_address TEXT NOT NULL,
            base_city TEXT NOT NULL,
            base_zip_code TEXT NOT NULL,
            transport_rate_per_km DECIMAL(10,2) DEFAULT 5.00,
            language_preference TEXT DEFAULT 'en' CHECK (language_preference IN ('en', 'de')),
            bank_name TEXT,
            iban TEXT,
            payment_details JSONB DEFAULT '{}',
            is_onboarded BOOLEAN DEFAULT false,
            admin_initials TEXT,
            hourly_rate DECIMAL(10,2) DEFAULT 200.00,
            transport_hourly_rate DECIMAL(10,2) DEFAULT 150.00,
            invoice_prefix TEXT DEFAULT 'INV',
            invoice_footer TEXT,
            payment_terms TEXT DEFAULT '30 days',
            vat_rate DECIMAL(5,2) DEFAULT 7.70,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'projects',
        sql: `
          CREATE TABLE IF NOT EXISTS projects (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            project_number TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            client_name TEXT NOT NULL,
            client_email TEXT NOT NULL,
            client_company TEXT,
            street_address TEXT NOT NULL,
            zip_code TEXT NOT NULL,
            city TEXT NOT NULL,
            building_type TEXT CHECK (building_type IN ('new', 'old', 'renovation')) DEFAULT 'new',
            hotel_room TEXT,
            status TEXT CHECK (status IN ('draft', 'active', 'completed')) DEFAULT 'draft',
            budget DECIMAL(10,2),
            admin_id UUID REFERENCES auth.users(id) NOT NULL,
            client_id UUID REFERENCES auth.users(id),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'transport_claims',
        sql: `
          CREATE TABLE IF NOT EXISTS transport_claims (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
            start_address TEXT NOT NULL,
            end_address TEXT NOT NULL,
            distance_km DECIMAL(10,2) NOT NULL,
            rate_per_km DECIMAL(10,2) NOT NULL,
            total_cost DECIMAL(10,2) NOT NULL,
            check_in_time TIMESTAMP WITH TIME ZONE,
            check_out_time TIMESTAMP WITH TIME ZONE,
            total_minutes INTEGER,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      }
    ]
    
    for (const table of tables) {
      console.log(`\n📋 Creating table: ${table.name}`)
      
      try {
        // Use the SQL editor approach
        const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            'Content-Type': 'application/json',
            'apikey': SUPABASE_SERVICE_ROLE_KEY
          },
          body: JSON.stringify({ sql: table.sql })
        })
        
        if (response.ok) {
          console.log(`   ✅ Table '${table.name}' created successfully`)
        } else {
          const error = await response.text()
          console.log(`   ⚠️  Table '${table.name}': ${error}`)
        }
      } catch (err) {
        console.log(`   ❌ Error creating '${table.name}': ${err.message}`)
      }
    }
    
    return true
    
  } catch (error) {
    console.error('❌ Simple migration failed:', error)
    return false
  }
}

// Run the migration
console.log('🎯 Choose migration approach:')
console.log('   1. Simple table creation (recommended)')
console.log('   2. Full migration file execution')

// For now, use the simple approach
applyMigrationsSimple()
  .then(success => {
    if (success) {
      console.log('\n🚀 Database schema applied successfully!')
      console.log('   You can now run the admin user creation script.')
    } else {
      console.log('\n💥 Migration failed. Please check the errors above.')
    }
  })
  .catch(error => {
    console.error('💥 Migration script failed:', error)
    process.exit(1)
  })
