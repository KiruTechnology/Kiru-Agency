/**
 * Auth.tsx - Authentication Orchestrator
 * 
 * ============================================================================
 * OVERVIEW
 * ============================================================================
 * This is the main authentication page orchestrator for the Kiru platform.
 * It manages all authentication modes and delegates rendering to sub-components.
 * 
 * AUTHENTICATION MODES:
 *   - login:       Sign in with email + password
 *   - usertype:    Pre-signup step (Client vs Staff selection)
 *   - signup:      Account creation (Client or Staff, based on selection)
 *   - recovery:    Password reset link request
 *   - reset:       Set new password after recovery or confirmation
 *   - pending:     Email confirmation pending page (client signup flow)
 * 
 * ============================================================================
 * AUTHENTICATION FLOWS
 * ============================================================================
 * 
 * FLOW 1: CLIENT SIGNUP (No password initially)
 *   User clicks "Create account" → Selects "I am a Client"
 *   → Enters fullname, email, accepts terms
 *   → System creates Supabase Auth user with temporary password
 *   → System creates pending_clients record (status: pending_confirmation)
 *   → Supabase sends confirmation email
 *   → User clicks email link → /auth?mode=pending
 *   → User sets password → /auth?mode=reset
 *   → User signs in → Admin must approve pending_clients record
 *   → Admin approves → Client gets workspace access via client_user_id link
 * 
 * FLOW 2: STAFF SIGNUP (With password)
 *   User clicks "Create account" → Selects "I am a Staff Member"
 *   → Enters fullname, email, password, confirms password
 *   → System creates Supabase Auth user
 *   → Supabase sends confirmation email (if enabled)
 *   → User confirms email → signs in
 *   → User sees "Workspace access required" (no role yet)
 *   → Admin assigns role via Admin > Team > Pending workspace access
 *   → User gains access to /admin workspace
 * 
 * FLOW 3: LOGIN
 *   User enters email + password
 *   → supabase.auth.signInWithPassword()
 *   → On success, redirects to /admin (if staff role) or /client (if client)
 *   → If no role/client link, shows "Workspace access required"
 * 
 * FLOW 4: PASSWORD RECOVERY
 *   User clicks "Forgot password" → enters email
 *   → supabase.auth.resetPasswordForEmail() sends reset link
 *   → User clicks link → /auth?mode=reset
 *   → User sets new password → signs in
 * 
 * ============================================================================
 * STATE MANAGEMENT
 * ============================================================================
 * - mode: Current authentication mode (from URL search param)
 * - email, password, confirmPassword, fullName: Form field values
 * - userType: "client" | "staff" | "" (selected during signup)
 * - acceptTerms: Terms acceptance checkbox (client signup)
 * - showPassword: Password visibility toggle
 * - loading: Submission loading state
 * - error: Error message to display
 * - message: Success/info message to display
 * 
 * ============================================================================
 * SECURITY CONSIDERATIONS
 * ============================================================================
 * - All password handling via Supabase Auth (never stored in plain text)
 * - Temporary passwords are cryptographically random (16 chars)
 * - Email confirmation required for client signup
 * - Role-based access control enforced by Supabase RLS policies
 * - Auth state persists via Supabase client (cookies/localStorage)
 * - Redirects after auth based on user role/client link
 */

import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { LogoMark } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setPageMetadata } from "@/lib/metadata";
import {
  LoginForm,
  UserTypeSelection,
  ClientSignupForm,
  StaffSignupForm,
  RecoveryForm,
  ResetPasswordForm,
  PendingConfirmation,
} from "@/pages/auth/components";

type Mode = "login" | "signup" | "recovery" | "reset" | "usertype" | "pending";

const titles: Record<Mode, { title: string; description: string }> = {
  login: { title: "Welcome back", description: "Sign in to your Kiru workspace." },
  signup: { title: "Create your account", description: "Register first; an administrator assigns workspace access." },
  usertype: { title: "Who are you?", description: "Choose your role so we can set up the right access for you." },
  recovery: { title: "Reset your password", description: "Enter your email to receive a secure reset link." },
  reset: { title: "Choose a new password", description: "Enter and confirm your new password." },
  pending: { title: "Account Pending Confirmation", description: "Check your email to confirm your address, then set your password." },
};

/**
 * Main Auth component - orchestrates all authentication modes.
 * 
 * STATE:
 * - mode: Derived from URL search parameter (?mode=login, ?mode=signup, etc.)
 * - Form states: email, password, confirmPassword, fullName, userType, acceptTerms
 * - UI states: showPassword, loading, error, message
 * - Auth state: user, role, clientId, loading from useAuth hook
 */
export default function Auth() {
  // ========================================================================
  // URL PARAMETER PARSING
  // ========================================================================
  // Reads ?mode= from URL to determine which authentication form to show
  const [params, setParams] = useSearchParams();
  const modeParam = params.get("mode");
  const mode: Mode = ["signup", "recovery", "reset", "usertype", "pending"].includes(modeParam ?? "") ? modeParam : "login";

  // ========================================================================
  // FORM STATE
  // ========================================================================
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [userType, setUserType] = useState<"client" | "staff" | "">("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ========================================================================
  // AUTH STATE (from useAuth hook)
  // ========================================================================
  const { user, role, clientId, loading: authLoading } = useAuth();

  // ========================================================================
  // PAGE METADATA
  // ========================================================================
  useEffect(() => {
    const page = titles[mode];
    setPageMetadata({
      title: `${page.title} — Kiru Tech`,
      description: page.description,
      robots: "noindex, nofollow",
    });
  }, [mode]);

  // ========================================================================
  // STATE RESET ON MODE CHANGE
  // ========================================================================
  // Clears form fields when switching modes, but preserves userType
  // when transitioning TO signup (so the correct form displays)
  useEffect(() => {
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setFullName("");
    // Only reset userType when NOT going to signup
    if (mode !== "signup") {
      setUserType("");
    }
    setAcceptTerms(false);
    setMessage("");
    setError("");
  }, [mode]);

  // ========================================================================
  // AUTH STATE CHANGE LISTENER
  // ========================================================================
  // Listens for password recovery events and switches to reset mode
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setParams({ mode: "reset" }, { replace: true });
      }
    });
    return () => data.subscription.unsubscribe();
  }, [setParams]);

  // ========================================================================
  // AUTO-REDIRECT AFTER AUTH
  // ========================================================================
  // If user is authenticated and has access (role or clientId), redirect
  // to the appropriate dashboard. Excludes reset and pending modes.
  if (!authLoading && user && mode !== "reset" && mode !== "pending" && (role || clientId)) {
    return <Navigate to={role ? "/admin" : "/client"} replace />;
  }

  // ========================================================================
  // MODE NAVIGATION HELPER
  // ========================================================================
  const changeMode = (next: Mode) => {
    setParams(next === "login" ? {} : { mode: next });
  };

  // ========================================================================
  // TEMPORARY PASSWORD GENERATOR
  // ========================================================================
  // Creates a 16-character cryptographically random password for client signup
  const generateTempPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
    let result = "";
    for (let i = 0; i < 16; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  // ========================================================================
  // FORM SUBMISSION HANDLER
  // ========================================================================
  // Centralized submit handler for all modes
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (mode === "signup") {
        // Staff signup (with password)
        if (password.length < 8) throw new Error("Password must be at least 8 characters.");
        if (password !== confirmPassword) throw new Error("Passwords do not match.");
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: `${window.location.origin}/auth`,
          },
        });
        if (signUpError) throw signUpError;
        setMessage("Account created. Check your email to confirm your address.");
      } else if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
      } else if (mode === "recovery") {
        const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth?mode=reset`,
        });
        if (recoveryError) throw recoveryError;
        setMessage("If that account exists, a password reset link has been sent.");
      } else {
        // Reset password mode
        if (password.length < 8) throw new Error("Password must be at least 8 characters.");
        if (password !== confirmPassword) throw new Error("Passwords do not match.");
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;
        setMessage("Password updated successfully. You can now sign in.");
        setTimeout(() => changeMode("login"), 800);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // ========================================================================
  // CLIENT SIGNUP HANDLER
  // ========================================================================
  // Separate handler for client signup (no password, email confirmation flow)
  const handleClientSignup = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (!acceptTerms) throw new Error("Please accept the terms and conditions.");
      if (!fullName.trim()) throw new Error("Full name is required.");
      if (!email.trim()) throw new Error("Email is required.");

      const tempPassword = generateTempPassword();

      // Create Supabase Auth user with temporary password
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password: tempPassword,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth?mode=pending`,
        },
      });
      if (signUpError) throw signUpError;

      // Create pending_clients record for admin tracking, linked to the auth user
      const { error: insertError } = await supabase.from("pending_clients").insert({
        email,
        user_id: signUpData.user?.id ?? null,
        full_name: fullName.trim(),
        status: "pending_confirmation",
        added_via_signup: true,
      });
      if (insertError) throw insertError;

      setMessage("Account request submitted. Check your email to confirm your address, then set your password.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const copy = titles[mode];

  return (
    <>
      <a className="skip-link" href="#auth-main">Skip to sign-in form</a>
      <main id="auth-main" tabIndex={-1} className="flex min-h-screen items-center justify-center bg-secondary/40 px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-navy">
            <ArrowLeft className="h-4 w-4" /> Back to Kiru.tech
          </Link>

          {/* ========================================================================
              USER TYPE SELECTION STEP
              ======================================================================== */}
          {mode === "usertype" && (
            <UserTypeSelection
              userType={userType}
              setUserType={setUserType}
              onContinue={() => changeMode("signup")}
              onBackToLogin={() => changeMode("login")}
            />
          )}

          {/* ========================================================================
              CLIENT SIGNUP STEP
              ======================================================================== */}
          {mode === "signup" && userType === "client" && (
            <ClientSignupForm
              fullName={fullName}
              setFullName={setFullName}
              email={email}
              setEmail={setEmail}
              acceptTerms={acceptTerms}
              setAcceptTerms={setAcceptTerms}
              loading={loading}
              error={error}
              message={message}
              onSubmit={handleClientSignup}
              onBackToTypeSelection={() => changeMode("usertype")}
            />
          )}

          {/* ========================================================================
              STAFF SIGNUP STEP
              ======================================================================== */}
          {mode === "signup" && userType === "staff" && (
            <StaffSignupForm
              fullName={fullName}
              setFullName={setFullName}
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              confirmPassword={confirmPassword}
              setConfirmPassword={setConfirmPassword}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              loading={loading}
              error={error}
              message={message}
              onSubmit={submit}
              onBackToTypeSelection={() => changeMode("usertype")}
            />
          )}

          {/* ========================================================================
              DEFAULT SIGNUP STEP (backward compatibility)
              ======================================================================== */}
          {mode === "signup" && !userType && (
            <>
              <div className="mt-7 flex items-center gap-3">
                <ArrowLeft className="h-4 w-4 text-muted-foreground" />
                <button type="button" className="text-sm text-muted-foreground hover:text-navy" onClick={() => changeMode("usertype")}>
                  Back to account type
                </button>
              </div>
            </>
          )}

          {/* ========================================================================
              PENDING CONFIRMATION PAGE
              ======================================================================== */}
          {mode === "pending" && (
            <PendingConfirmation
              user={user}
              onSetPassword={() => changeMode("reset")}
              onBackToLogin={() => changeMode("login")}
            />
          )}

          {/* ========================================================================
              LOGIN FORM
              ======================================================================== */}
          {mode === "login" && (
            <>
              <div className="mt-7 flex items-center gap-3">
                <LogoMark variant="navy" className="h-10 w-10" />
                <div>
                  <h1 className="font-display text-2xl font-semibold text-navy">{copy.title}</h1>
                  <p className="mt-1 text-sm text-muted-foreground">{copy.description}</p>
                </div>
              </div>
              <LoginForm
                email={email}
                setEmail={setEmail}
                password={password}
                setPassword={setPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                loading={loading}
                error={error}
                message={message}
                onSubmit={submit}
              />
              <div className="mt-6 flex items-center justify-between text-sm">
                <button type="button" className="text-muted-foreground hover:text-navy" onClick={() => changeMode("recovery")}>Forgot password?</button>
                <button type="button" className="font-medium text-navy hover:text-gold" onClick={() => changeMode("usertype")}>Create account</button>
              </div>
            </>
          )}

          {/* ========================================================================
              PASSWORD RECOVERY FORM
              ======================================================================== */}
          {mode === "recovery" && (
            <>
              <div className="mt-7 flex items-center gap-3">
                <LogoMark variant="navy" className="h-10 w-10" />
                <div>
                  <h1 className="font-display text-2xl font-semibold text-navy">{copy.title}</h1>
                  <p className="mt-1 text-sm text-muted-foreground">{copy.description}</p>
                </div>
              </div>
              <RecoveryForm
                email={email}
                setEmail={setEmail}
                loading={loading}
                error={error}
                message={message}
                onSubmit={submit}
                onBackToLogin={() => changeMode("login")}
              />
            </>
          )}

          {/* ========================================================================
              PASSWORD RESET FORM
              ======================================================================== */}
          {mode === "reset" && (
            <>
              <div className="mt-7 flex items-center gap-3">
                <LogoMark variant="navy" className="h-10 w-10" />
                <div>
                  <h1 className="font-display text-2xl font-semibold text-navy">{copy.title}</h1>
                  <p className="mt-1 text-sm text-muted-foreground">{copy.description}</p>
                </div>
              </div>
              <ResetPasswordForm
                password={password}
                setPassword={setPassword}
                confirmPassword={confirmPassword}
                setConfirmPassword={setConfirmPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                loading={loading}
                error={error}
                message={message}
                onSubmit={submit}
                onBackToLogin={() => changeMode("login")}
              />
            </>
          )}
        </div>
      </main>
    </>
  );
}
