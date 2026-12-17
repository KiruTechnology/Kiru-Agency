/**
 * PendingConfirmation.tsx
 * 
 * Page shown after a client signs up and awaits email confirmation.
 * 
 * LOGIC FLOW:
 * 1. User signs up as a client via ClientSignupForm
 * 2. Supabase sends confirmation email with link to /auth?mode=pending
 * 3. User clicks the email link → lands on this page
 * 4. User clicks "Set My Password" → navigates to /auth?mode=reset
 * 5. User sets their password → can now sign in
 * 6. After signing in, admin must approve their pending_clients record
 * 7. Until approved, they remain in "pending_confirmation" status
 * 
 * PURPOSE:
 * - Informs user they need to check their email
 * - Provides clear next steps (confirm email → set password → wait for admin approval)
 * - Sets expectations about the admin approval process
 * 
 * PROPS:
 * - user: Current auth session (may be null if not confirmed yet)
 * - onSetPassword: Callback to navigate to password reset page
 * - onBackToLogin: Callback to navigate to login page
 */

import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface PendingConfirmationProps {
  user: { email?: string | null } | undefined;
  onSetPassword: () => void;
  onBackToLogin: () => void;
}

export function PendingConfirmation({
  user,
  onSetPassword,
  onBackToLogin,
}: PendingConfirmationProps) {
  return (
    <>
      <div className="mt-7 flex items-center gap-3">
        <Mail className="h-10 w-10 text-gold-deep" />
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy">Account Pending Confirmation</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Check your inbox for a confirmation email from Kiru. Once confirmed, return here to set your password.
          </p>
        </div>
      </div>
      <div className="mt-10 p-6 rounded-xl border border-gold/20 bg-gold/5 text-center">
        <p className="text-sm text-navy-deep">
          Next step: Confirm your email, then set your password.
        </p>
      </div>
      <div className="mt-8 space-y-4">
        <Button
          type="button"
          variant="ghost"
          className="w-full"
          onClick={onSetPassword}
          disabled={!user}
        >
          Set My Password
        </Button>
        <button type="button" className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-navy" onClick={onBackToLogin}>
          Already confirmed? Sign in
        </button>
      </div>
      <button type="button" className="mt-6 w-full text-center text-sm text-muted-foreground hover:text-navy" onClick={onBackToLogin}>
        Choose a different account type
      </button>
    </>
  );
}
