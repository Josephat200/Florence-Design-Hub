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
  pending: "bg-yellow-500/10 text-yellow-400",
  processing: "bg-blue-500/10 text-blue-400",
  completed: "bg-green-500/10 text-green-400",
  failed: "bg-red-500/10 text-red-400",
};

const STATUSES = ["pending", "processing", "completed", "failed"];

export default function Payments() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  const { data: payments = [], isLoading } = useQuery({ queryKey: ["admin-payments"], queryFn: () => apiFetch("/payments") });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => apiFetch(`/payments/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-payments"] }),
  });

  const filtered = payments.filter((p: any) => {
    if (filter !== "all" && p.status !== filter) return false;
    if (methodFilter !== "all" && p.method !== methodFilter) return false;
    return true;
  });

  const totalRevenue = payments.filter((p: any) => p.status === "completed").reduce((s: number, p: any) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Payments</h1>
          <p className="text-muted-foreground mt-1">Total Revenue: <span className="text-green-400 font-semibold">KES {totalRevenue.toLocaleString()}</span></p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <select value={filter} onChange={e => setFilter(e.target.value)} className="bg-card border border-border rounded-lg px-3 py-2 text-sm text-white">
            <option value="all">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
          <select value={methodFilter} onChange={e => setMethodFilter(e.target.value)} className="bg-card border border-border rounded-lg px-3 py-2 text-sm text-white">
            <option value="all">All Methods</option>
            <option value="mpesa">M-Pesa</option>
            <option value="bank">Bank</option>
          </select>
        </div>
      </div>

      {isLoading ? <div className="text-center py-12 text-muted-foreground">Loading...</div> : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-background/50">
              {["Reference", "User ID", "Amount (KES)", "Method", "Description", "Status", "Date", "Action"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {filtered.map((p: any) => (
                <tr key={p.id} className="border-b border-border/50 hover:bg-accent/5">
                  <td className="px-4 py-3 font-mono text-xs text-white">{p.reference}</td>
                  <td className="px-4 py-3 text-muted-foreground">#{p.userId}</td>
                  <td className="px-4 py-3 font-semibold text-white">{Number(p.amount).toLocaleString()}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs uppercase">{p.method}</span></td>
                  <td className="px-4 py-3 text-muted-foreground max-w-[150px] truncate">{p.description}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[p.status] || ""}`}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{p.createdAt ? format(new Date(p.createdAt), "MMM d, yy") : ""}</td>
                  <td className="px-4 py-3">
                    <select value={p.status} onChange={e => updateMutation.mutate({ id: p.id, status: e.target.value })} className="bg-background border border-border rounded px-2 py-1 text-xs text-white">
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={8} className="text-center py-8 text-muted-foreground">No payments found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
