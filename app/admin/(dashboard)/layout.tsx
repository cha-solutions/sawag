

import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminFooter } from "@/components/admin/AdminFooter";
import { LanguageProvider } from "@/contexts/LanguageContext";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <div className="min-h-screen flex flex-col bg-secondary/10">
        <AdminHeader />
        <main className="flex-1 container mx-auto px-4 py-8">
          {children}
        </main>
        <AdminFooter />
      </div>
    </LanguageProvider>
  );
}
