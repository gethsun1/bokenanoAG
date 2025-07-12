import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface InviteClientRequest {
  fullName: string
  email: string
  company?: string
  projectId: string
}

interface InviteClientResponse {
  success: boolean
  message: string
  clientId?: string
  credentials?: {
    email: string
    password: string
  }
  error?: string
  debug?: any
}

// Generate a secure random password
function generateSecurePassword(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'
  let password = ''
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const debugInfo: any = {
    step: 'starting',
    timestamp: new Date().toISOString()
  }

  try {
    debugInfo.step = 'parsing_request'
    const { fullName, email, company, projectId }: InviteClientRequest = await req.json()
    
    debugInfo.requestData = { fullName, email, company, projectId }
    
    // Validate required fields
    if (!fullName || !email || !projectId) {
      debugInfo.step = 'validation_failed'
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Missing required fields: fullName, email, and projectId are required',
          debug: debugInfo
        } as InviteClientResponse),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      debugInfo.step = 'email_validation_failed'
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Invalid email format',
          debug: debugInfo
        } as InviteClientResponse),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    debugInfo.step = 'creating_supabase_client'
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

    debugInfo.supabaseUrl = supabaseUrl ? 'Set' : 'Missing'
    debugInfo.serviceRoleKey = serviceRoleKey ? 'Set (length: ' + serviceRoleKey.length + ')' : 'Missing'

    const supabaseClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    // Test if admin functions are available
    debugInfo.adminFunctionsAvailable = {
      auth: !!supabaseClient.auth,
      admin: !!supabaseClient.auth?.admin,
      getUserByEmail: typeof supabaseClient.auth?.admin?.getUserByEmail,
      availableFunctions: supabaseClient.auth?.admin ? Object.keys(supabaseClient.auth.admin) : []
    }

    debugInfo.step = 'checking_project_exists'
    // Check if project exists
    const { data: project, error: projectError } = await supabaseClient
      .from('projects')
      .select('id, name, client_name')
      .eq('id', projectId)
      .single()

    if (projectError || !project) {
      debugInfo.step = 'project_not_found'
      debugInfo.projectError = projectError
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Project not found',
          debug: debugInfo
        } as InviteClientResponse),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404,
        }
      )
    }

    debugInfo.step = 'project_found'
    debugInfo.project = project

    debugInfo.step = 'skipping_existing_user_check'
    // Skip existing user check for now - we'll handle duplicates in user creation

    debugInfo.step = 'generating_password'
    // Generate secure password for new user
    const password = generateSecurePassword()
    debugInfo.passwordGenerated = true

    debugInfo.step = 'creating_new_user'
    // Create new user account
    const { data: newUser, error: createUserError } = await supabaseClient.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true, // Skip email confirmation for invited users
      user_metadata: {
        full_name: fullName,
        company: company || '',
        role: 'client',
        invited_by: 'admin',
        invited_at: new Date().toISOString()
      }
    })

    if (createUserError || !newUser.user) {
      debugInfo.step = 'user_creation_failed'
      debugInfo.createUserError = createUserError
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Failed to create user account',
          debug: debugInfo
        } as InviteClientResponse),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }

    debugInfo.step = 'user_created_successfully'
    debugInfo.newUserId = newUser.user.id

    debugInfo.step = 'creating_user_profile'
    // Add user profile
    const { error: profileError } = await supabaseClient
      .from('user_profiles')
      .insert({
        id: newUser.user.id,
        full_name: fullName,
        company: company || null,
        role: 'client',
        invited_by: null,
        invited_at: new Date().toISOString(),
        created_at: new Date().toISOString()
      })

    if (profileError) {
      debugInfo.step = 'profile_creation_failed'
      debugInfo.profileError = profileError
      // Continue anyway, profile creation is not critical
    } else {
      debugInfo.step = 'profile_created_successfully'
    }

    debugInfo.step = 'linking_user_to_project'
    // Link user to project by updating the project's client_id
    const { error: linkError } = await supabaseClient
      .from('projects')
      .update({
        client_id: newUser.user.id
      })
      .eq('id', projectId)

    if (linkError) {
      debugInfo.step = 'project_link_failed'
      debugInfo.linkError = linkError
      return new Response(
        JSON.stringify({
          success: false,
          error: 'User created but failed to link to project',
          debug: debugInfo
        } as InviteClientResponse),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }

    debugInfo.step = 'project_linked_successfully'

    // Skip email sending for now - just return success
    debugInfo.step = 'completed_successfully'
    
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Client invited successfully (email skipped for debugging)',
        clientId: newUser.user.id,
        credentials: {
          email: email,
          password: password
        },
        debug: debugInfo
      } as InviteClientResponse),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    debugInfo.step = 'unexpected_error'
    debugInfo.error = {
      message: error.message,
      stack: error.stack,
      name: error.name
    }
    
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Internal server error',
        debug: debugInfo
      } as InviteClientResponse),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
