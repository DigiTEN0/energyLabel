/**
 * Shared code between client and server
 * Useful to share types between client and server
 */

// Auth & User types
export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: "admin" | "inspector" | "support" | "customer";
  status: "active" | "pending" | "inactive";
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
}

export interface RequestFormData {
  full_name: string;
  email: string;
  phone: string;
  property_address: string;
  property_type: string;
  service_type: string;
  notes?: string;
}

// Dossier types
export type DossierStatus =
  | "Nieuwe aanvraag"
  | "In behandeling"
  | "Inspectie gepland"
  | "Inspectie uitgevoerd"
  | "Rapportage afgerond"
  | "Energielabel gecertificeerd";

export interface Dossier {
  id: string;
  customer_id: string;
  property_address: string;
  property_type: string;
  service_type: string;
  notes?: string;
  status: DossierStatus;
  created_at: string;
  updated_at: string;
}

export interface DossierWithDetails extends Dossier {
  inspection?: Inspection;
  certification?: Certification;
  statusHistory?: StatusHistoryEntry[];
  documents?: Document[];
}

// Inspection types
export type InspectionStatus = "gepland" | "uitgevoerd" | "heringepland";

export interface Inspection {
  id: string;
  dossier_id: string;
  inspector_id?: string;
  scheduled_date?: string;
  scheduled_time?: string;
  status: InspectionStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface InspectionWithInspector extends Inspection {
  inspector?: User;
}

// Certification types
export interface Certification {
  id: string;
  dossier_id: string;
  certification_date: string;
  expiry_date: string;
  created_at: string;
  updated_at: string;
}

// Document types
export interface Document {
  id: string;
  dossier_id: string;
  file_name: string;
  file_type: string;
  file_path: string;
  document_type: "rapport" | "energielabel" | "inspectie_resultaat" | "overig";
  is_customer_visible: boolean;
  uploaded_by: string;
  created_at: string;
}

// Status history / audit log
export interface StatusHistoryEntry {
  id: string;
  dossier_id: string;
  old_status?: string;
  new_status: string;
  changed_by: string;
  notes?: string;
  created_at: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// Demo response (kept for compatibility)
export interface DemoResponse {
  message: string;
}
