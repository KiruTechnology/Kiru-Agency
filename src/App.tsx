import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import Admin from './pages/Admin.tsx';
import Account from './pages/Account.tsx';
import Auth from './pages/Auth.tsx';
import ClientPortal from './pages/ClientPortal.tsx';
import Index from './pages/Index.tsx';
import NotFound from './pages/NotFound.tsx';
import ServicesPage from './pages/ServicesPage.tsx';
import WorkPage from './pages/WorkPage.tsx';
import PrivacyPage from './pages/PrivacyPage.tsx';
import TermsPage from './pages/TermsPage.tsx';
import { AuthProvider } from './hooks/useAuth';
import { AuthGuard } from './components/AuthGuard';
import { ClientGuard } from './components/ClientGuard';
import { ScrollToHash } from './components/ScrollToHash';
import { LogoLoader } from './components/site/Logo.tsx';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToHash />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/work" element={<WorkPage />} />
            <Route path="/projects" element={<WorkPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/auth" element={<Auth />} />
            <Route
              path="/admin"
              element={
                <AuthGuard>
                  <Admin />
                </AuthGuard>
              }
            />
            <Route
              path="/client"
              element={
                <ClientGuard>
                  <ClientPortal />
                </ClientGuard>
              }
            />
            <Route path="/account" element={<Account />} />
            <Route path="/loader" element={<LogoLoader />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
