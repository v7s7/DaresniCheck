import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import StudentDashboard from "@/pages/student-dashboard";
import TutorDashboard from "@/pages/tutor-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import TutorProfile from "@/pages/tutor-profile";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/tutors/:id" component={TutorProfile} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/tutors/:id" component={TutorProfile} />
          <Route path="/dashboard" component={() => {
            const { user } = useAuth();
            if (user?.role === 'student') return <StudentDashboard />;
            if (user?.role === 'tutor') return <TutorDashboard />;
            if (user?.role === 'admin') return <AdminDashboard />;
            return <Home />;
          }} />
          <Route path="/dashboard/student" component={StudentDashboard} />
          <Route path="/dashboard/tutor" component={TutorDashboard} />
          <Route path="/dashboard/admin" component={AdminDashboard} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
