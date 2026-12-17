/**
 * LoginForm.tsx
 * 
 * Handles user authentication (sign-in) for the Kiru platform.
 * 
 * LOGIC FLOW:
 * 1. User enters email and password
 * 2. On submit, calls supabase.auth.signInWithPassword()
 * 3. If successful, Supabase sets the session and redirects to /admin or /client
 * 4. If failed, displays error message
 * 
 * PROPS:
 * - onLogin: Callback fired when login succeeds (used by parent to handle redirect)
 * - loading: Boolean to disable form during submission
 * - error: Error message string to display
 * - message: Success/info message string to display
 * 
 * SECURITY:
 * - Password is never logged or stored in state beyond form submission
 * - Uses Supabase's built-in rate limiting and brute-force protection
 * - Session is managed by Supabase client (cookies/localStorage)
 */

import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LoginFormProps {
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  showPassword: boolean;
  setShowPassword: (val: boolean) => void;
  loading: boolean;
  error: string | null;
  message: string | null;
  onSubmit: (event: FormEvent) => Promise<void>;
}

export function LoginForm({
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  loading,
  error,
  message,
  onSubmit,
}: LoginFormProps) {
  return (
    <form className="mt-8 space-y-4" onSubmit={onSubmit}>
      <div className="space-y-2">
        <Label htmlFor="login-email">Email</Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          placeholder="you@company.com"
          disabled={loading}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="login-password">Password</Label>
        <div className="relative">
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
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
        {loading ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
