import {
  FarmerCreatePayload,
  FarmerLoginPayload,
  FarmerProfile,
  AuthResponse,
} from "@/types/farmer";

import { FarmCreatePayload, Farm } from "@/types/farm";
import { Weather } from "@/types/weather";
import { Prediction } from "@/types/prediction";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// async function handleResponse<T>(res: Response): Promise<T> {
//   if (!res.ok) {
//     const errorBody = await res.json().catch(() => ({}));
//     throw new Error(errorBody.detail || "Something went wrong");
//   }
//   return res.json();
// }



async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    let message = "Something went wrong";
    if (typeof errorBody.detail === "string") {
      message = errorBody.detail;
    } else if (Array.isArray(errorBody.detail)) {
      message = errorBody.detail.map((e: any) => e.msg || JSON.stringify(e)).join(", ");
    }
    throw new Error(message);
  }
  return res.json();
}

export async function signupFarmer(
  payload: FarmerCreatePayload
): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<AuthResponse>(res);
}

export async function loginFarmer(
  payload: FarmerLoginPayload
): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<AuthResponse>(res);
}

export async function getCurrentFarmer(token: string): Promise<FarmerProfile> {
  const res = await fetch(`${API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse<FarmerProfile>(res);
}

export async function createFarm(
  payload: FarmCreatePayload,
  token: string
): Promise<Farm> {
  const res = await fetch(`${API_URL}/farms/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handleResponse<Farm>(res);
}

export async function getMyFarms(token: string): Promise<Farm[]> {
  const res = await fetch(`${API_URL}/farms/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse<Farm[]>(res);
}

export async function deleteFarm(farmId: number, token: string): Promise<void> {
  const res = await fetch(`${API_URL}/farms/${farmId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Failed to delete farm");
  }
}

export async function getFarmById(farmId: number, token: string): Promise<Farm> {
  const res = await fetch(`${API_URL}/farms/${farmId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse<Farm>(res);
}

export async function getFarmWeather(farmId: number, token: string): Promise<Weather> {
  const res = await fetch(`${API_URL}/weather/farm/${farmId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse<Weather>(res);
}

export async function getFarmPrediction(farmId: number, token: string): Promise<Prediction> {
  const res = await fetch(`${API_URL}/predict/farm/${farmId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse<Prediction>(res);
}

export async function changePassword(
  current_password: string,
  new_password: string,
  token: string
): Promise<{ message: string }> {
  const res = await fetch(`${API_URL}/auth/change-password`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ current_password, new_password }),
  });
  return handleResponse<{ message: string }>(res);
}

export async function translateText(
  text: string,
  target_locale: string,
  token: string
): Promise<string> {
  const res = await fetch(`${API_URL}/translate/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ text, target_locale }),
  });
  const data = await handleResponse<{ translated_text: string }>(res);
  return data.translated_text;
}

export interface PredictionHistoryEntry {
  id: number;
  irrigation_need: string;
  confidence: number;
  water_liters: number;
  created_at: string;
}

// export async function getFarmPredictionHistory(
//   farmId: number,
//   token: string
// ): Promise<{ entries: PredictionHistoryEntry[] }> {
//   const res = await fetch(`${API_URL}/predict/farm/${farmId}/history`, {
//     headers: { Authorization: `Bearer ${token}` },
//   });
//   return handleResponse<{ entries: PredictionHistoryEntry[] }>(res);
// }



export interface PredictionHistoryEntry {
  id: number;
  irrigation_need: string;
  confidence: number;
  water_liters: number;
  next_irrigation_in_days: number;
  created_at: string;
}

export async function getFarmPredictionHistory(
  farmId: number,
  token: string
): Promise<{ entries: PredictionHistoryEntry[] }> {
  const res = await fetch(`${API_URL}/predict/farm/${farmId}/history`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse<{ entries: PredictionHistoryEntry[] }>(res);
}

export async function textToSpeech(
  text: string,
  locale: string,
  token: string
): Promise<string | null> {
  const res = await fetch(`${API_URL}/tts/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ text, locale }),
  });
  const data = await handleResponse<{ audio_base64: string | null }>(res);
  return data.audio_base64;
}

export async function getVapidPublicKey(): Promise<string> {
  const res = await fetch(`${API_URL}/notifications/vapid-public-key`);
  const data = await handleResponse<{ public_key: string }>(res);
  return data.public_key;
}

export async function subscribeToPush(
  subscription: { endpoint: string; p256dh_key: string; auth_key: string },
  token: string
): Promise<void> {
  await fetch(`${API_URL}/notifications/push-subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(subscription),
  });
}

export interface NotificationSettings {
  id: number;
  farm_id: number;
  alert_threshold: string;
  push_enabled: boolean;
  sms_enabled: boolean;
  email_enabled: boolean;
  alert_phone_number: string | null;
  supervisor_email: string | null;
}

export async function getNotificationSettings(farmId: number, token: string): Promise<NotificationSettings> {
  const res = await fetch(`${API_URL}/notifications/farm/${farmId}/settings`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse<NotificationSettings>(res);
}

export async function updateNotificationSettings(
  farmId: number,
  payload: Omit<NotificationSettings, "id" | "farm_id">,
  token: string
): Promise<NotificationSettings> {
  const res = await fetch(`${API_URL}/notifications/farm/${farmId}/settings`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return handleResponse<NotificationSettings>(res);
}

// export interface AlertEntry {
//   id: number;
//   farm_id: number;
//   farm_name: string;
//   irrigation_need: string;
//   message: string;
//   is_read: boolean;
//   created_at: string;
// }

// export async function getMyAlerts(token: string): Promise<{ alerts: AlertEntry[]; unread_count: number }> {
//   const res = await fetch(`${API_URL}/notifications/alerts`, {
//     headers: { Authorization: `Bearer ${token}` },
//   });
//   return handleResponse<{ alerts: AlertEntry[]; unread_count: number }>(res);
// }




export interface AlertEntry {
  id: number;
  farm_id: number;
  farm_name: string;
  alert_type: string;
  priority: string;
  irrigation_need: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AlertListResponse {
  alerts: AlertEntry[];
  unread_count: number;
  irrigation_count: number;
  weather_count: number;
  system_count: number;
  high_priority_count: number;
  medium_priority_count: number;
  low_priority_count: number;
  farms_with_alerts: { farm_name: string; count: number }[];
}

export async function getMyAlerts(token: string): Promise<AlertListResponse> {
  const res = await fetch(`${API_URL}/notifications/alerts`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse<AlertListResponse>(res);
}



// # till this above 

export async function markAlertRead(alertId: number, token: string): Promise<void> {
  await fetch(`${API_URL}/notifications/alerts/${alertId}/read`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
  });
}

// export async function markAllAlertsRead(token: string): Promise<void> {
//   await fetch(`${API_URL}/notifications/alerts/read-all`, {
//     method: "PUT",
//     headers: { Authorization: `Bearer ${token}` },
//   });
// }



export async function markAllAlertsRead(token: string): Promise<void> {
  const res = await handleResponse<{ message: string }>(
    await fetch(`${API_URL}/notifications/alerts/read-all`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    })
  );
}

































// import {
//   FarmerCreatePayload,
//   FarmerLoginPayload,
//   FarmerProfile,
//   AuthResponse,
// } from "@/types/farmer";

// import { FarmCreatePayload, Farm } from "@/types/farm";
// import { Weather } from "@/types/weather";
// import { Prediction } from "@/types/prediction";

// const API_URL = process.env.NEXT_PUBLIC_API_URL;

// async function handleResponse<T>(res: Response): Promise<T> {
//   if (!res.ok) {
//     const errorBody = await res.json().catch(() => ({}));
//     throw new Error(errorBody.detail || "Something went wrong");
//   }
//   return res.json();
// }

// export async function signupFarmer(
//   payload: FarmerCreatePayload
// ): Promise<AuthResponse> {
//   const res = await fetch(`${API_URL}/auth/signup`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload),
//   });
//   return handleResponse<AuthResponse>(res);
// }

// export async function loginFarmer(
//   payload: FarmerLoginPayload
// ): Promise<AuthResponse> {
//   const res = await fetch(`${API_URL}/auth/login`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload),
//   });
//   return handleResponse<AuthResponse>(res);
// }

// export async function getCurrentFarmer(token: string): Promise<FarmerProfile> {
//   const res = await fetch(`${API_URL}/auth/me`, {
//     headers: { Authorization: `Bearer ${token}` },
//   });
//   return handleResponse<FarmerProfile>(res);
// }

// export async function createFarm(
//   payload: FarmCreatePayload,
//   token: string
// ): Promise<Farm> {
//   const res = await fetch(`${API_URL}/farms/`, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//     body: JSON.stringify(payload),
//   });
//   return handleResponse<Farm>(res);
// }

// export async function getMyFarms(token: string): Promise<Farm[]> {
//   const res = await fetch(`${API_URL}/farms/`, {
//     headers: { Authorization: `Bearer ${token}` },
//   });
//   return handleResponse<Farm[]>(res);
// }

// export async function deleteFarm(farmId: number, token: string): Promise<void> {
//   const res = await fetch(`${API_URL}/farms/${farmId}`, {
//     method: "DELETE",
//     headers: { Authorization: `Bearer ${token}` },
//   });
//   if (!res.ok) {
//     const errorBody = await res.json().catch(() => ({}));
//     throw new Error(errorBody.detail || "Failed to delete farm");
//   }
// }

// export async function getFarmById(farmId: number, token: string): Promise<Farm> {
//   const res = await fetch(`${API_URL}/farms/${farmId}`, {
//     headers: { Authorization: `Bearer ${token}` },
//   });
//   return handleResponse<Farm>(res);
// }

// export async function getFarmWeather(farmId: number, token: string): Promise<Weather> {
//   const res = await fetch(`${API_URL}/weather/farm/${farmId}`, {
//     headers: { Authorization: `Bearer ${token}` },
//   });
//   return handleResponse<Weather>(res);
// }

// export async function getFarmPrediction(farmId: number, token: string): Promise<Prediction> {
//   const res = await fetch(`${API_URL}/predict/farm/${farmId}`, {
//     headers: { Authorization: `Bearer ${token}` },
//   });
//   return handleResponse<Prediction>(res);
// }

// export async function changePassword(
//   current_password: string,
//   new_password: string,
//   token: string
// ): Promise<{ message: string }> {
//   const res = await fetch(`${API_URL}/auth/change-password`, {
//     method: "PUT",
//     headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
//     body: JSON.stringify({ current_password, new_password }),
//   });
//   return handleResponse<{ message: string }>(res);
// }