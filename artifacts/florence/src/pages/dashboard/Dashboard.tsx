import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useGetUserUsage, useListAppointments } from "@workspace/api-client-react"
import { getAuthHeaders } from "@/lib/utils"
import { Calendar, CheckCircle, FileText, CreditCard } from "lucide-react"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"

export default function Dashboard() {
  const { data: usage } = useGetUserUsage({ request: { headers: getAuthHeaders() } })
  const { data: appointments = [] } = useListAppointments(undefined, { request: { headers: getAuthHeaders() } })

  const stats = [
    { label: "Total Appointments", value: usage?.totalAppointments || 0, icon: Calendar },
    { label: "Payments Made", value: usage?.totalPayments || 0, icon: CreditCard },
    { label: "Messages Sent", value: usage?.totalMessages || 0, icon: FileText },
    { label: "Account Status", value: "Active", icon: CheckCircle },
  ]

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-display font-bold mb-8">Dashboard Overview</h1>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map((stat, i) => {
          const Icon = stat.icon
          return (
            <Card key={i} className="bg-card border-border/50">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-bold">{stat.value}</h3>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Appointments */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Upcoming Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          {appointments.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4 text-center">No appointments found.</p>
          ) : (
            <div className="space-y-4">
              {appointments.map(apt => (
                <div key={apt.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border">
                  <div className="flex items-start gap-4">
                    <div className="bg-background border border-border rounded-md p-3 text-center min-w-[70px]">
                      <span className="block text-xs text-primary font-bold uppercase">{format(new Date(apt.date), 'MMM')}</span>
                      <span className="block text-xl font-display font-bold">{format(new Date(apt.date), 'dd')}</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground capitalize">{apt.serviceType} Consultation</h4>
                      <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                        <Calendar className="w-3 h-3" /> {apt.date} at {apt.time}
                      </p>
                    </div>
                  </div>
                  <Badge variant={apt.status === 'confirmed' ? 'default' : apt.status === 'pending' ? 'outline' : 'secondary'}>
                    {apt.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
