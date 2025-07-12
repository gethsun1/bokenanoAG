#!/usr/bin/env node

/**
 * Test user creation directly to isolate the issue
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // Use service role key for admin operations
);

async function testUserCreation() {
  console.log('🧪 Testing user creation directly...');
  
  const testEmail = 'test-user-' + Date.now() + '@example.com';
  const testPassword = 'TestPassword123!';
  
  try {
    console.log(`📧 Creating user: ${testEmail}`);
    
    // Test 1: Create user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: testEmail,
      password: testPassword,
      email_confirm: true,
      user_metadata: {
        full_name: 'Test User',
        company: 'Test Company',
        role: 'client'
      }
    });
    
    if (authError) {
      console.error('❌ Error creating user:', authError);
      return;
    }
    
    console.log('✅ User created successfully');
    console.log('   User ID:', authData.user.id);
    console.log('   Email:', authData.user.email);
    
    // Test 2: Create user profile
    const { error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        id: authData.user.id,
        full_name: 'Test User',
        company: 'Test Company',
        role: 'client',
        created_at: new Date().toISOString()
      });
      
    if (profileError) {
      console.error('❌ Error creating user profile:', profileError);
      return;
    }
    
    console.log('✅ User profile created successfully');
    
    // Test 3: Update project to link user
    const projectId = 'bedfe31b-2efb-48ce-bc38-8d2b7272e455';
    
    const { error: linkError } = await supabase
      .from('projects')
      .update({
        client_id: authData.user.id
      })
      .eq('id', projectId);
      
    if (linkError) {
      console.error('❌ Error linking user to project:', linkError);
      return;
    }
    
    console.log('✅ User linked to project successfully');
    
    // Test 4: Verify the link
    const { data: project, error: verifyError } = await supabase
      .from('projects')
      .select('id, name, client_id')
      .eq('id', projectId)
      .single();
      
    if (verifyError) {
      console.error('❌ Error verifying project link:', verifyError);
      return;
    }
    
    console.log('✅ Project link verified');
    console.log('   Project ID:', project.id);
    console.log('   Project Name:', project.name);
    console.log('   Client ID:', project.client_id);
    
    console.log('\n🎉 All tests passed! User creation and linking works correctly.');
    console.log('\n📧 Now testing email sending...');
    
    // Test 5: Test email sending (mock mode)
    console.log('📧 Email would be sent to:', testEmail);
    console.log('🔐 Password would be:', testPassword);
    console.log('📋 Project:', project.name);
    
    return {
      userId: authData.user.id,
      email: testEmail,
      password: testPassword,
      projectName: project.name
    };
    
  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

// Run if called directly
if (require.main === module) {
  testUserCreation()
    .then(result => {
      if (result) {
        console.log('\n✅ Test completed successfully!');
        console.log('The issue is likely in the email sending part of the edge function.');
        process.exit(0);
      } else {
        console.log('\n❌ Test failed!');
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('❌ Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { testUserCreation };
