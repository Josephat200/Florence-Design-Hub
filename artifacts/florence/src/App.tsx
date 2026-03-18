import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/hooks/use-auth";

import Home from "@/pages/Home";
import Portfolio from "@/pages/Portfolio";
import PortfolioDetail from "@/pages/PortfolioDetail";
import About from "@/pages/About";
import Gallery from "@/pages/Gallery";
import Careers from "@/pages/Careers";
import Contact from "@/pages/Contact";
import Book from "@/pages/Book";
import AiAssistant from "@/pages/AiAssistant";
import VR from "@/pages/VR";
import Login from "@/pages/Login";
import Dashboard from "@/pages/dashboard/Dashboard";
import DashboardHistory from "@/pages/dashboard/History";
import DashboardPayments from "@/pages/dashboard/Payments";
import Pay from "@/pages/Pay";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/portfolio" component={Portfolio} />
      <Route path="/portfolio/:id" component={PortfolioDetail} />
      <Route path="/about" component={About} />
      <Route path="/gallery" component={Gallery} />
      <Route path="/careers" component={Careers} />
      <Route path="/contact" component={Contact} />
      <Route path="/book" component={Book} />
      <Route path="/ai-assistant" component={AiAssistant} />
      <Route path="/vr" component={VR} />
      <Route path="/login" component={Login} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/dashboard/history" component={DashboardHistory} />
      <Route path="/dashboard/payments" component={DashboardPayments} />
      <Route path="/pay" component={Pay} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
