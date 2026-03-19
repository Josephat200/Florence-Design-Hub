import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Building2 } from "lucide-react";

const API = "/api/admin";
function authHeaders() { return { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("florence_admin_token")}` }; }
async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${API}${path}`, { ...options, headers: { ...authHeaders(), ...(options?.headers ?? {}) } });
  if (!res.ok) throw new Error((await res.json()).error || "Request failed");
  return res.json();
}

const EMPTY = { name: "", industry: "", description: "", logoUrl: "" };

export default function ShowcaseClients() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const { data: clients = [], isLoading } = useQuery({ queryKey: ["admin-clients-showcase"], queryFn: () => apiFetch("/clients-showcase") });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiFetch("/clients-showcase", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-clients-showcase"] }); setShowForm(false); setForm(EMPTY); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/clients-showcase/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-clients-showcase"] }),
  });

  const f = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Showcase Clients</h1><p className="text-muted-foreground mt-1">Manage "Clients We've Worked With" on the main website</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium text-sm"><Plus className="w-4 h-4" />Add Client</button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">Add Showcase Client</h2>
          <div className="grid grid-cols-2 gap-4">
            {[["Company Name *", "name"], ["Industry *", "industry"], ["Logo URL", "logoUrl"], ["Description", "description"]].map(([label, key]) => (
              <div key={key}><label className="block text-sm text-muted-foreground mb-1">{label}</label><input value={(form as any)[key]} onChange={e => f(key, e.target.value)} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-white" /></div>
            ))}
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => createMutation.mutate(form)} disabled={!form.name || !form.industry || createMutation.isPending} className="px-6 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50">{createMutation.isPending ? "Adding..." : "Add Client"}</button>
            <button onClick={() => { setShowForm(false); setForm(EMPTY); }} className="px-6 py-2 bg-card border border-border rounded-lg text-sm text-muted-foreground">Cancel</button>
          </div>
        </div>
      )}

      {isLoading ? <div className="text-center py-12 text-muted-foreground">Loading...</div> : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {clients.map((c: any) => (
            <div key={c.id} className="bg-card border border-border rounded-xl p-5 flex items-center justify-between group">
              <div className="flex items-center gap-3">
                {c.logoUrl ? <img src={c.logoUrl} alt={c.name} className="w-10 h-10 object-contain rounded" /> : <div className="w-10 h-10 bg-primary/10 rounded flex items-center justify-center"><Building2 className="w-5 h-5 text-primary" /></div>}
                <div>
                  <p className="font-medium text-white">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.industry}</p>
                </div>
              </div>
              <button onClick={() => { if (confirm("Remove this client?")) deleteMutation.mutate(c.id); }} className="opacity-0 group-hover:opacity-100 p-1.5 text-destructive hover:bg-destructive/10 rounded-lg transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          ))}
          {clients.length === 0 && <div className="col-span-3 text-center py-12 text-muted-foreground">No showcase clients added yet.</div>}
        </div>
      )}
    </div>
  );
}
