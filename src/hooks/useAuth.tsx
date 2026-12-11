import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type WorkspaceRole = "admin" | "manager" | "staff";

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  role: WorkspaceRole | null;
  clientId: string | null;
  accessError: string | null;
  loading: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<WorkspaceRole | null>(null);
  const [clientId, setClientId] = useState<string | null>(null);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let accessGeneration = 0;
    let authEventObserved = false;

    const resolveAccess = async (user: User | null): Promise<number> => {
      const generation = ++accessGeneration;
      const isCurrent = () => active && generation === accessGeneration;
      if (!user) {
        if (isCurrent()) {
          setRole(null);
          setClientId(null);
          setAccessError(null);
        }
        return generation;
      }

      try {
        for (const candidate of ["admin", "manager", "staff"] as const) {
          const { data, error } = await supabase.rpc("has_role", {
            _user_id: user.id,
            _role: candidate,
          });
          if (error) throw error;
          if (data === true) {
            if (isCurrent()) {
              setRole(candidate);
              setClientId(null);
              setAccessError(null);
            }
            return generation;
          }
        }

        const { data, error } = await supabase.from("clients")
          .select("id")
          .eq("client_user_id", user.id)
          .maybeSingle();
        if (error) throw error;
        if (isCurrent()) {
          setRole(null);
          setClientId(data?.id ?? null);
          setAccessError(null);
        }
      } catch (caught) {
        if (isCurrent()) {
          setRole(null);
          setClientId(null);
          setAccessError(caught instanceof Error ? caught.message : "Unable to verify account access.");
        }
      }
      return generation;
    };

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active || authEventObserved) return null;
      if (error) throw error;
      setSession(data.session);
      return resolveAccess(data.session?.user ?? null);
    }).catch((caught: unknown) => {
      if (active && !authEventObserved) {
        setAccessError(caught instanceof Error ? caught.message : "Unable to load your session.");
      }
    }).finally(() => {
      if (active && !authEventObserved) setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      authEventObserved = true;
      setSession(nextSession);
      setLoading(true);
      void resolveAccess(nextSession?.user ?? null).then((generation) => {
        if (active && generation === accessGeneration) setLoading(false);
      });
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    user: session?.user ?? null,
    role,
    clientId,
    accessError,
    loading,
    signOut: async () => {
      await supabase.auth.signOut();
    },
  }), [session, role, clientId, accessError, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
};
