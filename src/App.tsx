import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { AppLayout } from "@/components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Stagiaires from "./pages/Stagiaires";
import StagiaireDetail from "./pages/StagiaireDetail";
import Projets from "./pages/Projets";
import ProjetDetail from "./pages/ProjetDetail";
import Assignations from "./pages/Assignations";
import Evaluations from "./pages/Evaluations";
import Rapports from "./pages/Rapports";
import Analytiques from "./pages/Analytiques";
import Parametres from "./pages/Parametres";
import AdminUsers from "./pages/AdminUsers";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/stagiaires" element={<Stagiaires />} />
              <Route path="/stagiaires/:id" element={<StagiaireDetail />} />
              <Route path="/projets" element={<Projets />} />
              <Route path="/projets/:id" element={<ProjetDetail />} />
              <Route path="/assignations" element={<Assignations />} />
              <Route path="/evaluations" element={<Evaluations />} />
              <Route path="/rapports" element={<Rapports />} />
              <Route path="/analytiques" element={<Analytiques />} />
              <Route path="/parametres" element={<Parametres />} />
              <Route path="/admin/utilisateurs" element={<AdminUsers />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
