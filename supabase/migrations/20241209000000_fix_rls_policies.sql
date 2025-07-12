-- Fix RLS Policy Infinite Recursion
-- This migration fixes the infinite recursion issue in user_profiles RLS policies

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can manage their own settings" ON admin_settings;

-- Drop policies on other tables that reference user_profiles
DROP POLICY IF EXISTS "Admins can manage all projects" ON projects;
DROP POLICY IF EXISTS "Admins can manage all reports" ON reports;
DROP POLICY IF EXISTS "Admins can manage all report sections" ON report_sections;
DROP POLICY IF EXISTS "Admins can manage all photos" ON annotated_photos;
DROP POLICY IF EXISTS "Admins can manage all transport claims" ON transport_claims;
DROP POLICY IF EXISTS "Admins can view all comments" ON client_comments;
DROP POLICY IF EXISTS "Admins can manage client credentials" ON client_credentials;

-- Create new simplified policies for user_profiles
-- These policies avoid recursion by not referencing the same table in the policy condition

-- Allow users to view and update their own profile
CREATE POLICY "user_profiles_own_select" ON user_profiles 
FOR SELECT USING (auth.uid() = id);

CREATE POLICY "user_profiles_own_update" ON user_profiles 
FOR UPDATE USING (auth.uid() = id);

-- Allow users to insert their own profile (for new user registration)
CREATE POLICY "user_profiles_own_insert" ON user_profiles 
FOR INSERT WITH CHECK (auth.uid() = id);

-- Create a function to check if user is admin without causing recursion
-- This function uses auth.jwt() to check user metadata instead of querying user_profiles
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if the user's email is the admin email (Flavio)
  -- This avoids querying user_profiles table and prevents recursion
  RETURN (auth.jwt() ->> 'email') = 'flavio@bokenano.ch';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Alternative admin check function using a direct query with explicit bypass
-- This function is marked as SECURITY DEFINER to run with elevated privileges
CREATE OR REPLACE FUNCTION check_user_role(user_id UUID)
RETURNS TEXT AS $$
DECLARE
  user_role TEXT;
BEGIN
  -- Direct query bypassing RLS by using SECURITY DEFINER
  SELECT role INTO user_role FROM user_profiles WHERE id = user_id;
  RETURN COALESCE(user_role, 'client');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Admin settings policies (simplified)
CREATE POLICY "admin_settings_own_access" ON admin_settings 
FOR ALL USING (auth.uid() = user_id);

-- Projects policies (using the new admin check function)
CREATE POLICY "projects_admin_all" ON projects 
FOR ALL USING (is_admin());

CREATE POLICY "projects_client_select" ON projects 
FOR SELECT USING (auth.uid() = client_id);

-- Reports policies
CREATE POLICY "reports_admin_all" ON reports 
FOR ALL USING (is_admin());

CREATE POLICY "reports_client_select" ON reports 
FOR SELECT USING (
  EXISTS (SELECT 1 FROM projects WHERE id = project_id AND client_id = auth.uid())
);

-- Report sections policies
CREATE POLICY "report_sections_admin_all" ON report_sections 
FOR ALL USING (is_admin());

CREATE POLICY "report_sections_client_select" ON report_sections 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM reports r
    JOIN projects p ON r.project_id = p.id
    WHERE r.id = report_id AND p.client_id = auth.uid()
  )
);

-- Photos policies
CREATE POLICY "photos_admin_all" ON annotated_photos 
FOR ALL USING (is_admin());

CREATE POLICY "photos_client_select" ON annotated_photos 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM report_sections rs
    JOIN reports r ON rs.report_id = r.id
    JOIN projects p ON r.project_id = p.id
    WHERE rs.id = section_id AND p.client_id = auth.uid()
  )
);

-- Transport claims policies
CREATE POLICY "transport_claims_admin_all" ON transport_claims 
FOR ALL USING (is_admin());

-- Client comments policies
CREATE POLICY "client_comments_own_all" ON client_comments 
FOR ALL USING (auth.uid() = client_id);

CREATE POLICY "client_comments_admin_select" ON client_comments 
FOR SELECT USING (is_admin());

-- Client credentials policies
CREATE POLICY "client_credentials_admin_all" ON client_credentials 
FOR ALL USING (is_admin());

-- Grant necessary permissions for the functions
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION check_user_role(UUID) TO authenticated;

-- Create an index on user_profiles.role for better performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_role_optimized ON user_profiles(role) WHERE role = 'admin';

-- Add a comment explaining the fix
COMMENT ON FUNCTION is_admin() IS 'Checks if current user is admin using email from JWT token to avoid RLS recursion';
COMMENT ON FUNCTION check_user_role(UUID) IS 'Returns user role with SECURITY DEFINER to bypass RLS for admin checks';
