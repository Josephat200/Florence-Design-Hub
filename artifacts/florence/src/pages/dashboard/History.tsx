import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent } from "@/components/ui/card"
import { useGetUserHistory } from "@workspace/api-client-react"
import { getAuthHeaders } from "@/lib/utils"
import { format } from "date-fns"
import { Clock } from "lucide-react"

export default function History() {
  const { data: history = [], isLoading } = useGetUserHistory({ request: { headers: getAuthHeaders() } })

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold">Activity History</h1>
      </div>

      <Card className="border-border/50 overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center"><div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto" /></div>
          ) : history.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
              <Clock className="w-12 h-12 mb-4 opacity-20" />
              <p>No activity history found.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {history.map((item) => (
                <div key={item.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-secondary/30 transition-colors">
                  <div>
                    <h4 className="font-medium text-foreground mb-1">{item.action}</h4>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                  <div className="text-sm text-muted-foreground whitespace-nowrap bg-background px-3 py-1 rounded-full border border-border">
                    {format(new Date(item.timestamp), 'MMM dd, yyyy h:mm a')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
