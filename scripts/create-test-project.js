#!/usr/bin/env node

/**
 * Create a test project for email testing
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // Use service role key for admin operations
);

async function createTestProject() {
  console.log('🏗️  Creating test project for email testing...');
  
  try {
    // First, let's check if we have an admin user
    const { data: adminUsers, error: adminError } = await supabase
      .from('user_profiles')
      .select('id, full_name, role')
      .eq('role', 'admin')
      .limit(1);
      
    if (adminError) {
      console.error('❌ Error checking admin users:', adminError);
      return;
    }
    
    let adminId;
    if (adminUsers && adminUsers.length > 0) {
      adminId = adminUsers[0].id;
      console.log(`✅ Found admin user: ${adminUsers[0].full_name}`);
    } else {
      console.log('⚠️  No admin user found. Creating a test admin...');
      
      // Create a test admin user
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: 'admin@boke-nano.dev',
        password: 'TestAdmin123!',
        email_confirm: true,
        user_metadata: {
          full_name: 'Test Admin',
          role: 'admin'
        }
      });
      
      if (authError) {
        console.error('❌ Error creating admin user:', authError);
        return;
      }
      
      adminId = authData.user.id;
      
      // Create admin profile
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert({
          id: adminId,
          full_name: 'Test Admin',
          role: 'admin'
        });
        
      if (profileError) {
        console.error('❌ Error creating admin profile:', profileError);
        return;
      }
      
      console.log('✅ Test admin user created');
    }
    
    // Generate project number
    const { data: projectNumber, error: numberError } = await supabase
      .rpc('generate_project_number');
      
    if (numberError) {
      console.error('❌ Error generating project number:', numberError);
      return;
    }
    
    console.log(`📋 Generated project number: ${projectNumber}`);
    
    // Create test project
    const testProjectData = {
      project_number: projectNumber,
      name: 'Email Test Project - Building Inspection',
      client_name: 'Test Client Company',
      client_email: 'testclient@example.com',
      client_company: 'Test Construction Ltd',
      street_address: 'Musterstrasse 123',
      zip_code: '8001',
      city: 'Zürich',
      building_type: 'new',
      hotel_room: null,
      status: 'draft',
      budget: 5000.00,
      admin_id: adminId,
      client_id: null // Will be set when we invite the client
    };
    
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .insert(testProjectData)
      .select()
      .single();
      
    if (projectError) {
      console.error('❌ Error creating project:', projectError);
      return;
    }
    
    console.log('✅ Test project created successfully!');
    console.log('📋 Project Details:');
    console.log(`   ID: ${project.id}`);
    console.log(`   Number: ${project.project_number}`);
    console.log(`   Name: ${project.name}`);
    console.log(`   Client: ${project.client_name}`);
    console.log(`   Location: ${project.street_address}, ${project.zip_code} ${project.city}`);
    
    return project;
    
  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

// Run if called directly
if (require.main === module) {
  createTestProject()
    .then(project => {
      if (project) {
        console.log('\n🎉 Test project ready for email testing!');
        console.log(`\n📧 You can now test email invitations using project ID: ${project.id}`);
        process.exit(0);
      } else {
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('❌ Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { createTestProject };
