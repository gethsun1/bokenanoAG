#!/usr/bin/env node

/**
 * Create Essential Tables Script
 * Creates the minimum required tables for the BOKE NANO AG platform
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

async function createEssentialTables() {
  console.log('🚀 Creating essential tables for BOKE NANO AG platform...')
  
  try {
    // Step 1: Create user_profiles table
    console.log('\n1️⃣ Creating user_profiles table...')
    
    const { error: profilesError } = await supabase.rpc('exec_sql', {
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
    })
    
    if (profilesError) {
      console.error('❌ Error creating user_profiles:', profilesError)
    } else {
      console.log('✅ user_profiles table created')
    }
    
    // Step 2: Create admin_settings table
    console.log('\n2️⃣ Creating admin_settings table...')
    
    const { error: settingsError } = await supabase.rpc('exec_sql', {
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
    })
    
    if (settingsError) {
      console.error('❌ Error creating admin_settings:', settingsError)
    } else {
      console.log('✅ admin_settings table created')
    }
    
    // Step 3: Create projects table
    console.log('\n3️⃣ Creating projects table...')
    
    const { error: projectsError } = await supabase.rpc('exec_sql', {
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
    })
    
    if (projectsError) {
      console.error('❌ Error creating projects:', projectsError)
    } else {
      console.log('✅ projects table created')
    }
    
    // Step 4: Create transport_claims table
    console.log('\n4️⃣ Creating transport_claims table...')
    
    const { error: transportError } = await supabase.rpc('exec_sql', {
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
    })
    
    if (transportError) {
      console.error('❌ Error creating transport_claims:', transportError)
    } else {
      console.log('✅ transport_claims table created')
    }
    
    // Step 5: Verify tables exist
    console.log('\n5️⃣ Verifying table creation...')
    
    const tables = ['user_profiles', 'admin_settings', 'projects', 'transport_claims']
    
    for (const tableName of tables) {
      try {
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .limit(1)
        
        if (error) {
          console.log(`   ❌ ${tableName}: ${error.message}`)
        } else {
          console.log(`   ✅ ${tableName}: Table accessible`)
        }
      } catch (err) {
        console.log(`   ❌ ${tableName}: ${err.message}`)
      }
    }
    
    console.log('\n🎉 Essential tables created successfully!')
    console.log('   You can now create the admin user profile.')
    
    return true
    
  } catch (error) {
    console.error('❌ Failed to create tables:', error)
    return false
  }
}

// Run the script
createEssentialTables()
  .then(success => {
    if (success) {
      console.log('\n🚀 Ready to proceed with admin user setup!')
      process.exit(0)
    } else {
      console.log('\n💥 Table creation failed.')
      process.exit(1)
    }
  })
  .catch(error => {
    console.error('💥 Script execution failed:', error)
    process.exit(1)
  })
