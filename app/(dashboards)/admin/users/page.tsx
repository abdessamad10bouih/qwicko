"use client";

import { useSession } from "next-auth/react";
import { Users } from "lucide-react";
import AdminUsersTable from "@/components/pages/admin/Adminuserstable";

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const adminId = (session?.user as any)?.id ?? "";

  return (
    <>
      <meta name="admin-id" content={adminId} />

      <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <Users className="h-5 w-5 text-blue-500" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-foreground tracking-tight">Utilisateurs</h1>
            <p className="text-sm text-muted-foreground">
              Gérer les comptes, les rôles et les permissions
            </p>
          </div>
        </div>

        {/* Full table with all controls */}
        <AdminUsersTable showControls compact={false} />
      </div>
    </>
  );
}
