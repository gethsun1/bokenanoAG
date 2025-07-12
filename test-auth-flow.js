// Test authentication flow specifically
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'http://127.0.0.1:54321'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

const supabase = createClient(supabaseUrl, supabaseKey)

async function testAuthFlow() {
  console.log('🔐 Testing complete authentication flow...')
  
  try {
    // Test 1: Sign in with Flavio's account
    console.log('\n1. Testing sign in with flavio@bokenano.ch...')
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'flavio@bokenano.ch',
      password: 'testpassword123'
    })

    if (authError) {
      console.error('❌ Authentication failed:', authError)
      console.error('Error details:', {
        message: authError.message,
        status: authError.status,
        code: authError.code
      })
      return false
    }

    console.log('✅ Authentication successful!')
    console.log('User ID:', authData.user?.id)
    console.log('User email:', authData.user?.email)

    // Test 2: Fetch user profile (this is what the app does after login)
    console.log('\n2. Testing user profile fetch...')
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single()

    if (profileError) {
      console.error('❌ Profile fetch failed:', profileError)
      if (profileError.code === 'PGRST116') {
        console.log('Profile does not exist - this would trigger profile creation in the app')
      }
    } else {
      console.log('✅ Profile fetched successfully!')
      console.log('Profile role:', profile.role)
      console.log('Profile name:', profile.full_name)
    }

    // Test 3: Test admin settings fetch (for admin users)
    if (profile?.role === 'admin') {
      console.log('\n3. Testing admin settings fetch...')
      const { data: adminSettings, error: adminError } = await supabase
        .from('admin_settings')
        .select('*')
        .eq('user_id', authData.user.id)
        .single()

      if (adminError) {
        console.error('❌ Admin settings fetch failed:', adminError)
        if (adminError.code === 'PGRST116') {
          console.log('Admin settings do not exist - this would trigger onboarding in the app')
        }
      } else {
        console.log('✅ Admin settings fetched successfully!')
        console.log('Company:', adminSettings.company_name)
        console.log('Is onboarded:', adminSettings.is_onboarded)
      }
    }

    // Test 4: Sign out
    console.log('\n4. Testing sign out...')
    const { error: signOutError } = await supabase.auth.signOut()
    
    if (signOutError) {
      console.error('❌ Sign out failed:', signOutError)
      return false
    }

    console.log('✅ Sign out successful!')
    return true

  } catch (error) {
    console.error('❌ Test failed with error:', error)
    return false
  }
}

testAuthFlow().then(success => {
  if (success) {
    console.log('\n🎉 All authentication flow tests passed!')
    console.log('The React app should now work correctly.')
  } else {
    console.log('\n💥 Authentication flow tests failed!')
    console.log('There may still be issues with the authentication setup.')
  }
  process.exit(success ? 0 : 1)
})
