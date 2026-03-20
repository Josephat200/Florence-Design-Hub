import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { AdminLayout } from "@/components/layout/AdminLayout";

import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Projects from "@/pages/Projects";
import Appointments from "@/pages/Appointments";
import Contacts from "@/pages/Contacts";
import Careers from "@/pages/Careers";
import Applications from "@/pages/Applications";
import Payments from "@/pages/Payments";
import WebsiteUsers from "@/pages/WebsiteUsers";
import ShowcaseClients from "@/pages/ShowcaseClients";
import SystemUsers from "@/pages/SystemUsers";
import AuditLogs from "@/pages/AuditLogs";
import Settings from "@/pages/Settings";

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: false } },
});

const ROLE_LEVELS: Record<string, number> = {
  support: 1, editor: 2, manager: 3, admin: 4, super_admin: 5,
};

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mx-auto">
          <span className="text-primary font-bold text-2xl">F</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading Admin Panel...
        </div>
      </div>
    </div>
  );
}

function ProtectedRoute({
  component: Component,
  requiredRole = "support",
}: {
  component: React.ComponentType;
  requiredRole?: string;
}) {
  const { isAuthenticated, isReady, admin } = useAuth();

  if (!isReady) return <LoadingScreen />;

  if (!isAuthenticated) return <Redirect to="/login" />;

  const userLevel = ROLE_LEVELS[admin?.role ?? "support"] ?? 0;
  const requiredLevel = ROLE_LEVELS[requiredRole] ?? 0;

  if (userLevel < requiredLevel) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center text-3xl">
            🔒
          </div>
          <h2 className="text-xl font-bold text-white">Access Denied</h2>
          <p className="text-muted-foreground text-center">
            Your role <span className="text-primary font-medium capitalize">({admin?.role?.replace("_", " ")})</span> does not have
            permission to view this section.
          </p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Component />
    </AdminLayout>
  );
}

function LoginRoute() {
  const { isAuthenticated, isReady } = useAuth();

  if (!isReady) return <LoadingScreen />;
  if (isAuthenticated) return <Redirect to="/dashboard" />;

  return <Login />;
}

function RootRoute() {
  const { isAuthenticated, isReady } = useAuth();

  if (!isReady) return <LoadingScreen />;
  if (isAuthenticated) return <Redirect to="/dashboard" />;
  return <Redirect to="/login" />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={RootRoute} />
      <Route path="/login" component={LoginRoute} />

      <Route path="/dashboard" component={() => <ProtectedRoute component={Dashboard} requiredRole="support" />} />
      <Route path="/projects" component={() => <ProtectedRoute component={Projects} requiredRole="editor" />} />
      <Route path="/appointments" component={() => <ProtectedRoute component={Appointments} requiredRole="support" />} />
      <Route path="/contacts" component={() => <ProtectedRoute component={Contacts} requiredRole="support" />} />
      <Route path="/careers" component={() => <ProtectedRoute component={Careers} requiredRole="editor" />} />
      <Route path="/applications" component={() => <ProtectedRoute component={Applications} requiredRole="manager" />} />
      <Route path="/payments" component={() => <ProtectedRoute component={Payments} requiredRole="manager" />} />
      <Route path="/users" component={() => <ProtectedRoute component={WebsiteUsers} requiredRole="manager" />} />
      <Route path="/clients" component={() => <ProtectedRoute component={ShowcaseClients} requiredRole="manager" />} />
      <Route path="/system-users" component={() => <ProtectedRoute component={SystemUsers} requiredRole="admin" />} />
      <Route path="/audit-logs" component={() => <ProtectedRoute component={AuditLogs} requiredRole="admin" />} />
      <Route path="/settings" component={() => <ProtectedRoute component={Settings} requiredRole="super_admin" />} />

      <Route>
        {() => (
          <AdminLayout>
            <div className="flex flex-col items-center justify-center h-[60vh] space-y-2">
              <h1 className="text-4xl font-bold text-white">404</h1>
              <p className="text-muted-foreground">Page not found.</p>
            </div>
          </AdminLayout>
        )}
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
