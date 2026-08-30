"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getMyAlerts } from "@/lib/api";
import MobileBottomNav from "@/components/MobileBottomNav";

export default function MobileBottomNavWrapper() {
  const { token } = useAuth();
  const [unreadAlertCount, setUnreadAlertCount] = useState(0);

  useEffect(() => {
    if (!token) return;
    async function poll() {
      try {
        const data = await getMyAlerts(token!);
        setUnreadAlertCount(data.unread_count);
      } catch {}
    }
    poll();
    const interval = setInterval(poll, 30000);
    return () => clearInterval(interval);
  }, [token]);

  return <MobileBottomNav unreadAlertCount={unreadAlertCount} />;
}