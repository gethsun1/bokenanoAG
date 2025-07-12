import { supabase } from './supabase'
import type { Database } from './supabase'

export type Project = Database['public']['Tables']['projects']['Row']
export type ProjectInsert = Database['public']['Tables']['projects']['Insert']
export type ProjectUpdate = Database['public']['Tables']['projects']['Update']

export class ProjectService {
  // Get all projects for admin
  static async getAdminProjects(adminId: string): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('admin_id', adminId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  }

  // Get projects for client
  static async getClientProjects(clientId: string): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('client_id', clientId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  }

  // Get single project with reports
  static async getProjectWithReports(projectId: string) {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        reports:reports(
          *,
          sections:report_sections(
            *,
            photos:annotated_photos(*)
          )
        ),
        transport_claims:transport_claims(*)
      `)
      .eq('id', projectId)
      .single()

    if (error) throw error
    return data
  }

  // Create new project
  static async createProject(projectData: ProjectInsert): Promise<Project> {
    // Generate project number
    const { data: projectNumber, error: numberError } = await supabase
      .rpc('generate_project_number')

    if (numberError) throw numberError

    const { data, error } = await supabase
      .from('projects')
      .insert({
        ...projectData,
        project_number: projectNumber
      })
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Update project
  static async updateProject(projectId: string, updates: ProjectUpdate): Promise<Project> {
    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', projectId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Delete project
  static async deleteProject(projectId: string): Promise<void> {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId)

    if (error) throw error
  }

  // Get project statistics
  static async getProjectStats(adminId: string) {
    const { data: projects, error } = await supabase
      .from('projects')
      .select('status, budget')
      .eq('admin_id', adminId)

    if (error) throw error

    const stats = {
      total: projects?.length || 0,
      active: projects?.filter(p => p.status === 'active').length || 0,
      completed: projects?.filter(p => p.status === 'completed').length || 0,
      draft: projects?.filter(p => p.status === 'draft').length || 0,
      totalValue: projects?.reduce((sum, p) => sum + (p.budget || 0), 0) || 0
    }

    return stats
  }
}