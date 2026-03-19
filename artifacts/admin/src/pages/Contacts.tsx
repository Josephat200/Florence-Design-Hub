import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { MessageSquare, Trash2, Reply, CheckCircle, Clock } from "lucide-react";

const API = "/api/admin";
function getToken() { return localStorage.getItem("florence_admin_token"); }
function authHeaders() { return { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }; }

async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${API}${path}`, { ...options, headers: { ...authHeaders(), ...(options?.headers ?? {}) } });
  if (!res.ok) throw new Error((await res.json()).error || "Request failed");
  return res.json();
}

export default function Contacts() {
  const qc = useQueryClient();
  const [replyingId, setReplyingId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const [filter, setFilter] = useState<"all" | "replied" | "pending">("all");

  const { data: contacts = [], isLoading } = useQuery({ queryKey: ["admin-contacts"], queryFn: () => apiFetch("/contacts") });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/contacts/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-contacts"] }),
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, reply }: { id: number; reply: string }) => apiFetch(`/contacts/${id}/reply`, { method: "POST", body: JSON.stringify({ reply }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-contacts"] }); setReplyingId(null); setReplyText(""); },
  });

  const filtered = contacts.filter((c: any) => {
    if (filter === "replied") return c.replied;
    if (filter === "pending") return !c.replied;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Contact Messages</h1>
          <p className="text-muted-foreground mt-1">Messages submitted via the company website</p>
        </div>
        <div className="flex gap-2">
          {(["all", "pending", "replied"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${filter === f ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground border border-border hover:bg-accent"}`}>{f}</button>
          ))}
        </div>
      </div>

      {isLoading ? <div className="text-center py-12 text-muted-foreground">Loading...</div> : (
        <div className="space-y-4">
          {filtered.length === 0 && <div className="text-center py-12 text-muted-foreground">No messages found.</div>}
          {filtered.map((c: any) => (
            <div key={c.id} className="bg-card border border-border rounded-xl p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <MessageSquare className="w-4 h-4 text-primary" />
                    <span className="font-semibold text-white">{c.name}</span>
                    <span className="text-sm text-muted-foreground">{c.email}</span>
                    {c.phone && <span className="text-sm text-muted-foreground">· {c.phone}</span>}
                    {c.replied ? (
                      <span className="flex items-center gap-1 text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full"><CheckCircle className="w-3 h-3" />Replied</span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded-full"><Clock className="w-3 h-3" />Pending</span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-white mb-1">Re: {c.subject}</p>
                  <p className="text-sm text-muted-foreground">{c.message}</p>
                  {c.replied && c.replyText && (
                    <div className="mt-3 p-3 bg-primary/10 border border-primary/20 rounded-lg">
                      <p className="text-xs text-primary font-medium mb-1">Your Reply:</p>
                      <p className="text-sm text-white">{c.replyText}</p>
                    </div>
                  )}
                  {replyingId === c.id && (
                    <div className="mt-3 space-y-2">
                      <textarea value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Type your reply..." className="w-full bg-background border border-border rounded-lg p-3 text-sm text-white placeholder:text-muted-foreground resize-none" rows={3} />
                      <div className="flex gap-2">
                        <button onClick={() => replyMutation.mutate({ id: c.id, reply: replyText })} disabled={!replyText.trim() || replyMutation.isPending} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50">Send Reply</button>
                        <button onClick={() => { setReplyingId(null); setReplyText(""); }} className="px-4 py-2 bg-card border border-border rounded-lg text-sm text-muted-foreground">Cancel</button>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-muted-foreground">{c.createdAt ? format(new Date(c.createdAt), "MMM d, yyyy") : ""}</span>
                  {!c.replied && (
                    <button onClick={() => { setReplyingId(c.id); setReplyText(""); }} className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors" title="Reply"><Reply className="w-4 h-4" /></button>
                  )}
                  <button onClick={() => { if (confirm("Delete this message?")) deleteMutation.mutate(c.id); }} className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors" title="Delete"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
