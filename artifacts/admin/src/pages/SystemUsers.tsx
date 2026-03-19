import React, { useState } from "react";
import { useAdminListAdminUsers, useAdminCreateAdminUser, useAdminDeleteAdminUser } from "@workspace/api-client-react";
import { getAuthOptions, formatDate } from "@/lib/utils";
import { Card, Button, Modal, Input, Label, Badge } from "@/components/ui";
import { ShieldAlert, Trash2, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const formSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(["admin", "manager", "editor", "support"]),
  department: z.string().optional(),
});

export default function SystemUsers() {
  const queryClient = useQueryClient();
  const { data: users, isLoading } = useAdminListAdminUsers({ request: getAuthOptions() });
  const deleteMut = useAdminDeleteAdminUser({ request: getAuthOptions(), mutation: { onSuccess: () => queryClient.invalidateQueries() } });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [generatedCreds, setGeneratedCreds] = useState<{email: string, pass: string} | null>(null);

  const createMut = useAdminCreateAdminUser({
    request: getAuthOptions(),
    mutation: { 
      onSuccess: (res) => { 
        queryClient.invalidateQueries(); 
        setGeneratedCreds({ email: res.admin.email, pass: res.generatedPassword });
      } 
    }
  });

  const { register, handleSubmit, reset } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { role: "support" }
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createMut.mutate({ data });
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setGeneratedCreds(null);
    reset();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-display font-bold text-destructive flex items-center gap-2">
            <ShieldAlert className="w-6 h-6" /> System Administrators
          </h1>
          <p className="text-muted-foreground">Manage internal staff access to this portal.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2"/> Add System User</Button>
      </div>

      <Card className="overflow-hidden border-destructive/20">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-white/[0.02] border-b border-white/[0.05]">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium">Department</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Added</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {isLoading ? (
                <tr><td colSpan={6} className="p-6 text-center">Loading...</td></tr>
              ) : users?.map((u) => (
                <tr key={u.id} className="hover:bg-white/[0.02]">
                  <td className="px-6 py-4">
                    <div className="font-medium text-white">{u.name}</div>
                    <div className="text-xs text-muted-foreground">{u.email}</div>
                  </td>
                  <td className="px-6 py-4 capitalize font-semibold text-primary">{u.role.replace('_', ' ')}</td>
                  <td className="px-6 py-4">{u.department || '-'}</td>
                  <td className="px-6 py-4">
                    {u.isActive ? <Badge variant="success">Active</Badge> : <Badge variant="destructive">Suspended</Badge>}
                  </td>
                  <td className="px-6 py-4">{formatDate(u.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    {u.role !== 'super_admin' && (
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => {
                        if(confirm("Delete this admin?")) deleteMut.mutate({ id: u.id });
                      }}>
                        <Trash2 className="w-4 h-4"/>
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={handleClose} title="Add System User">
        {generatedCreds ? (
          <div className="space-y-4 pt-4">
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <h3 className="text-emerald-400 font-bold mb-2">User Created Successfully!</h3>
              <p className="text-sm text-white mb-4">Please securely copy these credentials and share them with the user. The password cannot be viewed again.</p>
              <div className="space-y-2 font-mono text-sm bg-background p-3 rounded border border-border">
                <div><span className="text-muted-foreground">Email:</span> {generatedCreds.email}</div>
                <div><span className="text-muted-foreground">Password:</span> <span className="text-white font-bold">{generatedCreds.pass}</span></div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleClose}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input {...register("name")} />
            </div>
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input type="email" {...register("email")} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Role</Label>
                <select {...register("role")} className="flex h-11 w-full rounded-xl border border-input bg-background/50 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <option value="support">Support (View-only + Reply)</option>
                  <option value="editor">Editor (Manage Content)</option>
                  <option value="manager">Manager (Manage Content + Payments)</option>
                  <option value="admin">Admin (Full access except settings)</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Department</Label>
                <Input {...register("department")} placeholder="e.g. HR, Design" />
              </div>
            </div>
            <div className="pt-4 flex justify-end gap-3">
              <Button variant="ghost" type="button" onClick={handleClose}>Cancel</Button>
              <Button type="submit" isLoading={createMut.isPending}>Create User</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
