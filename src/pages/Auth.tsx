import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, User, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { LogoMark } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setPageMetadata } from "@/lib/metadata";
import { toast } from "sonner";

type Mode = "login" | "signup" | "recovery" | "reset" | "usertype" | "pending";

const titles: Record<Mode, { title: string; description: string }> = {
  login: { title: "Welcome back", description: "Sign in to your Kiru workspace." },
  signup: { title: "Create your account", description: "Register first; an administrator assigns workspace access." },
  usertype: { title: "Who are you?", description: "Choose your role so we can set up the right access for you." },
  recovery: { title: "Reset your password", description: "Enter your email to receive a secure reset link." },
  reset: { title: "Choose a new password", description: "Enter and confirm your new password." },
  pending: { title: "Account Pending Confirmation", description: "Check your email to confirm your address, then set your password." },
};

const Auth = () => {
  const [params, setParams] = useSearchParams();
  const modeParam = params.get("mode");
  const mode: Mode = ["signup", "recovery", "reset", "usertype", "pending"].includes(modeParam ?? "") ? modeParam : "login";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [userType, setUserType] = useState<"client" | "staff">("");
  const [acceptTerms, setAcceptTerms] = useState(false);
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
    setFullName("");
    // Preserve userType when transitioning to signup so the correct form shows.
    if (mode !== "signup") {
      setUserType("");
    }
    setAcceptTerms(false);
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

  // If already authenticated and has access, redirect to dashboard
  if (!authLoading && user && mode !== "reset" && mode !== "pending" && (role || clientId)) {
    return <Navigate to={role ? "/admin" : "/client"} replace />;
  }

  const changeMode = (next: Mode) => {
    setParams(next === "login" ? {} : { mode: next });
  };

  const generateTempPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
    let result = "";
    for (let i = 0; i < 16; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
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
            emailRedirectTo: `${window.location.origin}/auth?mode=pending`,
          },
        });
        if (signUpError) throw signUpError;
        setMessage("Account created. Check your email to confirm your address, then set your password.");
      } else if (mode === "usertype") {
        // Just a selection step, handled by UI navigation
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
        setMessage("Password updated successfully. You can now sign in.");
        setTimeout(() => changeMode("login"), 800);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleClientSignup = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (!acceptTerms) throw new Error("Please accept the terms and conditions.");
      if (!fullName.trim()) throw new Error("Full name is required.");
      if (!email.trim()) throw new Error("Email is required.");

      // Create a pending client record first
      const tempPassword = generateTempPassword();

      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password: tempPassword,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth?mode=pending`,
        },
      });
      if (signUpError) throw signUpError;

      // Record the pending client in our database
      const { error: insertError } = await supabase.from("pending_clients").insert({
        email,
        full_name: fullName.trim(),
        status: "pending_confirmation",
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

        {/* User Type Selection Step */}
        {mode === "usertype" && (
          <>
            <div className="mt-7 flex items-center gap-3">
              <LogoMark variant="navy" className="h-10 w-10" />
              <div>
                <h1 className="font-display text-2xl font-semibold text-navy">{copy.title}</h1>
                <p className="mt-1 text-sm text-muted-foreground">{copy.description}</p>
              </div>
            </div>
            <form className="mt-10 space-y-4" onSubmit={(e) => {
              e.preventDefault();
              if (userType === "client") {
                setParams({ mode: "signup" });
              } else {
                setParams({ mode: "signup" });
              }
            }}>
              <div className="space-y-3">
                <Label className="text-sm font-medium text-foreground">Select your account type</Label>
                <div className="grid gap-2">
                  <button
                    type="button"
                    onClick={() => setUserType("client")}
                    className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl border ${
                      userType === "client"
                        ? "border-gold bg-gold/10 text-gold-deep"
                        : "border-border text-muted-foreground hover:border-gold/50"
                    }`}
                  >
                    <User className="h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-foreground">I am a Client</p>
                      <p className="text-xs text-muted-foreground">For hiring Kiru for software products</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserType("staff")}
                    className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl border ${
                      userType === "staff"
                        ? "border-gold bg-gold/10 text-gold-deep"
                        : "border-border text-muted-foreground hover:border-gold/50"
                    }`}
                  >
                    <ShieldCheck className="h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-foreground">I am a Staff Member</p>
                      <p className="text-xs text-muted-foreground">For joining the Kiru team</p>
                    </div>
                  </button>
                </div>
              </div>
              <div className="mt-6 flex gap-2">
                <Button type="submit" variant="hero" className="flex-1" disabled={!userType}>
                  Continue
                </Button>
                <button
                  type="button"
                  variant="outline"
                  className="flex-1 text-sm"
                  onClick={() => changeMode("login")}
                >
                  Already have an account?
                </button>
              </div>
            </form>
            <button type="button" className="mt-6 w-full text-center text-sm text-muted-foreground hover:text-navy" onClick={() => changeMode("login")}>
              Back to sign in
            </button>
          </>
        )}

        {/* Client Signup Step (no password) */}
        {mode === "signup" && userType === "client" && (
          <>
            <div className="mt-7 flex items-center gap-3">
              <LogoMark variant="navy" className="h-10 w-10" />
              <div>
                <h1 className="font-display text-2xl font-semibold text-navy">Create Client Account</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Enter your details. We’ll send a confirmation email. After confirming, you’ll set your password.
                </p>
              </div>
            </div>
            <form className="mt-8 space-y-4" onSubmit={handleClientSignup}>
              <div className="space-y-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" value={fullName} onChange={(event) => setFullName(event.target.value)} required placeholder="Jane Doe" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="jane@company.com" />
              </div>
              <div className="flex items-start gap-3">
                <input
                  id="acceptTerms"
                  name="acceptTerms"
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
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

              {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
              {message && <p role="status" className="rounded-md border border-gold/30 bg-gold/5 px-3 py-2 text-sm text-navy">{message}</p>}

              <Button type="submit" variant="hero" className="w-full" disabled={loading}>
                {loading ? "Submitting…" : "Request Account"}
              </Button>
            </form>
            <button type="button" className="mt-6 w-full text-center text-sm text-muted-foreground hover:text-navy" onClick={() => changeMode("usertype")}>
              Choose a different account type
            </button>
          </>
        )}

        {/* Staff Signup Step (standard with password) */}
        {mode === "signup" && userType === "staff" && (
          <>
            <div className="mt-7 flex items-center gap-3">
              <LogoMark variant="navy" className="h-10 w-10" />
              <div>
                <h1 className="font-display text-2xl font-semibold text-navy">Create Staff Account</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Register first; an administrator assigns workspace access.
                </p>
              </div>
            </div>
            <form className="mt-8 space-y-4" onSubmit={submit}>
              <div className="space-y-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" value={fullName} onChange={(event) => setFullName(event.target.value)} required placeholder="Jane Doe" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="jane@kiru.tech" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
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
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input id="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
              </div>

              {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
              {message && <p role="status" className="rounded-md border border-gold/30 bg-gold/5 px-3 py-2 text-sm text-navy">{message}</p>}

              <Button type="submit" variant="hero" className="w-full" disabled={loading}>
                {loading ? "Submitting…" : "Create account"}
              </Button>
            </form>
            <button type="button" className="mt-6 w-full text-center text-sm text-muted-foreground hover:text-navy" onClick={() => changeMode("usertype")}>
              Choose a different account type
            </button>
          </>
        )}

        {/* Default signup step (backward compatibility - no userType selected) */}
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

        {/* Pending Confirmation Page */}
        {mode === "pending" && (
          <>
            <div className="mt-7 flex items-center gap-3">
              <LogoMark variant="navy" className="h-10 w-10" />
              <div>
                <h1 className="font-display text-2xl font-semibold text-navy">Account Pending Confirmation</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Check your inbox for a confirmation email from Kiru. Once confirmed, return here to set your password.
                </p>
              </div>
            </div>
            <div className="mt-10 p-6 rounded-xl border border-gold/20 bg-gold/5 text-center">
              <p className="text-sm text-navy-deep">Next step: Confirm your email, then set your password.</p>
            </div>
            <div className="mt-8 space-y-4">
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => changeMode("reset")}
                disabled={!user}
              >
                Set My Password
              </Button>
              <button type="button" className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-navy" onClick={() => changeMode("login")}>
                Already confirmed? Sign in
              </button>
            </div>
            <button type="button" className="mt-6 w-full text-center text-sm text-muted-foreground hover:text-navy" onClick={() => changeMode("usertype")}>
              Choose a different account type
            </button>
          </>
        )}

        {/* Login, Recovery, Reset (existing logic) */}
        {mode === "login" && (
          <>
            <div className="mt-7 flex items-center gap-3">
              <LogoMark variant="navy" className="h-10 w-10" />
              <div>
                <h1 className="font-display text-2xl font-semibold text-navy">{copy.title}</h1>
                <p className="mt-1 text-sm text-muted-foreground">{copy.description}</p>
              </div>
            </div>
            <form className="mt-8 space-y-4" onSubmit={submit}>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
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

              {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
              {message && <p role="status" className="rounded-md border border-gold/30 bg-gold/5 px-3 py-2 text-sm text-navy">{message}</p>}

              <Button type="submit" variant="hero" className="w-full" disabled={loading}>
                {loading ? "Please wait…" : "Sign in"}
              </Button>
            </form>

            <div className="mt-6 flex items-center justify-between text-sm">
              <button type="button" className="text-muted-foreground hover:text-navy" onClick={() => changeMode("recovery")}>Forgot password?</button>
              <button type="button" className="font-medium text-navy hover:text-gold" onClick={() => changeMode("usertype")}>Create account</button>
            </div>
          </>
        )}
        {mode === "recovery" && (
          <>
            <div className="mt-7 flex items-center gap-3">
              <LogoMark variant="navy" className="h-10 w-10" />
              <div>
                <h1 className="font-display text-2xl font-semibold text-navy">{copy.title}</h1>
                <p className="mt-1 text-sm text-muted-foreground">{copy.description}</p>
              </div>
            </div>
            <form className="mt-8 space-y-4" onSubmit={submit}>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </div>

              {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
              {message && <p role="status" className="rounded-md border border-gold/30 bg-gold/5 px-3 py-2 text-sm text-navy">{message}</p>}

              <Button type="submit" variant="hero" className="w-full" disabled={loading}>
                {loading ? "Sending…" : "Send reset link"}
              </Button>
            </form>
            <button type="button" className="mt-6 w-full text-center text-sm text-muted-foreground hover:text-navy" onClick={() => changeMode("login")}>
              Back to sign in
            </button>
          </>
        )}
        {mode === "reset" && (
          <>
            <div className="mt-7 flex items-center gap-3">
              <LogoMark variant="navy" className="h-10 w-10" />
              <div>
                <h1 className="font-display text-2xl font-semibold text-navy">{copy.title}</h1>
                <p className="mt-1 text-sm text-muted-foreground">{copy.description}</p>
              </div>
            </div>
            <form className="mt-8 space-y-4" onSubmit={submit}>
              <div className="space-y-2">
                <Label htmlFor="password">New password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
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
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input id="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
              </div>

              {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
              {message && <p role="status" className="rounded-md border border-gold/30 bg-gold/5 px-3 py-2 text-sm text-navy">{message}</p>}

              <Button type="submit" variant="hero" className="w-full" disabled={loading}>
                {loading ? "Updating…" : "Update password"}
              </Button>
            </form>
          </>
        )}
      </div>
    </main>
    </>
  );
};

export default Auth;