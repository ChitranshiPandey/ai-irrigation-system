export interface Prediction {
  irrigation_required: boolean;
  urgency: string;
  irrigation_need: string;
  confidence: number;
  water_liters: number;
  recommended_time: string | null;
  next_irrigation_in_days: number;
}













// export interface Prediction {
//   irrigation_need: string;
//   confidence: number;
//   water_liters: number;
//   recommended_time: string;
//   next_irrigation_in_days: number;
// }









