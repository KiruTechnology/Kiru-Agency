import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';

// single line page import
import { Account, Home, NotFound, PrivacyPage, TermsPage } from './pages/index.tsx';
import { Auth, Admin, ClientPortal, ServicesPage, WorkPage } from './pages/index.tsx';
import { AuthProvider } from './hooks/useAuth';
import { AuthGuard, ClientGuard, ScrollToHash } from './components';
import { Analytics } from '@vercel/analytics/react';

// This components were used for testing purpose
// import { SkeletonLoader } from './components/SkeletonLoader.tsx';
// import { LogoLoader } from './components/site/Logo.tsx';
// import Admina from './pages/Admin.legacy.tsx';
// import { ClientPortalTest } from './pages/ClientPortal.mock.tsx';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToHash />
          <Analytics />
          <Routes>
            <Route path="/" element={<Home />} />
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

            {/* The paths below are for component testing purposes - thus can be commented */}
            {/* <Route path="/loader" element={<LogoLoader />} />
            <Route
              path="/skeleton"
              element={
                <SkeletonLoader label="This is just for testing the skeleton loader component" />
              }
            /> */}
            {/* <Route path="/oldadmin" element={<Admina />} /> */}
            {/* <Route path="/testclient" element={<ClientPortalTest/>} /> */}

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
