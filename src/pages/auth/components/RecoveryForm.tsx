/**
 * RecoveryForm.tsx
 * 
 * Password recovery / reset link request form.
 * 
 * LOGIC FLOW:
 * 1. User enters their email address
 * 2. On submit, calls supabase.auth.resetPasswordForEmail()
 * 3. Supabase sends a password reset email with a secure link
 * 4. User clicks the link → redirected to /auth?mode=reset
 * 5. User sets new password on the reset page
 * 
 * SECURITY:
 * - Only sends reset email if the email exists in the system
 * - Reset link is time-limited (configured in Supabase Auth settings)
 * - Reset link can only be used once
 * - No information revealed about whether email exists (prevents enumeration)
 */

import { useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

interface RecoveryFormProps {
  email: string;
  setEmail: (val: string) => void;
  loading: boolean;
  error: string | null;
  message: string | null;
  onSubmit: (event: FormEvent) => Promise<void>;
  onBackToLogin: () => void;
}

export function RecoveryForm({
  email,
  setEmail,
  loading,
  error,
  message,
  onSubmit,
  onBackToLogin,
}: RecoveryFormProps) {
  return (
    <>
      <div className="mt-7 flex items-center gap-3">
        <Mail className="h-10 w-10 text-primary" />
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy">Reset your password</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter your email to receive a secure reset link.
          </p>
        </div>
      </div>
      <form className="mt-8 space-y-4" onSubmit={onSubmit}>
        <div className="space-y-2">
          <Label htmlFor="recovery-email">Email</Label>
          <Input
            id="recovery-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            placeholder="you@company.com"
            disabled={loading}
          />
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
          {loading ? "Sending…" : "Send reset link"}
        </Button>
      </form>
      <button type="button" className="mt-6 w-full text-center text-sm text-muted-foreground hover:text-navy" onClick={onBackToLogin}>
        Back to sign in
      </button>
    </>
  );
}
