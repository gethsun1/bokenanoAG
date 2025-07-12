// Create admin settings for Flavio
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'http://127.0.0.1:54321'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

const supabase = createClient(supabaseUrl, supabaseKey)

async function createAdminSettings() {
  console.log('🔧 Creating admin settings for Flavio...')
  
  try {
    // First, sign in to get proper authentication
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'flavio@bokenano.ch',
      password: 'testpassword123'
    })

    if (authError) {
      console.error('❌ Authentication failed:', authError)
      return false
    }

    console.log('✅ Authenticated as:', authData.user.email)

    // Create admin settings
    const { data: adminSettings, error: createError } = await supabase
      .from('admin_settings')
      .insert({
        user_id: authData.user.id,
        full_name: 'Flavio Boschian',
        company_name: 'BOKE NANO AG',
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
      .select()
      .single()

    if (createError) {
      console.error('❌ Failed to create admin settings:', createError)
      return false
    }

    console.log('✅ Admin settings created successfully!')
    console.log('Settings ID:', adminSettings.id)
    console.log('Company:', adminSettings.company_name)
    console.log('Is onboarded:', adminSettings.is_onboarded)

    // Sign out
    await supabase.auth.signOut()
    console.log('✅ Signed out')

    return true

  } catch (error) {
    console.error('❌ Error:', error)
    return false
  }
}

createAdminSettings().then(success => {
  if (success) {
    console.log('\n🎉 Admin settings created successfully!')
    console.log('Flavio can now log in and access the full platform.')
  } else {
    console.log('\n💥 Failed to create admin settings!')
  }
  process.exit(success ? 0 : 1)
})
