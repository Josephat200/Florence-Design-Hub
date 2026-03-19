import React from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAdminLogin } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";
import { Button, Input, Label, Card } from "@/components/ui";
import { motion } from "framer-motion";
import { Lock, Mail } from "lucide-react";

const schema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type FormData = z.infer<typeof schema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { mutate: doLogin, isPending } = useAdminLogin({
    mutation: {
      onSuccess: (data) => {
        login(data.token, data.admin);
        setLocation("/dashboard");
      },
      onError: (err: any) => {
        const message = err?.data?.error || err?.message || "Login failed. Check your credentials and try again.";
        alert(message);
      }
    }
  });

  const onSubmit = (data: FormData) => {
    doLogin({ data });
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-background overflow-hidden">
      {/* Background Image / Pattern */}
      <div className="absolute inset-0 z-0 opacity-20 mix-blend-screen">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Abstract Architecture" 
          className="w-full h-full object-cover"
        />
      </div>
      
      {/* Gradient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 blur-[120px] rounded-full pointer-events-none z-0" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md p-6"
      >
        <Card className="glass-panel border-white/10 p-8 sm:p-10">
          <div className="text-center mb-10">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center mb-6 shadow-xl shadow-accent/20">
              <span className="text-accent-foreground font-display font-black text-3xl leading-none">F</span>
            </div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight mb-2">Admin Portal</h1>
            <p className="text-sm text-muted-foreground">Sign in to manage FLORENCE Architecture operations.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label>Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  {...register("email")} 
                  className="pl-10" 
                  placeholder="admin@florence.com"
                />
              </div>
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  type="password" 
                  {...register("password")} 
                  className="pl-10" 
                  placeholder="••••••••"
                />
              </div>
              {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            </div>

            <Button type="submit" className="w-full h-12 text-base" isLoading={isPending}>
              Sign In to Workspace
            </Button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
