/**
 * StaffSignupForm.tsx
 * 
 * Staff account registration form with password.
 * 
 * LOGIC FLOW:
 * 1. User enters full name, email, password, and confirms password
 * 2. Validates password strength (min 8 chars) and confirmation match
 * 3. Calls supabase.auth.signUp() with email + password + full_name metadata
 * 4. Supabase sends confirmation email (if email confirmations enabled)
 * 5. User confirms email → can sign in
 * 6. Admin must assign a workspace role (admin/manager/staff) via Admin > Team > Pending workspace access
 * 7. Without a role, user sees "Workspace access required" page
 * 
 * WHY ADMIN ROLE ASSIGNMENT:
 * - Prevents unauthorized staff access to the workspace
 * - Admin controls who gets what level of access
 * - Follows principle of least privilege
 * 
 * SECURITY:
 * - Password minimum 8 characters
 * - Password confirmation required
 * - Email confirmation required (if enabled in Supabase)
 * - Role-based access control enforced by RLS policies
 */

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

interface StaffSignupFormProps {
  fullName: string;
  setFullName: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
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
  onBackToTypeSelection: () => void;
}

export function StaffSignupForm({
  fullName,
  setFullName,
  email,
  setEmail,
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
  onBackToTypeSelection,
}: StaffSignupFormProps) {
  return (
    <>
      <div className="mt-7 flex items-center gap-3">
        <ShieldCheck className="h-10 w-10 text-primary" />
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy">Create Staff Account</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Register first; an administrator assigns workspace access.
          </p>
        </div>
      </div>
      <form className="mt-8 space-y-4" onSubmit={onSubmit}>
        <div className="space-y-2">
          <Label htmlFor="staff-fullName">Full name</Label>
          <Input
            id="staff-fullName"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
            placeholder="Jane Doe"
            disabled={loading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="staff-email">Email</Label>
          <Input
            id="staff-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            placeholder="jane@kiru.tech"
            disabled={loading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="staff-password">Password</Label>
          <div className="relative">
            <Input
              id="staff-password"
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
          <Label htmlFor="staff-confirmPassword">Confirm password</Label>
          <Input
            id="staff-confirmPassword"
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
          {loading ? "Submitting…" : "Create account"}
        </Button>
      </form>
      <button type="button" className="mt-6 w-full text-center text-sm text-muted-foreground hover:text-navy" onClick={onBackToTypeSelection}>
        Choose a different account type
      </button>
    </>
  );
}
