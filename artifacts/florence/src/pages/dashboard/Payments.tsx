import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useListPayments } from "@workspace/api-client-react"
import { getAuthHeaders } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { CreditCard, Wallet, Plus } from "lucide-react"
import { Link } from "wouter"

export default function Payments() {
  const { data: payments = [], isLoading } = useListPayments(undefined, { request: { headers: getAuthHeaders() } })

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl font-display font-bold">Billing & Payments</h1>
        <Link href="/pay">
          <Button><Plus className="w-4 h-4 mr-2" /> Make a Payment</Button>
        </Link>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center"><div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto" /></div>
          ) : payments.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
              <Wallet className="w-12 h-12 mb-4 opacity-20 text-primary" />
              <p>No payment history found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-secondary/50 border-b border-border">
                  <tr>
                    <th className="px-6 py-4 font-medium">Reference</th>
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 font-medium">Amount</th>
                    <th className="px-6 py-4 font-medium">Method</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs">{payment.reference}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{format(new Date(payment.createdAt), 'MMM dd, yyyy')}</td>
                      <td className="px-6 py-4 font-medium text-foreground">
                        {payment.currency} {payment.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 capitalize flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-muted-foreground" />
                        {payment.method}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={payment.status === 'completed' ? 'default' : payment.status === 'failed' ? 'destructive' : 'outline'}>
                          {payment.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
