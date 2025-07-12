import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { Resend } from 'https://esm.sh/resend@2.0.0'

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

// Initialize Resend client
function getResendClient() {
  const emailMode = Deno.env.get('EMAIL_SERVICE_MODE')
  if (emailMode === 'mock') {
    throw new Error('Mock mode enabled - email will be logged instead of sent')
  }

  const resendApiKey = Deno.env.get('RESEND_API_KEY')
  if (!resendApiKey || resendApiKey.includes('mock') || resendApiKey.includes('xxxxxxxxx')) {
    throw new Error('RESEND_API_KEY environment variable is not set or is using placeholder value')
  }

  // Validate API key format
  if (!resendApiKey.startsWith('re_')) {
    throw new Error('Invalid RESEND_API_KEY format - should start with "re_"')
  }

  return new Resend(resendApiKey)
}

// Email template for English
function getEnglishEmailTemplate(
  fullName: string,
  email: string,
  password: string,
  projectTitle: string,
  company?: string,
  isExistingUser: boolean = false
): { subject: string; html: string } {
  const subject = `Invitation to BOKE NANO AG Building Inspection Platform - ${projectTitle}`

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Client Invitation - BOKE NANO AG</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
      <div style="background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%); padding: 40px 30px; text-align: center; border-radius: 12px 12px 0 0; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h1 style="color: white; margin: 0; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">BOKE NANO AG</h1>
        <p style="color: #e0e7ff; margin: 10px 0 0 0; font-size: 18px; font-weight: 500;">Building Inspection Platform</p>
      </div>

      <div style="background: white; padding: 40px 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h2 style="color: #1f2937; margin-top: 0; font-size: 24px; font-weight: 600;">
          ${isExistingUser ? 'Project Access Granted' : 'Welcome to Your Building Inspection Project'}
        </h2>

        <p style="font-size: 16px; margin-bottom: 20px;">Dear ${fullName},</p>

        <p style="font-size: 16px; margin-bottom: 20px;">
          ${isExistingUser
            ? `You have been granted access to a new building inspection project: <strong style="color: #2563eb;">${projectTitle}</strong>`
            : `You have been invited to access our professional building inspection platform for the project: <strong style="color: #2563eb;">${projectTitle}</strong>`
          }
        </p>

        ${company ? `<p style="font-size: 16px; margin-bottom: 20px;">Company: <strong style="color: #7c3aed;">${company}</strong></p>` : ''}

        ${!isExistingUser ? `
        <div style="background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); padding: 25px; border-radius: 10px; margin: 25px 0; border-left: 4px solid #2563eb;">
          <h3 style="margin-top: 0; color: #1e40af; font-size: 18px; font-weight: 600;">Your Login Credentials</h3>
          <div style="background: white; padding: 15px; border-radius: 6px; margin-top: 15px;">
            <p style="margin: 5px 0;"><strong style="color: #374151;">Email:</strong> <span style="color: #6b7280;">${email}</span></p>
            <p style="margin: 5px 0;"><strong style="color: #374151;">Temporary Password:</strong>
              <code style="background: #f3f4f6; color: #1f2937; padding: 6px 10px; border-radius: 4px; font-family: 'Courier New', monospace; font-size: 14px; border: 1px solid #d1d5db;">${password}</code>
            </p>
          </div>
        </div>
        ` : `
        <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <p style="margin: 0; color: #92400e; font-weight: 500;">
            <strong>Note:</strong> Please use your existing login credentials to access the new project.
          </p>
        </div>
        `}

        <div style="text-align: center; margin: 35px 0;">
          <a href="${Deno.env.get('SITE_URL') || 'https://your-platform-url.com'}"
             style="background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%); color: white; padding: 14px 35px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.25); transition: all 0.3s ease;">
            Access Platform →
          </a>
        </div>

        ${!isExistingUser ? `
        <div style="background: #fef3c7; border: 1px solid #f59e0b; padding: 18px; border-radius: 8px; margin: 25px 0;">
          <p style="margin: 0; color: #92400e; font-weight: 500;">
            <strong>🔒 Security Notice:</strong> Please change your password after your first login for enhanced security.
          </p>
        </div>
        ` : ''}

        <div style="margin-top: 30px; padding-top: 25px; border-top: 1px solid #e5e7eb;">
          <p style="font-size: 16px; margin-bottom: 15px;">Our platform provides:</p>
          <ul style="color: #6b7280; font-size: 15px; padding-left: 20px;">
            <li style="margin-bottom: 8px;">Real-time access to inspection reports</li>
            <li style="margin-bottom: 8px;">High-resolution photo documentation</li>
            <li style="margin-bottom: 8px;">Direct communication with inspectors</li>
            <li style="margin-bottom: 8px;">Secure document management</li>
          </ul>
        </div>

        <p style="font-size: 16px; margin-top: 25px;">If you have any questions or need assistance, please don't hesitate to contact our support team.</p>

        <div style="margin-top: 30px; padding-top: 25px; border-top: 1px solid #e5e7eb;">
          <p style="margin-bottom: 5px; font-size: 16px;">Best regards,</p>
          <p style="margin: 0; font-weight: 600; color: #1f2937; font-size: 16px;">BOKE NANO AG Team</p>
          <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 14px;">Professional Building Inspection Services</p>
        </div>
      </div>

      <div style="text-align: center; padding: 25px 20px; color: #9ca3af; font-size: 13px; line-height: 1.5;">
        <p style="margin: 0 0 10px 0; font-weight: 500;">BOKE NANO AG Zweigstelle Nidwalden</p>
        <p style="margin: 0 0 5px 0;">Abteilung Expertisen Silvio D. Boschian</p>
        <p style="margin: 0 0 5px 0;">Nelkenstrasse 2 Schürmatt 16</p>
        <p style="margin: 0;">6060 Sarnen, 6362 Stansstad NW</p>
      </div>
    </body>
    </html>
  `

  return { subject, html }
}

// Email template for German
function getGermanEmailTemplate(
  fullName: string,
  email: string,
  password: string,
  projectTitle: string,
  company?: string,
  isExistingUser: boolean = false
): { subject: string; html: string } {
  const subject = `Einladung zur BOKE NANO AG Gebäudeinspektions-Plattform - ${projectTitle}`

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Kunden-Einladung - BOKE NANO AG</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
      <div style="background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%); padding: 40px 30px; text-align: center; border-radius: 12px 12px 0 0; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h1 style="color: white; margin: 0; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">BOKE NANO AG</h1>
        <p style="color: #e0e7ff; margin: 10px 0 0 0; font-size: 18px; font-weight: 500;">Gebäudeinspektions-Plattform</p>
      </div>

      <div style="background: white; padding: 40px 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h2 style="color: #1f2937; margin-top: 0; font-size: 24px; font-weight: 600;">
          ${isExistingUser ? 'Projektzugang gewährt' : 'Willkommen zu Ihrem Gebäudeinspektions-Projekt'}
        </h2>

        <p style="font-size: 16px; margin-bottom: 20px;">Sehr geehrte/r ${fullName},</p>

        <p style="font-size: 16px; margin-bottom: 20px;">
          ${isExistingUser
            ? `Ihnen wurde Zugang zu einem neuen Gebäudeinspektions-Projekt gewährt: <strong style="color: #2563eb;">${projectTitle}</strong>`
            : `Sie wurden eingeladen, auf unsere professionelle Gebäudeinspektions-Plattform für das Projekt zuzugreifen: <strong style="color: #2563eb;">${projectTitle}</strong>`
          }
        </p>

        ${company ? `<p style="font-size: 16px; margin-bottom: 20px;">Unternehmen: <strong style="color: #7c3aed;">${company}</strong></p>` : ''}

        ${!isExistingUser ? `
        <div style="background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); padding: 25px; border-radius: 10px; margin: 25px 0; border-left: 4px solid #2563eb;">
          <h3 style="margin-top: 0; color: #1e40af; font-size: 18px; font-weight: 600;">Ihre Anmeldedaten</h3>
          <div style="background: white; padding: 15px; border-radius: 6px; margin-top: 15px;">
            <p style="margin: 5px 0;"><strong style="color: #374151;">E-Mail:</strong> <span style="color: #6b7280;">${email}</span></p>
            <p style="margin: 5px 0;"><strong style="color: #374151;">Temporäres Passwort:</strong>
              <code style="background: #f3f4f6; color: #1f2937; padding: 6px 10px; border-radius: 4px; font-family: 'Courier New', monospace; font-size: 14px; border: 1px solid #d1d5db;">${password}</code>
            </p>
          </div>
        </div>
        ` : `
        <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <p style="margin: 0; color: #92400e; font-weight: 500;">
            <strong>Hinweis:</strong> Bitte verwenden Sie Ihre bestehenden Anmeldedaten, um auf das neue Projekt zuzugreifen.
          </p>
        </div>
        `}

        <div style="text-align: center; margin: 35px 0;">
          <a href="${Deno.env.get('SITE_URL') || 'https://your-platform-url.com'}"
             style="background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%); color: white; padding: 14px 35px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.25); transition: all 0.3s ease;">
            Plattform aufrufen →
          </a>
        </div>

        ${!isExistingUser ? `
        <div style="background: #fef3c7; border: 1px solid #f59e0b; padding: 18px; border-radius: 8px; margin: 25px 0;">
          <p style="margin: 0; color: #92400e; font-weight: 500;">
            <strong>🔒 Sicherheitshinweis:</strong> Bitte ändern Sie Ihr Passwort nach der ersten Anmeldung für erhöhte Sicherheit.
          </p>
        </div>
        ` : ''}

        <div style="margin-top: 30px; padding-top: 25px; border-top: 1px solid #e5e7eb;">
          <p style="font-size: 16px; margin-bottom: 15px;">Unsere Plattform bietet:</p>
          <ul style="color: #6b7280; font-size: 15px; padding-left: 20px;">
            <li style="margin-bottom: 8px;">Echtzeit-Zugang zu Inspektionsberichten</li>
            <li style="margin-bottom: 8px;">Hochauflösende Fotodokumentation</li>
            <li style="margin-bottom: 8px;">Direkte Kommunikation mit Inspektoren</li>
            <li style="margin-bottom: 8px;">Sichere Dokumentenverwaltung</li>
          </ul>
        </div>

        <p style="font-size: 16px; margin-top: 25px;">Bei Fragen oder wenn Sie Unterstützung benötigen, zögern Sie bitte nicht, unser Support-Team zu kontaktieren.</p>

        <div style="margin-top: 30px; padding-top: 25px; border-top: 1px solid #e5e7eb;">
          <p style="margin-bottom: 5px; font-size: 16px;">Mit freundlichen Grüßen,</p>
          <p style="margin: 0; font-weight: 600; color: #1f2937; font-size: 16px;">BOKE NANO AG Team</p>
          <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 14px;">Professionelle Gebäudeinspektionsdienste</p>
        </div>
      </div>

      <div style="text-align: center; padding: 25px 20px; color: #9ca3af; font-size: 13px; line-height: 1.5;">
        <p style="margin: 0 0 10px 0; font-weight: 500;">BOKE NANO AG Zweigstelle Nidwalden</p>
        <p style="margin: 0 0 5px 0;">Abteilung Expertisen Silvio D. Boschian</p>
        <p style="margin: 0 0 5px 0;">Nelkenstrasse 2 Schürmatt 16</p>
        <p style="margin: 0;">6060 Sarnen, 6362 Stansstad NW</p>
      </div>
    </body>
    </html>
  `

  return { subject, html }
}

// Mock email sending function for development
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
  console.log(`Login URL: ${Deno.env.get('SITE_URL') || 'http://localhost:5173'}`)
  console.log('===================')
}

// Send invitation email with language support
async function sendInvitationEmail(
  email: string,
  fullName: string,
  password: string,
  projectTitle: string,
  company?: string,
  isExistingUser: boolean = false,
  language: 'en' | 'de' = 'en'
): Promise<void> {
  const emailMode = Deno.env.get('EMAIL_SERVICE_MODE')

  // Use mock email service in development
  if (emailMode === 'mock') {
    await sendMockInvitationEmail(email, fullName, password, projectTitle, company, isExistingUser, language)
    return
  }

  // Use real Resend service in production
  const resend = getResendClient()

  // Get appropriate template based on language
  const template = language === 'de'
    ? getGermanEmailTemplate(fullName, email, password, projectTitle, company, isExistingUser)
    : getEnglishEmailTemplate(fullName, email, password, projectTitle, company, isExistingUser)

  try {
    // Use environment variable for email domain or fallback to development domain
    const emailDomain = Deno.env.get('EMAIL_FROM_DOMAIN') || 'boke-nano.dev'
    const fromEmail = `BOKE NANO AG <noreply@${emailDomain}>`

    const result = await resend.emails.send({
      from: fromEmail,
      to: [email],
      subject: template.subject,
      html: template.html,
    })

    console.log('Email sent successfully:', result)
  } catch (error) {
    console.error('Failed to send email:', error)
    throw new Error('Failed to send invitation email')
  }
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
      .select('id, name, client_name')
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

    // Skip existing user check - we'll handle duplicates in user creation error

    // Generate secure password for new user
    const password = generateSecurePassword()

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
      console.error('Error creating user:', createUserError)

      // Handle duplicate email error
      if (createUserError?.message?.includes('already registered') ||
          createUserError?.message?.includes('already exists') ||
          createUserError?.message?.includes('duplicate')) {
        return new Response(
          JSON.stringify({
            success: false,
            error: 'A user with this email address already exists'
          } as InviteClientResponse),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 409, // Conflict
          }
        )
      }

      return new Response(
        JSON.stringify({
          success: false,
          error: 'Failed to create user account'
        } as InviteClientResponse),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }

    // Create user profile
    const { error: profileError } = await supabaseClient
      .from('user_profiles')
      .insert({
        id: newUser.user.id,
        full_name: fullName,
        company: company || null,
        role: 'client',
        invited_by: null, // Could be set to admin ID if available
        invited_at: new Date().toISOString(),
        created_at: new Date().toISOString()
      })

    if (profileError) {
      console.error('Error creating user profile:', profileError)
      // Continue anyway, profile creation is not critical
    }

    // Link user to project by updating the project's client_id
    const { error: linkError } = await supabaseClient
      .from('projects')
      .update({
        client_id: newUser.user.id
      })
      .eq('id', projectId)

    if (linkError) {
      console.error('Error linking user to project:', linkError)
      return new Response(
        JSON.stringify({
          success: false,
          error: 'User created but failed to link to project'
        } as InviteClientResponse),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }

    // Send invitation email using Resend
    try {
      await sendInvitationEmail(email, fullName, password, project.name, company, false, 'en')
      console.log(`Invitation email sent successfully to ${email}`)
    } catch (emailError) {
      console.error('Failed to send invitation email:', emailError)
      // Don't fail the whole process if email fails - user is already created
      console.log('Continuing without email - user account created successfully')
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Client invited successfully',
        clientId: newUser.user.id,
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
    console.error('Unexpected error in invite-client function:', error)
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
