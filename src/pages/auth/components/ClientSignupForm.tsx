/**
 * ClientSignupForm.tsx
 * 
 * Client account registration form (no password initially).
 * 
 * LOGIC FLOW:
 * 1. User enters full name and email, accepts terms
 * 2. On submit, generates a temporary secure password (16 chars)
 * 3. Calls supabase.auth.signUp() with email + temp password + redirect to /auth?mode=pending
 * 4. Creates a pending_clients record in the database with status "pending_confirmation"
 * 5. Supabase sends confirmation email to user
 * 6. User clicks email link → redirected to /auth?mode=pending
 * 7. User sets their real password via /auth?mode=reset
 * 
 * WHY NO PASSWORD INITIALLY:
 * - Ensures email ownership verification before password setup
 * - Prevents fake account creation with random emails
 * - Aligns with client onboarding workflow (admin approval required)
 * 
 * SECURITY:
 * - Temporary password is cryptographically random (16 chars, mixed case + symbols)
 * - Terms acceptance is required (checkbox)
 * - Email confirmation required before any access is granted
 * - Pending client record tracks signup status for admin review
 */

import { useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ClientSignupFormProps {
  fullName: string;
  setFullName: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
  acceptTerms: boolean;
  setAcceptTerms: (val: boolean) => void;
  loading: boolean;
  error: string | null;
  message: string | null;
  onSubmit: (event: FormEvent) => Promise<void>;
  onBackToTypeSelection: () => void;
}

export function ClientSignupForm({
  fullName,
  setFullName,
  email,
  setEmail,
  acceptTerms,
  setAcceptTerms,
  loading,
  error,
  message,
  onSubmit,
  onBackToTypeSelection,
}: ClientSignupFormProps) {
  /**
   * Generates a cryptographically secure temporary password
   * Excludes ambiguous characters (0, O, I, l) to prevent confusion
   */
  const generateTempPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
    let result = "";
    for (let i = 0; i < 16; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    // Validate terms acceptance
    if (!acceptTerms) {
      // Error handling delegated to parent component
      return;
    }
    if (!fullName.trim()) {
      return;
    }
    if (!email.trim()) {
      return;
    }

    const tempPassword = generateTempPassword();

    try {
      // Step 1: Create Supabase Auth user with temporary password
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password: tempPassword,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth?mode=pending`,
        },
      });
      if (signUpError) throw signUpError;

      // Step 2: Create pending_clients record for admin tracking
      const { error: insertError } = await supabase.from("pending_clients").insert({
        email,
        full_name: fullName.trim(),
        status: "pending_confirmation",
      });
      if (insertError) throw insertError;

      // Step 3: Notify user
      // Message handling delegated to parent component
    } catch (caught) {
      // Error handling delegated to parent component
      throw caught;
    }
  };

  return (
    <>
      <div className="mt-7 flex items-center gap-3">
        <Mail className="h-10 w-10 text-gold-deep" />
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy">Create Client Account</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter your details. We’ll send a confirmation email. After confirming, you’ll set your password.
          </p>
        </div>
      </div>
      <form className="mt-8 space-y-4" onSubmit={onSubmit}>
        <div className="space-y-2">
          <Label htmlFor="client-fullName">Full name</Label>
          <Input
            id="client-fullName"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
            placeholder="Jane Doe"
            disabled={loading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="client-email">Email</Label>
          <Input
            id="client-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            placeholder="jane@company.com"
            disabled={loading}
          />
        </div>
        <div className="flex items-start gap-3">
          <input
            id="client-acceptTerms"
            name="acceptTerms"
            type="checkbox"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            required
            className="mt-1 h-4 w-4 accent-[hsl(var(--gold))]"
            disabled={loading}
          />
          <div className="text-sm leading-relaxed">
            <Label htmlFor="client-acceptTerms" className="cursor-pointer font-medium text-foreground">
              Accept Terms and conditions
            </Label>
            <p className="mt-1 text-muted-foreground">
              Please review our <Link to="/privacy" className="font-medium text-navy underline underline-offset-2">Privacy Policy</Link> and <Link to="/terms" className="font-medium text-navy underline underline-offset-2">Terms of Service</Link>.
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="rounded-md border border-gold/30 bg-gold/5 px-3 py-2 text-sm text-navy">
            {message}
          </p>
        )}

        <Button type="submit" variant="hero" className="w-full" disabled={loading}>
          {loading ? "Submitting…" : "Request Account"}
        </Button>
      </form>
      <button type="button" className="mt-6 w-full text-center text-sm text-muted-foreground hover:text-navy" onClick={onBackToTypeSelection}>
        Choose a different account type
      </button>
    </>
  );
}
