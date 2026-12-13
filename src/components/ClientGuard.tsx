import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { SkeletonLoader } from "@/components/SkeletonLoader";

export const ClientGuard = ({ children }: { children: ReactNode }) => {
  const { user, role, clientId, accessError, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return <SkeletonLoader label="Loading your client portal" />;
  }

  if (!user) return <Navigate to="/auth" replace state={{ from: location }} />;
  if (role) return <Navigate to="/admin" replace />;
  if (accessError) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <div className="max-w-md text-center">
          <p role="alert" className="text-sm text-destructive">{accessError}</p>
          <Button className="mt-5" variant="outline" onClick={() => void signOut()}>Sign out</Button>
        </div>
      </main>
    );
  }
  if (!clientId) return <Navigate to="/auth" replace />;
  return <>{children}</>;
};
