import { supabase } from './supabase';

export interface UserProfile {
  id: string;
  role: 'admin' | 'client';
  full_name: string;
  company: string | null;
  avatar_url: string | null;
  language_preference: string;
  is_active: boolean;
  invited_by: string | null;
  invited_at: string | null;
  last_login: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminSettings {
  id: string;
  user_id: string;
  full_name: string;
  company_name: string;
  department: string;
  email: string;
  phone: string | null;
  base_address: string;
  base_city: string;
  base_zip_code: string;
  transport_rate_per_km: number;
  language_preference: string;
  bank_name: string | null;
  iban: string | null;
  payment_details: any;
  is_onboarded: boolean;
  admin_initials: string;
  hourly_rate: number;
  transport_hourly_rate: number;
  invoice_prefix: string | null;
  invoice_footer: string | null;
  payment_terms: string | null;
  vat_rate: number | null;
  created_at: string;
  updated_at: string;
}

export class AuthService {
  // Check if user is authenticated
  static async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;

    // Get user profile
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return {
      ...user,
      profile
    };
  }

  // Sign in with email and password
  static async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password.trim()
    });

    if (error) throw error;
    
    console.log("Sign in successful:", data);

    // Update last login
    if (data.user) {
      await supabase
        .from('user_profiles')
        .update({ last_login: new Date().toISOString() })
        .eq('id', data.user.id);
        
      console.log("Last login updated");
    }

    return data;
  }

  // Sign out
  static async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  // Admin onboarding - create admin account
  static async completeAdminOnboarding(onboardingData: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    baseAddress: string;
    baseCity: string;
    baseZipCode: string;
    transportRate: number;
    bankName?: string;
    iban?: string;
    languagePreference: 'en' | 'de';
  }) {
    // Create admin user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: onboardingData.email,
      password: onboardingData.password,
      options: {
        data: {
          full_name: onboardingData.fullName,
          role: 'admin'
        }
      }
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error('Failed to create user');

    // Create user profile
    const { error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        id: authData.user.id,
        role: 'admin',
        full_name: onboardingData.fullName,
        language_preference: onboardingData.languagePreference
      });

    if (profileError) throw profileError;

    // Create admin settings
    const { error: settingsError } = await supabase
      .from('admin_settings')
      .insert({
        user_id: authData.user.id,
        full_name: onboardingData.fullName,
        email: onboardingData.email,
        phone: onboardingData.phone,
        base_address: onboardingData.baseAddress,
        base_city: onboardingData.baseCity,
        base_zip_code: onboardingData.baseZipCode,
        transport_rate_per_km: onboardingData.transportRate,
        language_preference: onboardingData.languagePreference,
        bank_name: onboardingData.bankName,
        iban: onboardingData.iban,
        is_onboarded: true
      });

    if (settingsError) throw settingsError;

    return authData;
  }

  // Check if admin is onboarded
  static async checkAdminOnboarding(userId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('admin_settings')
      .select('is_onboarded')
      .eq('user_id', userId)
      .single();

    if (error) return false;
    return data?.is_onboarded || false;
  }

  // Get admin settings
  static async getAdminSettings(userId: string): Promise<AdminSettings | null> {
    const { data, error } = await supabase
      .from('admin_settings')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) return null;
    return data;
  }

  // Update admin settings
  static async updateAdminSettings(userId: string, updates: Partial<AdminSettings>) {
    const { data, error } = await supabase
      .from('admin_settings')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Invite client
  static async inviteClient(clientData: {
    fullName: string;
    email: string;
    company?: string;
    projectId: string;
  }) {
    const { data, error } = await supabase.functions.invoke('invite-client', {
      body: clientData
    });

    if (error) throw error;
    return data;
  }
}