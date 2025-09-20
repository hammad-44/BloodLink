import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AuthPage from "./pages/Auth";
import AboutPage from "./pages/About";
import DonorsPage from "./pages/Donors";
import RequestPage from "./pages/Request";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/context/AuthContext";
import DashboardPage from "./pages/Dashboard";
import DonorDashboard from "./pages/DonorDashboard";
import RecipientDashboard from "./pages/RecipientDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import HistoryPage from "./pages/History";
import ProtectedRoute from "@/components/ProtectedRoute";
import ChatPage from "./pages/Chat";
import ContactPage from "./pages/Contact";
import PrivacyPage from "./pages/Privacy";
import TermsPage from "./pages/Terms";
import FAQPage from "./pages/FAQ";
import GlobalChatbot from "@/components/GlobalChatbot";
import AdminUsersPage from "./pages/admin/AdminUsers";
import AdminReportsPage from "./pages/admin/AdminReports";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/donors" element={<DonorsPage />} />
            <Route path="/request" element={<RequestPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/dashboard" element={<ProtectedRoute roles="any"><DashboardPage /></ProtectedRoute>} />
            <Route path="/dashboard/donor" element={<ProtectedRoute roles={["donor"]}><DonorDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/recipient" element={<ProtectedRoute roles={["recipient"]}><RecipientDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/admin/users" element={<ProtectedRoute roles={["admin"]}><AdminUsersPage /></ProtectedRoute>} />
            <Route path="/dashboard/admin/reports" element={<ProtectedRoute roles={["admin"]}><AdminReportsPage /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute roles="any"><HistoryPage /></ProtectedRoute>} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/faq" element={<FAQPage />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <GlobalChatbot />
          <Footer />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
