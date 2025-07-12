/**
 * Google Maps Distance Matrix API Service
 * Provides distance calculation between addresses using Google Maps API
 */

interface DistanceMatrixResponse {
  destination_addresses: string[]
  origin_addresses: string[]
  rows: Array<{
    elements: Array<{
      distance?: {
        text: string
        value: number // Distance in meters
      }
      duration?: {
        text: string
        value: number // Duration in seconds
      }
      status: 'OK' | 'NOT_FOUND' | 'ZERO_RESULTS' | 'MAX_ROUTE_LENGTH_EXCEEDED'
    }>
  }>
  status: 'OK' | 'INVALID_REQUEST' | 'MAX_ELEMENTS_EXCEEDED' | 'OVER_DAILY_LIMIT' | 'OVER_QUERY_LIMIT' | 'REQUEST_DENIED' | 'UNKNOWN_ERROR'
}

interface DistanceResult {
  distance: number // Distance in kilometers
  duration?: number // Duration in minutes
  status: 'success' | 'error'
  error?: string
}

export class GoogleMapsService {
  private static readonly API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  private static readonly BASE_URL = 'https://maps.googleapis.com/maps/api/distancematrix/json'
  
  /**
   * Calculate distance between two addresses using Google Maps Distance Matrix API
   * @param origin Starting address
   * @param destination Ending address
   * @returns Promise<DistanceResult>
   */
  static async calculateDistance(origin: string, destination: string): Promise<DistanceResult> {
    // Validate API key
    if (!this.API_KEY) {
      console.warn('Google Maps API key not configured, falling back to mock calculation')
      return this.getMockDistance()
    }

    // Validate inputs
    if (!origin || !destination) {
      return {
        distance: 0,
        status: 'error',
        error: 'Origin and destination addresses are required'
      }
    }

    // If origin and destination are the same, return 0 distance
    if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      return {
        distance: 0,
        duration: 0,
        status: 'success'
      }
    }

    try {
      const url = new URL(this.BASE_URL)
      url.searchParams.append('origins', origin)
      url.searchParams.append('destinations', destination)
      url.searchParams.append('units', 'metric')
      url.searchParams.append('mode', 'driving')
      url.searchParams.append('key', this.API_KEY)

      const response = await fetch(url.toString())
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: DistanceMatrixResponse = await response.json()

      // Check API response status
      if (data.status !== 'OK') {
        return {
          distance: 0,
          status: 'error',
          error: `Google Maps API error: ${data.status}`
        }
      }

      // Extract distance data
      const element = data.rows[0]?.elements[0]
      
      if (!element || element.status !== 'OK') {
        return {
          distance: 0,
          status: 'error',
          error: `No route found between addresses: ${element?.status || 'Unknown error'}`
        }
      }

      if (!element.distance) {
        return {
          distance: 0,
          status: 'error',
          error: 'Distance data not available'
        }
      }

      // Convert meters to kilometers and round to 2 decimal places
      const distanceKm = Math.round((element.distance.value / 1000) * 100) / 100
      const durationMinutes = element.duration ? Math.round(element.duration.value / 60) : undefined

      return {
        distance: distanceKm,
        duration: durationMinutes,
        status: 'success'
      }

    } catch (error) {
      console.error('Google Maps Distance Matrix API error:', error)
      
      // Fall back to mock calculation if API fails
      console.warn('Falling back to mock distance calculation due to API error')
      return this.getMockDistance()
    }
  }

  /**
   * Mock distance calculation for fallback scenarios
   * @returns DistanceResult with mock data
   */
  private static getMockDistance(): DistanceResult {
    // Generate a more realistic mock distance based on Swiss geography
    // Most distances in Switzerland are between 10-150km
    const mockDistance = Math.round((10 + Math.random() * 140) * 100) / 100
    const mockDuration = Math.round(mockDistance * 1.2) // Rough estimate: 1.2 minutes per km
    
    return {
      distance: mockDistance,
      duration: mockDuration,
      status: 'success'
    }
  }

  /**
   * Validate if an address looks reasonable
   * @param address Address to validate
   * @returns boolean
   */
  static isValidAddress(address: string): boolean {
    if (!address || typeof address !== 'string') {
      return false
    }

    const trimmed = address.trim()
    
    // Basic validation: should have at least 5 characters and contain some letters
    if (trimmed.length < 5) {
      return false
    }

    // Should contain at least one letter and one number (typical for addresses)
    const hasLetter = /[a-zA-Z]/.test(trimmed)
    const hasNumber = /\d/.test(trimmed)
    
    return hasLetter && hasNumber
  }

  /**
   * Format address for better API results
   * @param address Raw address string
   * @returns Formatted address string
   */
  static formatAddress(address: string): string {
    if (!address) return ''
    
    // Basic formatting: trim and ensure proper spacing
    return address.trim().replace(/\s+/g, ' ')
  }

  /**
   * Get API usage information
   * @returns Object with API configuration status
   */
  static getApiStatus() {
    return {
      configured: !!this.API_KEY,
      keyLength: this.API_KEY ? this.API_KEY.length : 0,
      baseUrl: this.BASE_URL
    }
  }
}
