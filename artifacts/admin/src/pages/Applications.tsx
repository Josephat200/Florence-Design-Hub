import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";

const API = "/api/admin";
function authHeaders() { return { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("florence_admin_token")}` }; }
async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${API}${path}`, { ...options, headers: { ...authHeaders(), ...(options?.headers ?? {}) } });
  if (!res.ok) throw new Error((await res.json()).error || "Request failed");
  return res.json();
}

const STATUS_COLORS: Record<string, string> = {
  received: "bg-blue-500/10 text-blue-400",
  reviewing: "bg-yellow-500/10 text-yellow-400",
  shortlisted: "bg-purple-500/10 text-purple-400",
  rejected: "bg-red-500/10 text-red-400",
  hired: "bg-green-500/10 text-green-400",
};

const STATUSES = ["received", "reviewing", "shortlisted", "rejected", "hired"];

export default function Applications() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState("all");

  const { data: applications = [], isLoading } = useQuery({ queryKey: ["admin-applications"], queryFn: () => apiFetch("/applications") });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => apiFetch(`/applications/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-applications"] }),
  });

  const filtered = filter === "all" ? applications : applications.filter((a: any) => a.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Job Applications</h1><p className="text-muted-foreground mt-1">Review and manage career applications from the website</p></div>
        <div className="flex gap-2 flex-wrap">
          {["all", ...STATUSES].map(s => (
            <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${filter === s ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground border border-border hover:bg-accent"}`}>{s}</button>
          ))}
        </div>
      </div>

      {isLoading ? <div className="text-center py-12 text-muted-foreground">Loading...</div> : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-background/50">
              {["Applicant", "Email", "Career ID", "Status", "Applied", "Update Status"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {filtered.map((a: any) => (
                <tr key={a.id} className="border-b border-border/50 hover:bg-accent/5">
                  <td className="px-4 py-3 font-medium text-white">{a.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{a.email}</td>
                  <td className="px-4 py-3 text-muted-foreground">#{a.careerId}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[a.status] || "bg-muted text-muted-foreground"}`}>{a.status}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{a.createdAt ? format(new Date(a.createdAt), "MMM d, yyyy") : ""}</td>
                  <td className="px-4 py-3">
                    <select value={a.status} onChange={e => updateMutation.mutate({ id: a.id, status: e.target.value })} className="bg-background border border-border rounded px-2 py-1 text-xs text-white">
                      {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">No applications found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
