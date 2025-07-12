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

// Mock email sending function
async function sendMockInvitationEmail(
  email: string,
  fullName: string,
  password: string,
  projectTitle: string,
  company?: string,
  isExistingUser: boolean = false,
  language: 'en' | 'de' = 'en'
): Promise<void> {
  // Simulate email sending delay
  await new Promise(resolve => setTimeout(resolve, 500))
  
  const subject = language === 'de' 
    ? `Einladung zur BOKE NANO AG Gebäudeinspektions-Plattform - ${projectTitle}`
    : `Invitation to BOKE NANO AG Building Inspection Platform - ${projectTitle}`
  
  console.log('📧 MOCK EMAIL SENT:')
  console.log('===================')
  console.log(`To: ${email}`)
  console.log(`Subject: ${subject}`)
  console.log(`Full Name: ${fullName}`)
  console.log(`Company: ${company || 'N/A'}`)
  console.log(`Password: ${password}`)
  console.log(`Project: ${projectTitle}`)
  console.log(`Language: ${language}`)
  console.log(`Existing User: ${isExistingUser}`)
  console.log('===================')
  
  // Store mock email in console for development purposes
  const mockEmailContent = {
    to: email,
    subject,
    body: {
      fullName,
      company,
      password,
      projectTitle,
      loginUrl: Deno.env.get('SITE_URL') || 'http://localhost:5173',
      isExistingUser
    },
    timestamp: new Date().toISOString()
  }
  
  console.log('📧 Mock Email Content:', JSON.stringify(mockEmailContent, null, 2))
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { fullName, email, company, projectId }: InviteClientRequest = await req.json()

    // Validate required fields
    if (!fullName || !email || !projectId) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Missing required fields: fullName, email, and projectId are required'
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
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Invalid email format'
        } as InviteClientResponse),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    // Check if project exists
    const { data: project, error: projectError } = await supabaseClient
      .from('projects')
      .select('id, title, name')
      .eq('id', projectId)
      .single()

    if (projectError || !project) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Project not found'
        } as InviteClientResponse),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404,
        }
      )
    }

    // Check if user already exists
    const { data: existingUser } = await supabaseClient.auth.admin.getUserByEmail(email)

    if (existingUser?.user) {
      // User exists, just link to project
      const { error: linkError } = await supabaseClient
        .from('project_clients')
        .insert({
          project_id: projectId,
          client_id: existingUser.user.id
        })

      if (linkError && !linkError.message.includes('duplicate')) {
        return new Response(
          JSON.stringify({
            success: false,
            error: 'Failed to link existing client to project'
          } as InviteClientResponse),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500,
          }
        )
      }

      // Send notification email to existing user (mock)
      try {
        await sendMockInvitationEmail(email, fullName, 'Your existing password', project.title || project.name, company, true, 'en')
        console.log(`Mock notification email sent to existing user ${email}`)
      } catch (emailError) {
        console.error('Failed to send mock notification email to existing user:', emailError)
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Existing client linked to project successfully',
          clientId: existingUser.user.id
        } as InviteClientResponse),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    // Create new user
    const password = generateSecurePassword()
    
    const { data: authData, error: authError } = await supabaseClient.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        company: company,
        role: 'client'
      }
    })

    if (authError || !authData.user) {
      return new Response(
        JSON.stringify({
          success: false,
          error: `Failed to create user: ${authError?.message}`
        } as InviteClientResponse),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }

    // Add client profile
    const { error: profileError } = await supabaseClient
      .from('clients')
      .insert({
        id: authData.user.id,
        full_name: fullName,
        email: email,
        company: company,
        created_at: new Date().toISOString()
      })

    if (profileError) {
      console.error('Failed to create client profile:', profileError)
    }

    // Link client to project
    const { error: linkError } = await supabaseClient
      .from('project_clients')
      .insert({
        project_id: projectId,
        client_id: authData.user.id
      })

    if (linkError) {
      console.error('Failed to link client to project:', linkError)
    }

    // Send invitation email using Mock service
    try {
      await sendMockInvitationEmail(email, fullName, password, project.title || project.name, company, false, 'en')
      console.log(`Mock invitation email sent successfully to ${email}`)
    } catch (emailError) {
      console.error('Failed to send mock invitation email:', emailError)
      return new Response(
        JSON.stringify({
          success: false,
          error: 'User created but failed to send invitation email'
        } as InviteClientResponse),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Client invited successfully',
        clientId: authData.user.id,
        credentials: {
          email: email,
          password: password
        }
      } as InviteClientResponse),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Internal server error'
      } as InviteClientResponse),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
