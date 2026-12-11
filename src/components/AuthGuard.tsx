import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { LogoMark } from '@/components/site/Logo';

export const AuthGuard = ({ children }: { children: ReactNode }) => {
  const { user, role, accessError, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <LogoMark variant="navy" className="h-8 w-8" />
          Loading workspace…
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace state={{ from: location }} />;

  if (accessError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="max-w-md text-center">
          <p role="alert" className="text-sm text-destructive">{accessError}</p>
          <Button className="mt-6" variant="outline" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  if (!role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="max-w-md text-center">
          <LogoMark variant="navy" className="mx-auto h-12 w-12" />
          <h1 className="mt-5 font-display text-2xl font-semibold text-navy">
            Workspace access required
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account has no staff role yet. Ask an administrator to assign workspace access.
          </p>
          <Button className="mt-6" variant="outline" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
