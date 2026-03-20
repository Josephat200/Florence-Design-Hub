import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAdminLogin } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";
import { Button, Input, Label, Card } from "@/components/ui";
import { motion } from "framer-motion";
import { Lock, Mail, AlertCircle } from "lucide-react";

const schema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type FormData = z.infer<typeof schema>;

export default function Login() {
  const { login } = useAuth();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { mutate: doLogin, isPending, error } = useAdminLogin({
    mutation: {
      onSuccess: (data) => {
        login(data.token, data.admin);
        // LoginRoute detects isAuthenticated and redirects to /dashboard automatically
      },
    }
  });

  const loginError = error
    ? ((error as any)?.data?.error ?? (error as any)?.message ?? "Invalid email or password")
    : null;

  const onSubmit = (data: FormData) => {
    doLogin({ data });
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-background overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-20 mix-blend-screen">
        <img
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`}
          alt=""
          className="w-full h-full object-cover"
        />
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 blur-[120px] rounded-full pointer-events-none z-0" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md p-6"
      >
        <Card className="glass-panel border-white/10 p-8 sm:p-10">
          <div className="text-center mb-8">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center mb-5 shadow-xl shadow-accent/20">
              <span className="text-accent-foreground font-bold text-3xl leading-none">F</span>
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-1">Admin Portal</h1>
            <p className="text-sm text-muted-foreground">Sign in to manage FLORENCE Architecture operations.</p>
          </div>

          {loginError && (
            <div className="flex items-center gap-2 p-3 mb-5 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {loginError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-1.5">
              <Label>Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  {...register("email")}
                  type="email"
                  autoComplete="email"
                  className="pl-10"
                  placeholder="admin@florencearchitecture.com"
                />
              </div>
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  autoComplete="current-password"
                  {...register("password")}
                  className="pl-10"
                  placeholder="••••••••"
                />
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>

            <Button type="submit" className="w-full h-12 text-base mt-2" isLoading={isPending}>
              {isPending ? "Signing in..." : "Sign In to Workspace"}
            </Button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
