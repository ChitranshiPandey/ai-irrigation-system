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

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.detail || "Something went wrong");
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