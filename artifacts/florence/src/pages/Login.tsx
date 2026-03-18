import { AppLayout } from "@/components/layout/AppLayout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { useState } from "react"
import { useLoginUser, useRegisterUser } from "@workspace/api-client-react"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { useLocation } from "wouter"

export default function Login() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  
  const loginMutation = useLoginUser()
  const registerMutation = useRegisterUser()
  
  const { login } = useAuth()
  const { toast } = useToast()
  const [, setLocation] = useLocation()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (isLogin) {
      loginMutation.mutate({ data: { email, password } }, {
        onSuccess: (data) => {
          login(data.token)
          toast({ title: "Welcome back", description: "Successfully logged in." })
          setLocation("/dashboard")
        },
        onError: () => {
          toast({ title: "Error", description: "Invalid credentials", variant: "destructive" })
        }
      })
    } else {
      registerMutation.mutate({ data: { name, email, password } }, {
        onSuccess: () => {
          toast({ title: "Registration successful", description: "Please log in." })
          setIsLogin(true)
        },
        onError: () => {
          toast({ title: "Error", description: "Registration failed", variant: "destructive" })
        }
      })
    }
  }

  return (
    <AppLayout>
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 py-20 relative">
        <div className="absolute inset-0 z-0 bg-[url('https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1600&q=80')] bg-cover bg-center opacity-10" />
        
        <Card className="w-full max-w-md relative z-10 border-border/50 bg-card/80 backdrop-blur-xl shadow-2xl p-8 rounded-2xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-display font-bold gold-gradient-text mb-2">Client Portal</h2>
            <p className="text-muted-foreground text-sm">Access your project dashboard and documents</p>
          </div>

          <div className="flex gap-2 p-1 bg-background rounded-lg mb-8 border border-border">
            <button 
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${isLogin ? 'bg-card shadow text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${!isLogin ? 'bg-card shadow text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Full Name</label>
                <Input value={name} onChange={e => setName(e.target.value)} required />
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium">Email Address</label>
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <Input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            
            <Button 
              type="submit" 
              className="w-full h-12 text-md mt-4" 
              isLoading={loginMutation.isPending || registerMutation.isPending}
            >
              {isLogin ? "Sign In to Dashboard" : "Register Account"}
            </Button>
          </form>
        </Card>
      </div>
    </AppLayout>
  )
}
