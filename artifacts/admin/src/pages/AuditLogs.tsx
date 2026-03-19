import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Shield, Activity } from "lucide-react";

const API = "/api/admin";
function authHeaders() { return { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("florence_admin_token")}` }; }
async function apiFetch(path: string) {
  const res = await fetch(`${API}${path}`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

const ACTION_COLORS: Record<string, string> = {
  login: "text-blue-400",
  create_project: "text-green-400",
  update_project: "text-yellow-400",
  delete_project: "text-red-400",
  create_career: "text-green-400",
  update_career: "text-yellow-400",
  delete_career: "text-red-400",
  create_admin_user: "text-purple-400",
  update_admin_user: "text-yellow-400",
  delete_admin_user: "text-red-400",
  reset_password: "text-orange-400",
  delete_appointment: "text-red-400",
  update_appointment: "text-yellow-400",
  reply_contact: "text-blue-400",
  delete_contact: "text-red-400",
  update_payment: "text-yellow-400",
  create_client: "text-green-400",
  delete_client: "text-red-400",
  update_settings: "text-purple-400",
  delete_website_user: "text-red-400",
};

export default function AuditLogs() {
  const { data: logs = [], isLoading } = useQuery({ queryKey: ["admin-audit-logs"], queryFn: () => apiFetch("/audit-logs") });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Audit Logs</h1>
          <p className="text-muted-foreground mt-1">Complete trail of all admin actions — {logs.length} entries</p>
        </div>
        <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-4 py-2">
          <Shield className="w-4 h-4 text-primary" />
          <span className="text-sm text-muted-foreground">Tamper-proof audit trail</span>
        </div>
      </div>

      {isLoading ? <div className="text-center py-12 text-muted-foreground">Loading...</div> : (
        <div className="space-y-1">
          {logs.map((log: any) => (
            <div key={log.id} className="bg-card border border-border/50 rounded-lg px-4 py-3 flex items-center gap-4 hover:bg-accent/5 transition-colors">
              <Activity className="w-4 h-4 text-muted-foreground shrink-0" />
              <div className="flex-1 flex items-center gap-3 text-sm flex-wrap">
                <span className="font-medium text-white">{log.adminName}</span>
                <span className={`font-mono text-xs font-medium ${ACTION_COLORS[log.action] || "text-muted-foreground"}`}>{log.action.replace(/_/g, " ")}</span>
                <span className="text-muted-foreground capitalize">{log.resource}</span>
                {log.resourceId && <span className="text-muted-foreground text-xs">#{log.resourceId}</span>}
                {log.details && <span className="text-muted-foreground text-xs truncate max-w-[200px]">— {log.details}</span>}
              </div>
              <span className="text-xs text-muted-foreground shrink-0">{log.timestamp ? format(new Date(log.timestamp), "MMM d, yyyy HH:mm") : ""}</span>
            </div>
          ))}
          {logs.length === 0 && <div className="text-center py-12 text-muted-foreground">No audit logs found.</div>}
        </div>
      )}
    </div>
  );
}
