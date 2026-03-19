import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Trash2, Users } from "lucide-react";

const API = "/api/admin";
function authHeaders() { return { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("florence_admin_token")}` }; }
async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${API}${path}`, { ...options, headers: { ...authHeaders(), ...(options?.headers ?? {}) } });
  if (!res.ok) throw new Error((await res.json()).error || "Request failed");
  return res.json();
}

export default function WebsiteUsers() {
  const qc = useQueryClient();
  const { data: users = [], isLoading } = useQuery({ queryKey: ["admin-web-users"], queryFn: () => apiFetch("/clients-list") });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/clients-list/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-web-users"] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Website Users</h1>
          <p className="text-muted-foreground mt-1">Registered clients from the main Florence website — {users.length} total</p>
        </div>
        <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-4 py-2">
          <Users className="w-4 h-4 text-primary" />
          <span className="text-white font-semibold">{users.length}</span>
          <span className="text-muted-foreground text-sm">users</span>
        </div>
      </div>

      {isLoading ? <div className="text-center py-12 text-muted-foreground">Loading...</div> : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-background/50">
              {["ID", "Name", "Email", "Phone", "Role", "Joined", "Actions"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {users.map((u: any) => (
                <tr key={u.id} className="border-b border-border/50 hover:bg-accent/5">
                  <td className="px-4 py-3 text-muted-foreground">#{u.id}</td>
                  <td className="px-4 py-3 font-medium text-white">{u.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                  <td className="px-4 py-3 text-muted-foreground">{u.phone || "—"}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs capitalize">{u.role}</span></td>
                  <td className="px-4 py-3 text-muted-foreground">{u.createdAt ? format(new Date(u.createdAt), "MMM d, yyyy") : ""}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => { if (confirm(`Delete user ${u.name}? This cannot be undone.`)) deleteMutation.mutate(u.id); }} className="p-1.5 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-muted-foreground">No website users yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
