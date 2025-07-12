import { supabase } from './supabase'
import type { Database } from './supabase'
import { GoogleMapsService } from './googleMaps'

export type TransportClaim = Database['public']['Tables']['transport_claims']['Row']

export class TransportService {
  // Calculate distance between two addresses
  static async calculateDistance(startAddress: string, endAddress: string): Promise<number> {
    try {
      // Use Google Maps Distance Matrix API for accurate distance calculation
      const result = await GoogleMapsService.calculateDistance(startAddress, endAddress)

      if (result.status === 'success') {
        return result.distance
      } else {
        console.warn('Distance calculation failed:', result.error)
        // Return 0 for failed calculations to avoid incorrect billing
        return 0
      }
    } catch (error) {
      console.error('Error calculating distance:', error)
      // Return 0 for errors to avoid incorrect billing
      return 0
    }
  }

  // Create transport claim
  static async createTransportClaim(claimData: {
    projectId: string
    startAddress: string
    endAddress: string
    ratePerKm: number
    checkInTime?: string
    checkOutTime?: string
  }): Promise<TransportClaim> {
    // Calculate distance
    const distance = await this.calculateDistance(claimData.startAddress, claimData.endAddress)
    
    // Calculate total cost (round trip)
    const totalCost = Math.round(distance * claimData.ratePerKm * 2 * 100) / 100

    // Calculate total minutes if check times provided
    let totalMinutes: number | null = null
    if (claimData.checkInTime && claimData.checkOutTime) {
      const checkIn = new Date(claimData.checkInTime)
      const checkOut = new Date(claimData.checkOutTime)
      totalMinutes = Math.floor((checkOut.getTime() - checkIn.getTime()) / (1000 * 60))
    }

    const { data, error } = await supabase
      .from('transport_claims')
      .insert({
        project_id: claimData.projectId,
        start_address: claimData.startAddress,
        end_address: claimData.endAddress,
        distance_km: distance,
        rate_per_km: claimData.ratePerKm,
        total_cost: totalCost,
        check_in_time: claimData.checkInTime,
        check_out_time: claimData.checkOutTime,
        total_minutes: totalMinutes
      })
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Update transport claim
  static async updateTransportClaim(claimId: string, updates: Partial<TransportClaim>): Promise<TransportClaim> {
    const { data, error } = await supabase
      .from('transport_claims')
      .update(updates)
      .eq('id', claimId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Get transport claim for project
  static async getProjectTransportClaim(projectId: string): Promise<TransportClaim | null> {
    const { data, error } = await supabase
      .from('transport_claims')
      .select('*')
      .eq('project_id', projectId)
      .single()

    if (error && error.code !== 'PGRST116') throw error // PGRST116 = no rows returned
    return data
  }
}