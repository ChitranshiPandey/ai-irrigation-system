// import Sidebar from "@/components/Sidebar";

// export default function DashboardLayout({ children }: { children: React.ReactNode }) {
//   return (
//     <div className="flex min-h-screen bg-slate-50">
//       <Sidebar />
//       <main className="flex-1 min-w-0">{children}</main>
//     </div>
//   );
// }

import Sidebar from "@/components/Sidebar";
import NotificationBell from "@/components/NotificationBell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-50">
        <NotificationBell variant="light" />
      </div>
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}