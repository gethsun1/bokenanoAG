export interface User {
  id: string;
  email: string;
  name: string;
  role: 'inspector' | 'client';
  avatar?: string;
  kmRate?: number;
  company?: string;
}

export interface Client {
  id: string;
  fullName: string;
  email: string;
  company?: string;
  invitedBy: string;
  invitedAt: string;
  loginCredentials: {
    username: string;
    password: string;
  };
}

export interface Project {
  id: string;
  name: string;
  projectNumber: string;
  clientId: string;
  streetAddress: string;
  zipCode: string;
  location: string;
  buildingType: 'new' | 'old' | 'renovation';
  hotelRoom?: string;
  createdAt: string;
  inspectorId: string;
  status: 'draft' | 'in-progress' | 'completed' | 'sent';
  totalAmount: number; // Transport + inspection costs
  reports: Report[];
}

export interface Report {
  id: string;
  projectId: string;
  sections: ReportSection[];
  transportClaim: TransportClaim;
  timeEntry: TimeEntry;
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'finalized';
  clientComments: ClientComment[];
}

export interface ReportSection {
  id: string;
  wohnung: string; // Free text (e.g., IAROPOLI)
  haus: string; // Free text (e.g., 6A)
  fotoreihe: string; // Image series ID (e.g., 9246–9286)
  datum: string; // Date
  feststellungen: string; // Freeform observations
  fotoBeleg: AnnotatedPhoto; // Annotated image
  bewertung: string; // Evaluation/comments
  order: number; // For reordering sections
}

export interface AnnotatedPhoto {
  id: string;
  originalUrl: string;
  annotatedUrl?: string;
  annotations: Annotation[];
  caption?: string;
}

export interface Annotation {
  id: string;
  type: 'pen' | 'circle' | 'square' | 'arrow' | 'text' | 'sticker' | 'emoji';
  data: any; // Flexible data structure for different annotation types
  position: { x: number; y: number };
  size?: { width: number; height: number };
  color?: string;
  text?: string;
}

export interface ClientComment {
  id: string;
  clientEmail: string;
  comment: string;
  sectionId?: string; // Optional: comment on specific section
  createdAt: string;
}

export interface TransportClaim {
  id: string;
  projectId: string;
  startAddress: string;
  endAddress: string;
  distance: number; // in km (two-way)
  kmRate: number; // CHF per km
  totalCost: number;
  createdAt: string;
}

export interface TimeEntry {
  id: string;
  projectId: string;
  checkInTime: string;
  checkOutTime?: string;
  totalMinutes?: number;
  createdAt: string;
}

export type Language = 'en' | 'de';
export type Theme = 'light' | 'dark';