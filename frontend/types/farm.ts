export interface FarmCreatePayload {
  farm_name: string;
  crop_type: string;
  soil_type: string;
  field_area: number;
  growth_stage: string;
  state: string;
  district: string;
  village?: string;
}

export interface Farm {
  id: number;
  farmer_id: number;
  farm_name: string;
  crop_type: string;
  soil_type: string;
  field_area: number;
  growth_stage: string;
  state: string;
  district: string;
  village: string | null;
  created_at: string;
}