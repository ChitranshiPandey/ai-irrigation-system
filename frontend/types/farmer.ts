export interface FarmerCreatePayload {
  full_name: string;
  email: string;
  phone?: string;
  password: string;
  state?: string;
  district?: string;
  village?: string;
  preferred_language?: string;
}

export interface FarmerLoginPayload {
  email: string;
  password: string;
}

export interface FarmerProfile {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  state: string | null;
  district: string | null;
  village: string | null;
  preferred_language: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}