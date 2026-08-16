"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { changePassword } from "@/lib/api";
import { User, Mail, Phone, MapPin, Lock } from "lucide-react";

export default function SettingsPage() {
  const { farmer, token, loading } = useAuth();
  const router = useRouter();
  const t = useTranslations("settingsPage");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (loading) return null;
  if (!farmer) {
    router.push("/login");
    return null;
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!token) return;

    setSaving(true);
    try {
      const res = await changePassword(currentPassword, newPassword, token);
      setMessage(res.message);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update password");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">{t("title")}</h1>
          <p className="text-slate-500 text-sm mt-1">{t("subtitle")}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-6">
          <h2 className="font-semibold text-slate-900 mb-4">{t("profile")}</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <User className="w-4 h-4 text-slate-400" /> <span className="text-slate-500">{t("name")}</span> <span className="text-slate-900 font-medium">{farmer.full_name}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-slate-400" /> <span className="text-slate-500">{t("email")}</span> <span className="text-slate-900 font-medium">{farmer.email}</span>
            </div>
            {farmer.phone && (
              <div className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-slate-400" /> <span className="text-slate-500">{t("phone")}</span> <span className="text-slate-900 font-medium">{farmer.phone}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="w-4 h-4 text-slate-400" /> <span className="text-slate-500">{t("location")}</span> <span className="text-slate-900 font-medium">{farmer.district}, {farmer.state}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">{t("changePassword")}</h2>

          {message && <div className="mb-4 p-3 bg-green-50 text-green-700 text-sm rounded-lg">{message}</div>}
          {error && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3">
              <Lock className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <input type="password" placeholder={t("currentPasswordPlaceholder")} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required className="w-full text-sm text-slate-900 outline-none" />
            </div>
            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3">
              <Lock className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <input type="password" placeholder={t("newPasswordPlaceholder")} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} className="w-full text-sm text-slate-900 outline-none" />
            </div>
            <button type="submit" disabled={saving} className="bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition">
              {saving ? t("updating") : t("updatePassword")}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}




















// "use client";

// import { useState } from "react";
// import { useAuth } from "@/context/AuthContext";
// import { useRouter } from "next/navigation";
// import { changePassword } from "@/lib/api";
// import { User, Mail, Phone, MapPin, Lock } from "lucide-react";

// export default function SettingsPage() {
//   const { farmer, token, loading } = useAuth();
//   const router = useRouter();

//   const [currentPassword, setCurrentPassword] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const [message, setMessage] = useState<string | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [saving, setSaving] = useState(false);

//   if (loading) return null;
//   if (!farmer) {
//     router.push("/login");
//     return null;
//   }

//   async function handlePasswordSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     setError(null);
//     setMessage(null);
//     if (!token) return;

//     setSaving(true);
//     try {
//       const res = await changePassword(currentPassword, newPassword, token);
//       setMessage(res.message);
//       setCurrentPassword("");
//       setNewPassword("");
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Failed to update password");
//     } finally {
//       setSaving(false);
//     }
//   }

//   return (
//     <div className="p-4 md:p-8">
//       <div className="max-w-2xl mx-auto">
//         <div className="mb-6">
//           <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
//           <p className="text-slate-500 text-sm mt-1">Manage your account details and password.</p>
//         </div>

//         <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-6">
//           <h2 className="font-semibold text-slate-900 mb-4">Profile</h2>
//           <div className="space-y-3">
//             <div className="flex items-center gap-3 text-sm">
//               <User className="w-4 h-4 text-slate-400" /> <span className="text-slate-500">Name:</span> <span className="text-slate-900 font-medium">{farmer.full_name}</span>
//             </div>
//             <div className="flex items-center gap-3 text-sm">
//               <Mail className="w-4 h-4 text-slate-400" /> <span className="text-slate-500">Email:</span> <span className="text-slate-900 font-medium">{farmer.email}</span>
//             </div>
//             {farmer.phone && (
//               <div className="flex items-center gap-3 text-sm">
//                 <Phone className="w-4 h-4 text-slate-400" /> <span className="text-slate-500">Phone:</span> <span className="text-slate-900 font-medium">{farmer.phone}</span>
//               </div>
//             )}
//             <div className="flex items-center gap-3 text-sm">
//               <MapPin className="w-4 h-4 text-slate-400" /> <span className="text-slate-500">Location:</span> <span className="text-slate-900 font-medium">{farmer.district}, {farmer.state}</span>
//             </div>
//           </div>
//         </div>

//         <div className="bg-white rounded-2xl border border-slate-100 p-6">
//           <h2 className="font-semibold text-slate-900 mb-4">Change Password</h2>

//           {message && <div className="mb-4 p-3 bg-green-50 text-green-700 text-sm rounded-lg">{message}</div>}
//           {error && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}

//           <form onSubmit={handlePasswordSubmit} className="space-y-4">
//             <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3">
//               <Lock className="w-4 h-4 text-slate-400 flex-shrink-0" />
//               <input type="password" placeholder="Current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required className="w-full text-sm text-slate-900 outline-none" />
//             </div>
//             <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3">
//               <Lock className="w-4 h-4 text-slate-400 flex-shrink-0" />
//               <input type="password" placeholder="New password (min 6 characters)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} className="w-full text-sm text-slate-900 outline-none" />
//             </div>
//             <button type="submit" disabled={saving} className="bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition">
//               {saving ? "Updating..." : "Update Password"}
//             </button>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }