/**
 * UserTypeSelection.tsx
 * 
 * Pre-signup step where users choose their account type before registration.
 * 
 * LOGIC FLOW:
 * 1. User clicks "Create account" on login page
 * 2. This component displays two options: "I am a Client" or "I am a Staff Member"
 * 3. User selection is stored in local state (userType)
 * 4. On "Continue", parent navigates to /auth?mode=signup with the selected type
 * 
 * ACCOUNT TYPES:
 * - Client: Signs up with fullname, email, terms acceptance (NO password initially)
 *   → Goes through email confirmation → password setup → pending admin approval
 * - Staff: Signs up with fullname, email, password → admin assigns workspace role
 * 
 * PROPS:
 * - userType: Currently selected type ("client" | "staff" | "")
 * - setUserType: Callback to update selection
 * - onContinue: Callback when user clicks Continue button
 * - onBackToLogin: Callback to return to login page
 */

import { User, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface UserTypeSelectionProps {
  userType: "client" | "staff" | "";
  setUserType: (val: "client" | "staff") => void;
  onContinue: () => void;
  onBackToLogin: () => void;
}

export function UserTypeSelection({
  userType,
  setUserType,
  onContinue,
  onBackToLogin,
}: UserTypeSelectionProps) {
  return (
    <>
      <div className="mt-7 flex items-center gap-3">
        <ShieldCheck className="h-10 w-10 text-gold-deep" />
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy">Who are you?</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose your role so we can set up the right access for you.
          </p>
        </div>
      </div>
      <form className="mt-10 space-y-4" onSubmit={(e) => {
        e.preventDefault();
        onContinue();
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
            onClick={onBackToLogin}
          >
            Already have an account?
          </button>
        </div>
      </form>
      <button type="button" className="mt-6 w-full text-center text-sm text-muted-foreground hover:text-navy" onClick={onBackToLogin}>
        Back to sign in
      </button>
    </>
  );
}
