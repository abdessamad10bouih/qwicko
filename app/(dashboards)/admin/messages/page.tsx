import { AdminChatPanel } from "@/components/pages/admin/messages/AdminChatPanel";

export default function AdminSupportPage() {
  return (
    <div className="flex flex-col h-screen bg-background p-4 md:p-6 gap-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Support utilisateurs</h1>
        <p className="text-sm text-muted-foreground">Répondez aux demandes d&apos;assistance en temps réel.</p>
      </div>
      <div className="flex-1 min-h-0">
        <AdminChatPanel />
      </div>
    </div>
  );
}