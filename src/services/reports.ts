import { supabase } from './supabase'
import type { Database } from './supabase'

export type Report = Database['public']['Tables']['reports']['Row']
export type ReportInsert = Database['public']['Tables']['reports']['Insert']
export type ReportUpdate = Database['public']['Tables']['reports']['Update']
export type ReportSection = Database['public']['Tables']['report_sections']['Row']
export type ReportSectionInsert = Database['public']['Tables']['report_sections']['Insert']
export type AnnotatedPhoto = Database['public']['Tables']['annotated_photos']['Row']

export class ReportService {
  // Get reports for a project
  static async getProjectReports(projectId: string): Promise<Report[]> {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  }

  // Get single report with all data
  static async getReportWithSections(reportId: string) {
    const { data, error } = await supabase
      .from('reports')
      .select(`
        *,
        project:projects(*),
        sections:report_sections(*,
          photos:annotated_photos(*)
        ),
        transport_claim:transport_claims(*),
        comments:client_comments(*)
      `)
      .eq('id', reportId)
      .single()

    if (error) throw error
    return data
  }

  // Create new report
  static async createReport(reportData: ReportInsert): Promise<Report> {
    // Generate report number
    const { data: reportNumber, error: numberError } = await supabase
      .rpc('generate_report_number', { project_uuid: reportData.project_id })

    if (numberError) throw numberError

    const { data, error } = await supabase
      .from('reports')
      .insert({
        ...reportData,
        report_number: reportNumber
      })
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Update report
  static async updateReport(reportId: string, updates: ReportUpdate): Promise<Report> {
    const { data, error } = await supabase
      .from('reports')
      .update(updates)
      .eq('id', reportId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Add section to report
  static async addReportSection(sectionData: ReportSectionInsert): Promise<ReportSection> {
    const { data, error } = await supabase
      .from('report_sections')
      .insert(sectionData)
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Update report section
  static async updateReportSection(sectionId: string, updates: Partial<ReportSection>): Promise<ReportSection> {
    const { data, error } = await supabase
      .from('report_sections')
      .update(updates)
      .eq('id', sectionId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Delete report section
  static async deleteReportSection(sectionId: string): Promise<void> {
    const { error } = await supabase
      .from('report_sections')
      .delete()
      .eq('id', sectionId)

    if (error) throw error
  }

  // Upload photo to section
  static async uploadPhoto(file: File, sectionId: string): Promise<AnnotatedPhoto> {
    // Upload to Supabase Storage
    const fileName = `${sectionId}/${Date.now()}-${file.name}`
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('photos')
      .upload(fileName, file)

    if (uploadError) throw uploadError

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('photos')
      .getPublicUrl(fileName)

    // Save photo record
    const { data, error } = await supabase
      .from('annotated_photos')
      .insert({
        section_id: sectionId,
        original_url: urlData.publicUrl,
        file_size: file.size,
        mime_type: file.type
      })
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Update photo annotations
  static async updatePhotoAnnotations(photoId: string, annotations: any, annotatedUrl?: string): Promise<AnnotatedPhoto> {
    const { data, error } = await supabase
      .from('annotated_photos')
      .update({
        annotations,
        annotated_url: annotatedUrl
      })
      .eq('id', photoId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Finalize report
  static async finalizeReport(reportId: string): Promise<Report> {
    const { data, error } = await supabase
      .from('reports')
      .update({
        status: 'finalized',
        finalized_at: new Date().toISOString()
      })
      .eq('id', reportId)
      .select()
      .single()

    if (error) throw error

    // TODO: Send notification to client
    // await this.notifyClientReportReady(data.project_id)

    return data
  }

  // Generate PDF
  static async generatePDF(reportId: string, language: 'en' | 'de'): Promise<{ pdfUrl: string; fileName: string }> {
    const { data, error } = await supabase.functions.invoke('generate-report-pdf', {
      body: { reportId, language }
    })

    if (error) throw error
    return data
  }

  // Add client comment
  static async addClientComment(reportId: string, comment: string, sectionId?: string): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { error } = await supabase
      .from('client_comments')
      .insert({
        report_id: reportId,
        section_id: sectionId,
        client_id: user.id,
        comment
      })

    if (error) throw error

    // TODO: Notify admin of new comment
  }
}