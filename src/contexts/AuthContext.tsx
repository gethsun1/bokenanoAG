import React, { createContext, useContext, useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { AuthService, UserProfile, AdminSettings } from '../services/auth'
import { supabase } from '../services/supabase'

export enum AuthErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  EMAIL_NOT_CONFIRMED = 'EMAIL_NOT_CONFIRMED',
  TOO_MANY_REQUESTS = 'TOO_MANY_REQUESTS',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

export interface AuthError {
  type: AuthErrorType
  message: string
  originalError?: any
  retryable: boolean
}

interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  adminSettings: AdminSettings | null
  isLoading: boolean
  isOnboarded: boolean
  needsOnboarding: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  completeOnboarding: (data: any) => Promise<void>
  refreshProfile: () => Promise<void>
  forgotPassword: (email: string) => Promise<void>
  resetPassword: (token: string, newPassword: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Rate limiting for password reset
const RESET_ATTEMPTS_KEY = 'password_reset_attempts'
const MAX_RESET_ATTEMPTS = 3
const RESET_COOLDOWN_HOURS = 1

const checkResetRateLimit = (): { allowed: boolean; remainingTime?: number } => {
  const stored = localStorage.getItem(RESET_ATTEMPTS_KEY)
  if (!stored) return { allowed: true }

  const { count, timestamp } = JSON.parse(stored)
  const hoursSinceFirst = (Date.now() - timestamp) / (1000 * 60 * 60)

  if (hoursSinceFirst >= RESET_COOLDOWN_HOURS) {
    localStorage.removeItem(RESET_ATTEMPTS_KEY)
    return { allowed: true }
  }

  if (count >= MAX_RESET_ATTEMPTS) {
    const remainingTime = Math.ceil(RESET_COOLDOWN_HOURS - hoursSinceFirst)
    return { allowed: false, remainingTime }
  }

  return { allowed: true }
}

const incrementResetAttempts = () => {
  const stored = localStorage.getItem(RESET_ATTEMPTS_KEY)
  const now = Date.now()

  if (!stored) {
    localStorage.setItem(RESET_ATTEMPTS_KEY, JSON.stringify({ count: 1, timestamp: now }))
  } else {
    const { count, timestamp } = JSON.parse(stored)
    const hoursSinceFirst = (now - timestamp) / (1000 * 60 * 60)

    if (hoursSinceFirst >= RESET_COOLDOWN_HOURS) {
      localStorage.setItem(RESET_ATTEMPTS_KEY, JSON.stringify({ count: 1, timestamp: now }))
    } else {
      localStorage.setItem(RESET_ATTEMPTS_KEY, JSON.stringify({ count: count + 1, timestamp }))
    }
  }
}

// Error classification utility
export const classifyAuthError = (error: any): AuthError => {
  console.log('🔍 Classifying auth error:', {
    error,
    message: error?.message,
    status: error?.status,
    code: error?.code,
    name: error?.name,
    errorDescription: error?.error_description
  })

  const errorMessage = error?.message || error?.error_description || 'Unknown error occurred'

  // Network connectivity issues
  if (errorMessage.includes('fetch') ||
      errorMessage.includes('network') ||
      errorMessage.includes('timeout') ||
      errorMessage.includes('Failed to fetch') ||
      error.name === 'NetworkError') {
    console.log('🔍 Classified as NETWORK_ERROR')
    return {
      type: AuthErrorType.NETWORK_ERROR,
      message: 'Network connection issue. Please check your internet connection and try again.',
      originalError: error,
      retryable: true
    }
  }

  // Invalid credentials
  if (errorMessage.includes('Invalid login credentials') ||
      errorMessage.includes('Invalid email or password') ||
      error.status === 400) {
    console.log('🔍 Classified as INVALID_CREDENTIALS')
    return {
      type: AuthErrorType.INVALID_CREDENTIALS,
      message: 'Invalid email or password',
      originalError: error,
      retryable: false
    }
  }

  // Email not confirmed
  if (errorMessage.includes('Email not confirmed') ||
      errorMessage.includes('email_not_confirmed')) {
    return {
      type: AuthErrorType.EMAIL_NOT_CONFIRMED,
      message: 'Please verify your email address before logging in',
      originalError: error,
      retryable: false
    }
  }

  // Too many requests
  if (errorMessage.includes('Too many requests') ||
      errorMessage.includes('rate limit') ||
      error.status === 429) {
    return {
      type: AuthErrorType.TOO_MANY_REQUESTS,
      message: 'Too many login attempts. Please try again later',
      originalError: error,
      retryable: true
    }
  }

  // Database errors
  if (errorMessage.includes('PGRST') ||
      errorMessage.includes('database') ||
      errorMessage.includes('relation') ||
      error.code?.startsWith('PGRST')) {
    return {
      type: AuthErrorType.DATABASE_ERROR,
      message: 'Database connection issue. Please try again in a moment.',
      originalError: error,
      retryable: true
    }
  }

  // Timeout errors
  if (errorMessage.includes('timeout') || errorMessage.includes('Timeout')) {
    return {
      type: AuthErrorType.TIMEOUT_ERROR,
      message: 'Request timed out. Please check your connection and try again.',
      originalError: error,
      retryable: true
    }
  }

  // Default unknown error
  return {
    type: AuthErrorType.UNKNOWN_ERROR,
    message: 'An unexpected error occurred. Please try again.',
    originalError: error,
    retryable: true
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [adminSettings, setAdminSettings] = useState<AdminSettings | null>(null)
  const [isOnboarded, setIsOnboarded] = useState(true)
  const [needsOnboarding, setNeedsOnboarding] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Initialize auth state and listen for auth changes
  useEffect(() => {
    let timeoutId: NodeJS.Timeout
    let isSessionProcessing = false
    let isMounted = true

    // Get initial session
    const getInitialSession = async () => {
      try {
        console.log('🔄 Getting initial session...')
        isSessionProcessing = true
        const { data: { session } } = await supabase.auth.getSession()

        if (!isMounted) return // Component unmounted, don't continue

        if (session?.user) {
          console.log('🔄 Initial session found for user:', session.user.email)
          await handleUserSession(session.user)
        } else {
          console.log('🔄 No initial session found')
        }
      } catch (error) {
        console.error('Error getting initial session:', error)
        // Only show timeout error for actual connection failures
        if (error.message?.includes('fetch') || error.message?.includes('network')) {
          console.warn('Network error during authentication - setting loading to false')
        }
      } finally {
        isSessionProcessing = false
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    // Set a timeout to prevent infinite loading - reduced to 5 seconds for faster feedback
    timeoutId = setTimeout(() => {
      // Only timeout if we're not actively processing a session
      if (!isSessionProcessing && isMounted) {
        console.warn('Authentication timeout - no session processing detected')
        setIsLoading(false)
      }
    }, 5000) // Reduced timeout for faster user feedback

    getInitialSession().finally(() => {
      if (timeoutId) clearTimeout(timeoutId)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔄 Auth state change:', event, 'Has session:', !!session, 'Has user:', !!session?.user)

      if (!isMounted) return // Component unmounted, don't continue

      if (event === 'SIGNED_IN' && session?.user) {
        console.log('🔄 Processing SIGNED_IN event for user:', session.user.email)
        // Only set loading if we're not already processing the initial session
        if (!isSessionProcessing) {
          setIsLoading(true)
        }
        try {
          await handleUserSession(session.user)
          console.log('🔄 Successfully handled user session')
        } catch (error) {
          console.error("🔄 Error in auth state change handler:", error)
        } finally {
          if (isMounted) {
            setIsLoading(false)
          }
        }
      } else if (event === 'SIGNED_OUT') {
        console.log('🔄 Processing SIGNED_OUT event')
        if (isMounted) {
          setUser(null)
          setProfile(null)
          setAdminSettings(null)
          setIsOnboarded(false)
          setNeedsOnboarding(false)
          setIsLoading(false)
        }
      }
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [])



  const handleUserSession = async (user: User) => {
    console.log('👤 Handling user session for:', user.email, 'ID:', user.id)
    try {
      setUser(user)

      // Optimized: Single query with better error handling and timeout
      console.log('👤 Fetching user profile...')
      const profilePromise = supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Profile fetch timeout')), 3000)
      })

      const { data: profile, error: profileError } = await Promise.race([
        profilePromise,
        timeoutPromise
      ]) as any

      // Handle profile errors more gracefully
      if (profileError) {
        if (profileError.code === 'PGRST116') {
          // Profile doesn't exist - create it
          console.log('👤 Profile not found, creating new profile...')
          await createUserProfile(user)
          return
        } else if (profileError.code === '42P17') {
          // RLS policy recursion - this should be fixed now, but handle gracefully
          console.error("RLS policy error detected:", profileError)
          throw new Error('Database configuration issue - please contact support')
        } else {
          console.error("Error fetching user profile:", profileError)
          throw new Error('Failed to load user profile')
        }
      }

      console.log('👤 Profile loaded successfully:', profile?.role)
      setProfile(profile)

      // Load admin settings only if user is admin - with timeout
      if (profile?.role === 'admin') {
        console.log('👤 Loading admin settings...')
        await loadAdminSettings(user.id)
      } else {
        console.log('👤 User is not admin, skipping admin settings')
        setAdminSettings(null)
        setIsOnboarded(true)
        setNeedsOnboarding(false)
      }

      console.log('👤 User session handled successfully')
    } catch (error: any) {
      console.error("Error in handleUserSession:", error)

      // Classify the error for better user feedback
      const classifiedError = classifyAuthError(error)

      // Set appropriate fallback state
      setProfile(null)
      setAdminSettings(null)
      setIsOnboarded(false)
      setNeedsOnboarding(true)

      // Re-throw classified error for upstream handling
      throw classifiedError
    }
  }

  // Helper function to create user profile
  const createUserProfile = async (user: User) => {
    try {
      const isFlavio = user.email === 'flavio@bokenano.ch'
      const role = isFlavio ? 'admin' : (user.user_metadata?.role || 'client')

      const { data: newProfile, error: createError } = await supabase
        .from('user_profiles')
        .insert({
          id: user.id,
          role: role,
          full_name: isFlavio ? 'Flavio Boschian' : (user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'),
          company: isFlavio ? 'BOKE NANO AG' : (user.user_metadata?.company || null),
          language_preference: 'en',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (createError) {
        console.error("Error creating user profile:", createError)
        throw createError
      }

      setProfile(newProfile)

      // Load admin settings if new user is admin
      if (newProfile.role === 'admin') {
        await loadAdminSettings(user.id)
      } else {
        setAdminSettings(null)
        setIsOnboarded(true)
        setNeedsOnboarding(false)
      }
    } catch (error) {
      console.error("Error creating user profile:", error)
      throw error
    }
  }

  // Helper function to load admin settings
  const loadAdminSettings = async (userId: string) => {
    try {
      console.log('👤 Loading admin settings for user:', userId)

      // Add timeout to prevent hanging
      const adminPromise = supabase
        .from('admin_settings')
        .select('*')
        .eq('user_id', userId)
        .single()

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Admin settings fetch timeout')), 3000)
      })

      const { data: adminSettings, error: adminError } = await Promise.race([
        adminPromise,
        timeoutPromise
      ]) as any

      if (!adminError && adminSettings) {
        console.log('👤 Admin settings loaded successfully')
        setAdminSettings(adminSettings)
        setIsOnboarded(adminSettings.is_onboarded || false)
        setNeedsOnboarding(!adminSettings.is_onboarded)
      } else {
        console.log('👤 No admin settings found or error:', adminError?.message)
        setAdminSettings(null)
        setNeedsOnboarding(true)
        setIsOnboarded(false)
      }
    } catch (error) {
      console.error("Error loading admin settings:", error)
      setAdminSettings(null)
      setNeedsOnboarding(true)
      setIsOnboarded(false)
    }
  }

  const login = async (email: string, password: string) => {
    console.log('🔐 Starting login process for:', email)
    setIsLoading(true)

    try {
      // Validate inputs
      if (!email || !password) {
        throw new Error('Email and password are required')
      }

      console.log('🔐 Calling supabase.auth.signInWithPassword...')

      // Add timeout to prevent hanging
      const authPromise = supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim()
      })

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Authentication timeout')), 8000) // 8 second timeout
      })

      const { data, error } = await Promise.race([authPromise, timeoutPromise]) as any

      console.log('🔐 Supabase response:', {
        hasData: !!data,
        hasUser: !!data?.user,
        hasSession: !!data?.session,
        error: error ? { message: error.message, status: error.status } : null
      })

      if (error) {
        console.error('🔐 Authentication error from Supabase:', error)
        const classifiedError = classifyAuthError(error)
        console.log('🔐 Classified error:', classifiedError)
        throw classifiedError
      }

      if (!data?.user) {
        console.error('🔐 No user data returned from successful authentication')
        throw new Error('Authentication succeeded but no user data received')
      }

      console.log('🔐 Login successful, user ID:', data.user.id)
      // handleUserSession will be called automatically by the auth state change listener
      // Don't set loading to false here, let the auth state change handler do it
    } catch (error) {
      console.error("🔐 Login error:", error)
      setIsLoading(false)
      throw error
    }
  }

  const forgotPassword = async (email: string) => {
    try {
      // Check rate limiting
      const rateLimitCheck = checkResetRateLimit()
      if (!rateLimitCheck.allowed) {
        throw new Error(`Too many password reset attempts. Please try again in ${rateLimitCheck.remainingTime} hour(s).`)
      }

      // Only allow password reset for Flavio's admin account
      if (email !== 'flavio@bokenano.ch') {
        throw new Error('Password reset is only available for the administrator account')
      }

      // Verify the email exists in the user_profiles table with admin role
      const { data: profiles, error: profileError } = await supabase
        .from('user_profiles')
        .select('role, id')
        .eq('role', 'admin')
        .limit(1)

      if (profileError || !profiles || profiles.length === 0) {
        throw new Error('Administrator account not found')
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })

      if (error) {
        const classifiedError = classifyAuthError(error)
        throw classifiedError
      }

      // Increment reset attempts counter
      incrementResetAttempts()
    } catch (error) {
      console.error("Forgot password error:", error)
      throw error
    }
  }

  const resetPassword = async (newPassword: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })

      if (error) {
        const classifiedError = classifyAuthError(error)
        throw classifiedError
      }
    } catch (error) {
      console.error("Reset password error:", error)
      throw error
    }
  }

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error("Logout error:", error)
        throw error
      }
      // State will be cleared automatically by the auth state change listener
    } catch (error) {
      console.error("Logout error:", error)
      throw error
    }
  }

  const completeOnboarding = async (data: any) => {
    if (!user) return

    try {
      const { error } = await supabase
        .from('admin_settings')
        .upsert({
          user_id: user.id,
          ...data,
          is_onboarded: true,
          updated_at: new Date().toISOString()
        })

      if (error) {
        throw error
      }

      await refreshProfile()
    } catch (error) {
      console.error("Error completing onboarding:", error)
      throw error
    }
  }

  const refreshProfile = async () => {
    if (!user) return

    try {
      // Refresh user profile
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileError) {
        console.error("Error refreshing profile:", profileError)
        return
      }

      setProfile(profile)

      // If admin, refresh admin settings
      if (profile?.role === 'admin') {
        const { data: settings, error: settingsError } = await supabase
          .from('admin_settings')
          .select('*')
          .eq('user_id', user.id)
          .single()

        if (!settingsError && settings) {
          setAdminSettings(settings)
          setIsOnboarded(settings.is_onboarded)
          setNeedsOnboarding(!settings.is_onboarded)
        }
      }
    } catch (error) {
      console.error("Error refreshing profile:", error)
    }
  }



  return (
    <AuthContext.Provider value={{
      user,
      profile,
      adminSettings,
      isLoading,
      isOnboarded,
      needsOnboarding,
      login,
      logout,
      completeOnboarding,
      refreshProfile,
      forgotPassword,
      resetPassword
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}