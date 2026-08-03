"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { FarmerProfile } from "@/types/farmer";
import { getCurrentFarmer } from "@/lib/api";

interface AuthContextType {
  farmer: FarmerProfile | null;
  token: string | null;
  loading: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [farmer, setFarmer] = useState<FarmerProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // On first load, check if a token is already saved and still valid
  useEffect(() => {
    const savedToken = localStorage.getItem("access_token");
    if (!savedToken) {
      setLoading(false);
      return;
    }

    getCurrentFarmer(savedToken)
      .then((profile) => {
        setFarmer(profile);
        setToken(savedToken);
      })
      .catch(() => {
        localStorage.removeItem("access_token");
      })
      .finally(() => setLoading(false));
  }, []);

  function login(newToken: string) {
    localStorage.setItem("access_token", newToken);
    setToken(newToken);
    getCurrentFarmer(newToken).then(setFarmer);
  }

  function logout() {
    localStorage.removeItem("access_token");
    setToken(null);
    setFarmer(null);
  }

  return (
    <AuthContext.Provider value={{ farmer, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}