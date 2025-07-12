-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create user_profiles table
CREATE TABLE user_profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    role TEXT NOT NULL CHECK (role IN ('admin', 'client')) DEFAULT 'client',
    full_name TEXT NOT NULL,
    company TEXT,
    avatar_url TEXT,
    language_preference TEXT DEFAULT 'en' CHECK (language_preference IN ('en', 'de')),
    is_active BOOLEAN DEFAULT true,
    invited_by UUID REFERENCES auth.users(id),
    invited_at TIMESTAMP WITH TIME ZONE,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create admin_settings table
CREATE TABLE admin_settings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    full_name TEXT NOT NULL,
    company_name TEXT NOT NULL,
    department TEXT,
    email TEXT NOT NULL,
    phone TEXT,
    base_address TEXT NOT NULL,
    base_city TEXT NOT NULL,
    base_zip_code TEXT NOT NULL,
    transport_rate_per_km DECIMAL(10,2) DEFAULT 5.00,
    language_preference TEXT DEFAULT 'en' CHECK (language_preference IN ('en', 'de')),
    bank_name TEXT,
    iban TEXT,
    payment_details JSONB DEFAULT '{}',
    is_onboarded BOOLEAN DEFAULT false,
    admin_initials TEXT,
    hourly_rate DECIMAL(10,2) DEFAULT 200.00,
    transport_hourly_rate DECIMAL(10,2) DEFAULT 150.00,
    invoice_prefix TEXT DEFAULT 'INV',
    invoice_footer TEXT,
    payment_terms TEXT DEFAULT '30 days',
    vat_rate DECIMAL(5,2) DEFAULT 7.70,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create projects table
CREATE TABLE projects (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    project_number TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    client_name TEXT NOT NULL,
    client_email TEXT NOT NULL,
    client_company TEXT,
    street_address TEXT NOT NULL,
    zip_code TEXT NOT NULL,
    city TEXT NOT NULL,
    building_type TEXT CHECK (building_type IN ('new', 'old', 'renovation')) DEFAULT 'new',
    hotel_room TEXT,
    status TEXT CHECK (status IN ('draft', 'active', 'completed')) DEFAULT 'draft',
    budget DECIMAL(10,2),
    admin_id UUID REFERENCES auth.users(id) NOT NULL,
    client_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create reports table
CREATE TABLE reports (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    report_number TEXT NOT NULL,
    title TEXT NOT NULL,
    inspection_date DATE DEFAULT CURRENT_DATE,
    status TEXT CHECK (status IN ('draft', 'finalized', 'sent')) DEFAULT 'draft',
    total_sections INTEGER DEFAULT 0,
    total_photos INTEGER DEFAULT 0,
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    finalized_at TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE
);

-- Create report_sections table
CREATE TABLE report_sections (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
    section_order INTEGER NOT NULL DEFAULT 1,
    wohnung TEXT,
    haus TEXT,
    fotoreihe TEXT,
    datum DATE DEFAULT CURRENT_DATE,
    feststellungen TEXT,
    bewertung TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create annotated_photos table
CREATE TABLE annotated_photos (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    section_id UUID REFERENCES report_sections(id) ON DELETE CASCADE,
    original_url TEXT NOT NULL,
    annotated_url TEXT,
    thumbnail_url TEXT,
    annotations JSONB DEFAULT '[]',
    caption TEXT,
    file_size BIGINT,
    mime_type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create transport_claims table
CREATE TABLE transport_claims (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    start_address TEXT NOT NULL,
    end_address TEXT NOT NULL,
    distance_km DECIMAL(10,2) NOT NULL,
    rate_per_km DECIMAL(10,2) NOT NULL,
    total_cost DECIMAL(10,2) NOT NULL,
    check_in_time TIMESTAMP WITH TIME ZONE,
    check_out_time TIMESTAMP WITH TIME ZONE,
    total_minutes INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create client_comments table
CREATE TABLE client_comments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
    section_id UUID REFERENCES report_sections(id) ON DELETE CASCADE,
    client_id UUID REFERENCES auth.users(id) NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create client_credentials table for managing client login credentials
CREATE TABLE client_credentials (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    client_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    username TEXT NOT NULL UNIQUE,
    temp_password TEXT NOT NULL,
    is_password_changed BOOLEAN DEFAULT false,
    login_url TEXT NOT NULL,
    invited_by UUID REFERENCES auth.users(id) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days')
);

-- Create indexes for better performance
CREATE INDEX idx_user_profiles_role ON user_profiles(role);
CREATE INDEX idx_projects_admin_id ON projects(admin_id);
CREATE INDEX idx_projects_client_id ON projects(client_id);
CREATE INDEX idx_reports_project_id ON reports(project_id);
CREATE INDEX idx_report_sections_report_id ON report_sections(report_id);
CREATE INDEX idx_annotated_photos_section_id ON annotated_photos(section_id);
CREATE INDEX idx_transport_claims_project_id ON transport_claims(project_id);
CREATE INDEX idx_client_comments_report_id ON client_comments(report_id);
CREATE INDEX idx_client_credentials_client_id ON client_credentials(client_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_admin_settings_updated_at BEFORE UPDATE ON admin_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reports_updated_at BEFORE UPDATE ON reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_report_sections_updated_at BEFORE UPDATE ON report_sections FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE annotated_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE transport_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_credentials ENABLE ROW LEVEL SECURITY;

-- User profiles policies
CREATE POLICY "Users can view their own profile" ON user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON user_profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON user_profiles FOR SELECT USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Admin settings policies
CREATE POLICY "Admins can manage their own settings" ON admin_settings FOR ALL USING (auth.uid() = user_id);

-- Projects policies
CREATE POLICY "Admins can manage all projects" ON projects FOR ALL USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Clients can view their assigned projects" ON projects FOR SELECT USING (auth.uid() = client_id);

-- Reports policies
CREATE POLICY "Admins can manage all reports" ON reports FOR ALL USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Clients can view reports for their projects" ON reports FOR SELECT USING (
    EXISTS (SELECT 1 FROM projects WHERE id = project_id AND client_id = auth.uid())
);

-- Report sections policies
CREATE POLICY "Admins can manage all report sections" ON report_sections FOR ALL USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Clients can view sections for their project reports" ON report_sections FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM reports r
        JOIN projects p ON r.project_id = p.id
        WHERE r.id = report_id AND p.client_id = auth.uid()
    )
);

-- Photos policies
CREATE POLICY "Admins can manage all photos" ON annotated_photos FOR ALL USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Clients can view photos for their project reports" ON annotated_photos FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM report_sections rs
        JOIN reports r ON rs.report_id = r.id
        JOIN projects p ON r.project_id = p.id
        WHERE rs.id = section_id AND p.client_id = auth.uid()
    )
);

-- Transport claims policies
CREATE POLICY "Admins can manage all transport claims" ON transport_claims FOR ALL USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Client comments policies
CREATE POLICY "Users can manage their own comments" ON client_comments FOR ALL USING (auth.uid() = client_id);
CREATE POLICY "Admins can view all comments" ON client_comments FOR SELECT USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Client credentials policies
CREATE POLICY "Admins can manage client credentials" ON client_credentials FOR ALL USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- =============================================
-- FUNCTIONS
-- =============================================

-- Function to generate project numbers
CREATE OR REPLACE FUNCTION generate_project_number()
RETURNS TEXT AS $$
DECLARE
    year_part TEXT;
    sequence_num INTEGER;
    new_project_number TEXT;
BEGIN
    -- Get current year
    year_part := EXTRACT(YEAR FROM NOW())::TEXT;

    -- Get next sequence number for this year
    SELECT COALESCE(MAX(CAST(SUBSTRING(p.project_number FROM 'BN-' || year_part || '-(\d+)') AS INTEGER)), 0) + 1
    INTO sequence_num
    FROM projects p
    WHERE p.project_number LIKE 'BN-' || year_part || '-%';

    -- Format as BN-YYYY-NNNN
    new_project_number := 'BN-' || year_part || '-' || LPAD(sequence_num::TEXT, 4, '0');

    RETURN new_project_number;
END;
$$ LANGUAGE plpgsql;

-- Function to generate report numbers
CREATE OR REPLACE FUNCTION generate_report_number(project_uuid UUID)
RETURNS TEXT AS $$
DECLARE
    project_number TEXT;
    sequence_num INTEGER;
    new_report_number TEXT;
BEGIN
    -- Get project number
    SELECT p.project_number INTO project_number
    FROM projects p
    WHERE p.id = project_uuid;

    IF project_number IS NULL THEN
        RAISE EXCEPTION 'Project not found';
    END IF;

    -- Get next sequence number for this project
    SELECT COALESCE(MAX(CAST(SUBSTRING(r.report_number FROM project_number || '-R(\d+)') AS INTEGER)), 0) + 1
    INTO sequence_num
    FROM reports r
    WHERE r.report_number LIKE project_number || '-R%';

    -- Format as PROJECT_NUMBER-RNN
    new_report_number := project_number || '-R' || LPAD(sequence_num::TEXT, 2, '0');

    RETURN new_report_number;
END;
$$ LANGUAGE plpgsql;
