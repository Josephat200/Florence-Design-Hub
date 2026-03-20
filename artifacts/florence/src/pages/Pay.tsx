import { AppLayout } from "@/components/layout/AppLayout"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { useAuth as useLocalAuth } from "@/hooks/use-auth"
import { useCreatePayment as useCreatePaymentApi } from "@workspace/api-client-react"
import { useQuery } from "@tanstack/react-query"
import { getAuthHeaders } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { useLocation } from "wouter"
import { Smartphone, Building } from "lucide-react"

async function fetchSettings() {
  const res = await fetch("/api/settings")
  if (!res.ok) throw new Error("Failed")
  return res.json()
}

export default function Pay() {
  const [method, setMethod] = useState<"mpesa" | "bank">("mpesa")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [phone, setPhone] = useState("")
  const [account, setAccount] = useState("")

  const { user } = useLocalAuth()
  const { toast } = useToast()
  const [, setLocation] = useLocation()
  const paymentMutation = useCreatePaymentApi()

  const { data: settings } = useQuery({
    queryKey: ["public-settings"],
    queryFn: fetchSettings,
    staleTime: 5 * 60 * 1000,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      toast({ title: "Auth required", description: "Please login to make a payment", variant: "destructive" })
      setLocation("/login")
      return
    }

    paymentMutation.mutate({
      data: {
        userId: user.id,
        amount: parseFloat(amount),
        method,
        description,
        phone: method === "mpesa" ? phone : undefined,
        accountNumber: method === "bank" ? account : undefined
      }
    }, {
      request: { headers: getAuthHeaders() },
      onSuccess: () => {
        toast({ title: "Payment Initiated", description: method === "mpesa" ? "Check your phone for STK prompt." : "Bank transfer recorded pending confirmation." })
        setLocation("/dashboard/payments")
      },
      onError: (err) => {
        toast({ title: "Payment Error", description: err.message, variant: "destructive" })
      }
    })
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto px-4 py-20 min-h-[calc(100vh-80px)]">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-display font-bold mb-4">Secure Payment</h1>
          <p className="text-muted-foreground">Select your preferred payment method below.</p>
        </div>

        <Card className="border-border/50 shadow-2xl p-2 sm:p-4">
          <CardContent className="pt-6">
            
            <div className="flex gap-4 mb-8">
              <button 
                onClick={() => setMethod("mpesa")}
                className={`flex-1 py-4 flex flex-col items-center gap-2 rounded-xl border-2 transition-all ${method === "mpesa" ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/50 text-muted-foreground"}`}
              >
                <Smartphone className="w-6 h-6" />
                <span className="font-semibold tracking-wide">M-PESA</span>
              </button>
              <button 
                onClick={() => setMethod("bank")}
                className={`flex-1 py-4 flex flex-col items-center gap-2 rounded-xl border-2 transition-all ${method === "bank" ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/50 text-muted-foreground"}`}
              >
                <Building className="w-6 h-6" />
                <span className="font-semibold tracking-wide">Bank Transfer</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Amount (KES)</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-muted-foreground font-semibold">KES</span>
                  <Input type="number" required min="1" value={amount} onChange={e => setAmount(e.target.value)} className="pl-14 text-lg font-mono" placeholder="0.00" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Payment Description</label>
                <Input required value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. Initial Deposit for Villa Project" />
              </div>

              {method === "mpesa" ? (
                <div className="space-y-2 animate-fade-in">
                  <label className="text-sm font-medium">M-Pesa Phone Number</label>
                  <Input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XX XXX XXX" />
                  <p className="text-xs text-muted-foreground mt-2">A prompt will be sent to this number to enter your PIN.</p>
                </div>
              ) : (
                <div className="space-y-4 animate-fade-in bg-secondary/30 p-4 rounded-lg border border-border">
                  <h4 className="font-medium text-sm text-primary mb-2">Our Bank Details</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="text-muted-foreground block">Bank Name</span><span className="font-semibold">{settings?.bankName ?? "Equity Bank"}</span></div>
                    <div><span className="text-muted-foreground block">Account Name</span><span className="font-semibold">{settings?.companyName ?? "Florence Architecture"}</span></div>
                    <div><span className="text-muted-foreground block">Account Number</span><span className="font-mono font-semibold tracking-wider">{settings?.bankAccount ?? "1234567890"}</span></div>
                    <div><span className="text-muted-foreground block">Branch Code</span><span className="font-mono font-semibold">{settings?.bankSortCode ?? "068"}</span></div>
                  </div>
                  <div className="pt-4 border-t border-border mt-4">
                    <label className="text-sm font-medium block mb-2">Your Bank Account Number (for reference)</label>
                    <Input required value={account} onChange={e => setAccount(e.target.value)} placeholder="Enter account transferring from" />
                  </div>
                </div>
              )}

              <Button type="submit" className="w-full h-14 text-lg" isLoading={paymentMutation.isPending}>
                {method === "mpesa" ? "Pay via M-Pesa" : "Confirm Bank Transfer"}
              </Button>
            </form>

          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}
