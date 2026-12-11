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

type Mode = "login" | "signup" | "recovery" | "reset";

const titles: Record<Mode, { title: string; description: string }> = {
  login: { title: "Welcome back", description: "Sign in to your Kiru workspace." },
  signup: { title: "Create your account", description: "Register first; an administrator assigns workspace access." },
  recovery: { title: "Reset your password", description: "Enter your email to receive a secure reset link." },
  reset: { title: "Choose a new password", description: "Enter and confirm your new password." },
};

const Auth = () => {
  const [params, setParams] = useSearchParams();
  const modeParam = params.get("mode");
  const mode: Mode = modeParam === "signup" || modeParam === "recovery" || modeParam === "reset" ? modeParam : "login";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { user, role, clientId, loading: authLoading } = useAuth();

  useEffect(() => {
    const page = titles[mode];
    setPageMetadata({
      title: `${page.title} — Kiru Tech`,
      description: page.description,
      robots: "noindex, nofollow",
    });
  }, [mode]);

  useEffect(() => {
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setMessage("");
    setError("");
  }, [mode]);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setParams({ mode: "reset" }, { replace: true });
      }
    });
    return () => data.subscription.unsubscribe();
  }, [setParams]);

  if (!authLoading && user && mode !== "reset" && (role || clientId)) {
    return <Navigate to={role ? "/admin" : "/client"} replace />;
  }

  const changeMode = (next: Mode) => {
    setParams(next === "login" ? {} : { mode: next });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (mode === "signup") {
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
        if (password.length < 8) throw new Error("Password must be at least 8 characters.");
        if (password !== confirmPassword) throw new Error("Passwords do not match.");
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;
        setMessage("Password updated successfully.");
        setTimeout(() => changeMode("login"), 800);
      }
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
        <div className="mt-7 flex items-center gap-3">
          <LogoMark variant="navy" className="h-10 w-10" />
          <div>
            <h1 className="font-display text-2xl font-semibold text-navy">{copy.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{copy.description}</p>
          </div>
        </div>

        <form className="mt-7 space-y-4" onSubmit={submit}>
          {mode === "signup" && (
            <div className="space-y-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
            </div>
          )}
          {mode === "signup" && (
            <div className="flex items-start gap-3">
              <input
                id="acceptTerms"
                name="acceptTerms"
                type="checkbox"
                required
                className="mt-1 h-4 w-4 accent-[hsl(var(--gold))]"
              />
              <div className="text-sm leading-relaxed">
                <Label htmlFor="acceptTerms" className="cursor-pointer font-medium text-foreground">
                  Accept Terms and conditions
                </Label>
                <p className="mt-1 text-muted-foreground">
                  Please review our <Link to="/privacy" className="font-medium text-navy underline underline-offset-2">Privacy Policy</Link> and <Link to="/terms" className="font-medium text-navy underline underline-offset-2">Terms of Service</Link>.
                </p>
              </div>
            </div>
          )}
          {mode !== "reset" && (
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </div>
          )}
          {mode !== "recovery" && (
            <div className="space-y-2">
              <Label htmlFor="password">{mode === "reset" ? "New password" : "Password"}</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className="pr-10"
                />
                <button type="button" className="absolute right-3 top-2.5 text-muted-foreground" onClick={() => setShowPassword((value) => !value)} aria-label="Toggle password visibility">
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
          )}
          {(mode === "signup" || mode === "reset") && (
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input id="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
            </div>
          )}

          {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
          {message && <p role="status" className="rounded-md border border-gold/30 bg-gold/5 px-3 py-2 text-sm text-navy">{message}</p>}

          <Button type="submit" variant="hero" className="w-full" disabled={loading}>
            {loading ? "Please wait…" : mode === "login" ? "Sign in" : mode === "signup" ? "Create account" : mode === "recovery" ? "Send reset link" : "Update password"}
          </Button>
        </form>

        {mode === "login" && (
          <div className="mt-5 flex items-center justify-between text-sm">
            <button type="button" className="text-muted-foreground hover:text-navy" onClick={() => changeMode("recovery")}>Forgot password?</button>
            <button type="button" className="font-medium text-navy hover:text-gold" onClick={() => changeMode("signup")}>Create account</button>
          </div>
        )}
        {(mode === "signup" || mode === "recovery") && (
          <button type="button" className="mt-5 w-full text-center text-sm font-medium text-navy hover:text-gold" onClick={() => changeMode("login")}>Back to sign in</button>
        )}
      </div>
    </main>
    </>
  );
};

export default Auth;
