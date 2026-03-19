import React, { useState } from "react";
import { useAdminListProjects, useAdminCreateProject, useAdminUpdateProject, useAdminDeleteProject } from "@workspace/api-client-react";
import { getAuthOptions, formatDate } from "@/lib/utils";
import { Card, Button, Modal, Input, Label, Textarea, Badge } from "@/components/ui";
import { Plus, Edit2, Trash2, Image as ImageIcon, Check } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const formSchema = z.object({
  title: z.string().min(1, "Title required"),
  category: z.string().min(1, "Category required"),
  description: z.string().min(1, "Description required"),
  imageUrl: z.string().url("Must be a valid URL"),
  vrUrl: z.string().optional().or(z.literal('')),
  completionYear: z.string().optional(),
  location: z.string().optional(),
  client: z.string().optional(),
  featured: z.boolean().default(false),
});

export default function Projects() {
  const queryClient = useQueryClient();
  const { data: projects, isLoading } = useAdminListProjects(undefined, { request: getAuthOptions() });
  const deleteMut = useAdminDeleteProject({ request: getAuthOptions() });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const createMut = useAdminCreateProject({
    request: getAuthOptions(),
    mutation: { onSuccess: () => { queryClient.invalidateQueries(); setIsModalOpen(false); } }
  });
  const updateMut = useAdminUpdateProject({
    request: getAuthOptions(),
    mutation: { onSuccess: () => { queryClient.invalidateQueries(); setIsModalOpen(false); } }
  });

  const { register, handleSubmit, reset, setValue } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { featured: false }
  });

  const openCreate = () => {
    setEditingId(null);
    reset({ title: "", category: "", description: "", imageUrl: "", vrUrl: "", featured: false, completionYear: "", location: "", client: "" });
    setIsModalOpen(true);
  };

  const openEdit = (project: any) => {
    setEditingId(project.id);
    reset({
      title: project.title,
      category: project.category,
      description: project.description,
      imageUrl: project.imageUrl,
      vrUrl: project.vrUrl || "",
      featured: project.featured,
      completionYear: project.completionYear || "",
      location: project.location || "",
      client: project.client || "",
    });
    setIsModalOpen(true);
  };

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    if (editingId) {
      updateMut.mutate({ id: editingId, data });
    } else {
      createMut.mutate({ data });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this project?")) {
      deleteMut.mutate({ id }, { onSuccess: () => queryClient.invalidateQueries() });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-display font-bold">Projects Portfolio</h1>
          <p className="text-muted-foreground">Manage architectural projects shown on the website.</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2"/> Add Project</Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-white/[0.02] border-b border-white/[0.05]">
              <tr>
                <th className="px-6 py-4 font-medium">Project</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Added</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {isLoading ? (
                <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">Loading...</td></tr>
              ) : projects?.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-16 rounded overflow-hidden bg-secondary">
                        <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover" />
                      </div>
                      <div className="font-medium text-white">{p.title}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">{p.category}</td>
                  <td className="px-6 py-4">
                    {p.featured && <Badge variant="warning" className="mr-2">Featured</Badge>}
                    {p.vrUrl && <Badge variant="primary">VR Enabled</Badge>}
                  </td>
                  <td className="px-6 py-4">{formatDate(p.createdAt)}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Edit2 className="w-4 h-4"/></Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(p.id)}><Trash2 className="w-4 h-4"/></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Project" : "Add Project"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input {...register("title")} />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Input {...register("category")} placeholder="e.g. Residential" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea {...register("description")} rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Image URL (Unsplash recommended)</Label>
              <Input {...register("imageUrl")} />
            </div>
            <div className="space-y-2">
              <Label>VR URL (Matterport etc.)</Label>
              <Input {...register("vrUrl")} placeholder="Optional" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Location</Label>
              <Input {...register("location")} />
            </div>
            <div className="space-y-2">
              <Label>Completion Year</Label>
              <Input {...register("completionYear")} />
            </div>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <input type="checkbox" id="featured" {...register("featured")} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
            <Label htmlFor="featured" className="mb-0 cursor-pointer">Feature on Home Page</Label>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={createMut.isPending || updateMut.isPending}>Save Project</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
