import React from "react";
import { useGetAdminStats } from "@workspace/api-client-react";
import { getAuthOptions, formatCurrency } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui";
import { Users, FolderOpen, Calendar, CreditCard, Mail, Briefcase } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const mockChartData = [
  { name: "Jan", revenue: 4000 },
  { name: "Feb", revenue: 3000 },
  { name: "Mar", revenue: 5000 },
  { name: "Apr", revenue: 8000 },
  { name: "May", revenue: 6000 },
  { name: "Jun", revenue: 9000 },
];

function StatCard({ title, value, icon: Icon, description, trend }: any) {
  return (
    <Card className="hover:-translate-y-1 transition-transform duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          {trend && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400">
              {trend}
            </span>
          )}
        </div>
        <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
        <h3 className="text-3xl font-display font-bold text-white">{value}</h3>
        {description && <p className="text-xs text-muted-foreground mt-2">{description}</p>}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading } = useGetAdminStats({ request: getAuthOptions() });

  if (isLoading) return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading dashboard metrics...</div>;
  if (!stats) return null;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Revenue" 
          value={formatCurrency(stats.totalRevenue)} 
          icon={CreditCard} 
          trend="+12%"
          description="From completed payments"
        />
        <StatCard 
          title="Pending Appointments" 
          value={stats.pendingAppointments} 
          icon={Calendar} 
          trend="Action Needed"
          description={`Out of ${stats.totalAppointments} total`}
        />
        <StatCard 
          title="Website Clients" 
          value={stats.totalUsers} 
          icon={Users} 
          description={`${stats.recentSignups} recent signups`}
        />
        <StatCard 
          title="Unread Messages" 
          value={stats.unreadContacts} 
          icon={Mail} 
          description={`Out of ${stats.totalContacts} total`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-1 lg:col-span-2">
          <div className="p-6 border-b border-white/[0.05]">
            <h3 className="font-display font-semibold text-lg">Revenue Overview</h3>
          </div>
          <div className="p-6 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockChartData}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="p-6 border-b border-white/[0.05]">
            <h3 className="font-display font-semibold text-lg">Content Overview</h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <FolderOpen className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="font-medium text-white">Projects Portfolio</p>
                  <p className="text-xs text-muted-foreground">Published works</p>
                </div>
              </div>
              <span className="font-display font-bold text-xl">{stats.totalProjects}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <Briefcase className="h-5 w-5 text-emerald-400" />
                </div>
                <div>
                  <p className="font-medium text-white">Career Openings</p>
                  <p className="text-xs text-muted-foreground">Active positions</p>
                </div>
              </div>
              <span className="font-display font-bold text-xl">{stats.totalCareers}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <p className="font-medium text-white">Job Applications</p>
                  <p className="text-xs text-muted-foreground">Received resumes</p>
                </div>
              </div>
              <span className="font-display font-bold text-xl">{stats.totalApplications}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
