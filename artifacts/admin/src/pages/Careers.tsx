import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from "lucide-react";

const API = "/api/admin";
function authHeaders() { return { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("florence_admin_token")}` }; }
async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${API}${path}`, { ...options, headers: { ...authHeaders(), ...(options?.headers ?? {}) } });
  if (!res.ok) throw new Error((await res.json()).error || "Request failed");
  return res.json();
}

const EMPTY = { title: "", department: "", type: "full-time", location: "", description: "", requirements: "", salary: "", isOpen: true };

export default function Careers() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(EMPTY);

  const { data: careers = [], isLoading } = useQuery({ queryKey: ["admin-careers"], queryFn: () => apiFetch("/careers") });

  const saveMutation = useMutation({
    mutationFn: (data: any) => editing
      ? apiFetch(`/careers/${editing.id}`, { method: "PATCH", body: JSON.stringify(data) })
      : apiFetch("/careers", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-careers"] }); setShowForm(false); setEditing(null); setForm(EMPTY); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/careers/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-careers"] }),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isOpen }: { id: number; isOpen: boolean }) => apiFetch(`/careers/${id}`, { method: "PATCH", body: JSON.stringify({ isOpen }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-careers"] }),
  });

  function openEdit(c: any) { setEditing(c); setForm({ title: c.title, department: c.department, type: c.type, location: c.location, description: c.description, requirements: c.requirements || "", salary: c.salary || "", isOpen: c.isOpen }); setShowForm(true); }

  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Career Postings</h1><p className="text-muted-foreground mt-1">Manage job openings shown on the website</p></div>
        <button onClick={() => { setEditing(null); setForm(EMPTY); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium text-sm"><Plus className="w-4 h-4" />New Posting</button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">{editing ? "Edit Posting" : "New Job Posting"}</h2>
          <div className="grid grid-cols-2 gap-4">
            {[["Title", "title"], ["Department", "department"], ["Location", "location"], ["Salary", "salary"]].map(([label, key]) => (
              <div key={key}><label className="block text-sm text-muted-foreground mb-1">{label}</label><input value={form[key]} onChange={e => f(key, e.target.value)} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-white" /></div>
            ))}
            <div><label className="block text-sm text-muted-foreground mb-1">Type</label>
              <select value={form.type} onChange={e => f("type", e.target.value)} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-white">
                {["full-time", "part-time", "contract", "internship"].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-3 pt-5">
              <label className="text-sm text-muted-foreground">Open for Applications</label>
              <input type="checkbox" checked={form.isOpen} onChange={e => f("isOpen", e.target.checked)} className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 space-y-3">
            <div><label className="block text-sm text-muted-foreground mb-1">Description</label><textarea value={form.description} onChange={e => f("description", e.target.value)} rows={3} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-white resize-none" /></div>
            <div><label className="block text-sm text-muted-foreground mb-1">Requirements</label><textarea value={form.requirements} onChange={e => f("requirements", e.target.value)} rows={2} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-white resize-none" /></div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending} className="px-6 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50">{saveMutation.isPending ? "Saving..." : "Save"}</button>
            <button onClick={() => { setShowForm(false); setEditing(null); }} className="px-6 py-2 bg-card border border-border rounded-lg text-sm text-muted-foreground">Cancel</button>
          </div>
        </div>
      )}

      {isLoading ? <div className="text-center py-12 text-muted-foreground">Loading...</div> : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-background/50">
              {["Title", "Department", "Type", "Location", "Status", "Actions"].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase">{h}</th>)}
            </tr></thead>
            <tbody>
              {careers.map((c: any) => (
                <tr key={c.id} className="border-b border-border/50 hover:bg-accent/5">
                  <td className="px-4 py-3 font-medium text-white">{c.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.department}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs capitalize">{c.type}</span></td>
                  <td className="px-4 py-3 text-muted-foreground">{c.location}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleMutation.mutate({ id: c.id, isOpen: !c.isOpen })} className="flex items-center gap-1 text-xs font-medium">
                      {c.isOpen ? <><ToggleRight className="w-4 h-4 text-green-400" /><span className="text-green-400">Open</span></> : <><ToggleLeft className="w-4 h-4 text-muted-foreground" /><span className="text-muted-foreground">Closed</span></>}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(c)} className="p-1.5 text-primary hover:bg-primary/10 rounded-lg"><Pencil className="w-3.5 h-3.5" /></button>
                      <button onClick={() => { if (confirm("Delete posting?")) deleteMutation.mutate(c.id); }} className="p-1.5 text-destructive hover:bg-destructive/10 rounded-lg"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {careers.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">No career postings found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
