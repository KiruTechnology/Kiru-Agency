/**
 * ResetPasswordForm.tsx
 * 
 * Password reset form for setting a new password after email confirmation
 * or password recovery.
 * 
 * LOGIC FLOW:
 * 1. User arrives via email confirmation link or reset link
 * 2. User enters new password and confirms it
 * 3. Validates password strength (min 8 chars) and confirmation match
 * 4. Calls supabase.auth.updateUser({ password }) to set the new password
 * 5. On success, redirects to login page with success message
 * 
 * USAGE SCENARIOS:
 * - After email confirmation (client signup flow): User confirms email → sets password
 * - After password recovery: User clicks reset link → sets new password
 * 
 * SECURITY:
 * - Requires valid session (user must be authenticated via reset link)
 * - Password minimum 8 characters
 * - Password confirmation required
 * - UpdateUser requires valid auth session (link-based)
 */

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

interface ResetPasswordFormProps {
  password: string;
  setPassword: (val: string) => void;
  confirmPassword: string;
  setConfirmPassword: (val: string) => void;
  showPassword: boolean;
  setShowPassword: (val: boolean) => void;
  loading: boolean;
  error: string | null;
  message: string | null;
  onSubmit: (event: FormEvent) => Promise<void>;
  onBackToLogin: () => void;
}

export function ResetPasswordForm({
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  showPassword,
  setShowPassword,
  loading,
  error,
  message,
  onSubmit,
  onBackToLogin,
}: ResetPasswordFormProps) {
  return (
    <>
      <div className="mt-7 flex items-center gap-3">
        <ShieldCheck className="h-10 w-10 text-primary" />
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy">Choose a new password</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter and confirm your new password.
          </p>
        </div>
      </div>
      <form className="mt-8 space-y-4" onSubmit={onSubmit}>
        <div className="space-y-2">
          <Label htmlFor="reset-password">New password</Label>
          <div className="relative">
            <Input
              id="reset-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="pr-10"
              disabled={loading}
            />
            <button
              type="button"
              className="absolute right-3 top-2.5 text-muted-foreground"
              onClick={() => setShowPassword((val) => !val)}
              aria-label="Toggle password visibility"
              disabled={loading}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Password must be at least 8 characters.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="reset-confirmPassword">Confirm password</Label>
          <Input
            id="reset-confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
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
          {loading ? "Updating…" : "Update password"}
        </Button>
      </form>
    </>
  );
}
