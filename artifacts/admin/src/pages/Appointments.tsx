import React from "react";
import { useAdminListAppointments, useAdminUpdateAppointment, useAdminDeleteAppointment } from "@workspace/api-client-react";
import { getAuthOptions, formatDateTime } from "@/lib/utils";
import { Card, Badge, Button } from "@/components/ui";
import { useQueryClient } from "@tanstack/react-query";

export default function Appointments() {
  const queryClient = useQueryClient();
  const { data: appointments, isLoading } = useAdminListAppointments(undefined, { request: getAuthOptions() });
  const updateMut = useAdminUpdateAppointment({ request: getAuthOptions(), mutation: { onSuccess: () => queryClient.invalidateQueries() } });
  const deleteMut = useAdminDeleteAppointment({ request: getAuthOptions(), mutation: { onSuccess: () => queryClient.invalidateQueries() } });

  const handleStatus = (id: number, status: "pending" | "confirmed" | "cancelled" | "completed") => {
    updateMut.mutate({ id, data: { status } });
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pending': return <Badge variant="warning">Pending</Badge>;
      case 'confirmed': return <Badge variant="primary">Confirmed</Badge>;
      case 'completed': return <Badge variant="success">Completed</Badge>;
      case 'cancelled': return <Badge variant="destructive">Cancelled</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">Consultation Appointments</h1>
        <p className="text-muted-foreground">Manage client booking requests.</p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-white/[0.02] border-b border-white/[0.05]">
              <tr>
                <th className="px-6 py-4 font-medium">Client</th>
                <th className="px-6 py-4 font-medium">Service</th>
                <th className="px-6 py-4 font-medium">Date & Time</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Requested On</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {isLoading ? (
                <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">Loading...</td></tr>
              ) : appointments?.map((a) => (
                <tr key={a.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-white">{a.name}</div>
                    <div className="text-xs text-muted-foreground">{a.email} • {a.phone}</div>
                  </td>
                  <td className="px-6 py-4">{a.serviceType}</td>
                  <td className="px-6 py-4 text-white font-medium">{a.date} at {a.time}</td>
                  <td className="px-6 py-4">{getStatusBadge(a.status)}</td>
                  <td className="px-6 py-4">{formatDateTime(a.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    <select 
                      className="bg-secondary border border-border text-xs rounded-lg px-2 py-1.5 focus:outline-none"
                      value={a.status}
                      onChange={(e) => handleStatus(a.id, e.target.value as any)}
                      disabled={updateMut.isPending}
                    >
                      <option value="pending">Mark Pending</option>
                      <option value="confirmed">Confirm</option>
                      <option value="completed">Complete</option>
                      <option value="cancelled">Cancel</option>
                    </select>
                  </td>
                </tr>
              ))}
              {appointments?.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No appointments found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
