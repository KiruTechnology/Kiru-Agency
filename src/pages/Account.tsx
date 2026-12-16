/**
 * Account.tsx - User Account Settings Page
 * 
 * ============================================================================
 * OVERVIEW
 * ============================================================================
 * Allows authenticated users to manage their profile information and password.
 * Accessible at /account. Redirects unauthenticated users to /auth.
 * 
 * ============================================================================
 * TWO MAIN FUNCTIONS
 * ============================================================================
 * 
 * 1. PROFILE MANAGEMENT
 *    - Loads user's profile from the `profiles` table on mount
 *    - Allows editing: full_name, username, job_title, timezone
 *    - Validates username format (3-30 chars, alphanumeric + dots/underscores/hyphens)
 *    - Updates profile via supabase.from("profiles").update()
 * 
 * 2. PASSWORD CHANGE
 *    - Requires current password verification
 *    - Validates new password (min 8 chars, confirmation match)
 *    - Uses supabase.auth.updateUser() with current_password for re-authentication
 * 
 * ============================================================================
 * STATE MANAGEMENT
 * ============================================================================
 * - fullName, username, jobTitle, timezone: Profile form fields
 * - currentPassword, newPassword, confirmPassword: Password change form fields
 * - profileLoading: Loading state for profile fetch
 * - busy: Submission loading state (disables buttons)
 * - error, message: User-facing error/success messages
 * 
 * ============================================================================
 * SECURITY
 * ============================================================================
 * - Requires authenticated user (redirects to /auth if not logged in)
 * - Password change requires current_password (re-authentication)
 * - Username format validated client-side before submission
 * - All mutations go through Supabase with RLS policies enforced
 */

import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogoMark } from "@/components/site/Logo";
import { SkeletonLoader } from "@/components/SkeletonLoader";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { setPageMetadata } from "@/lib/metadata";

const Account = () => {
  // ========================================================================
  // AUTH STATE
  // ========================================================================
  // user: Current Supabase auth user object
  // role: User's workspace role (admin | manager | staff | null)
  // clientId: Client record ID linked to this user (if client)
  // accessError: Error message if user has no workspace access
  // loading: Initial auth loading state
  const { user, role, clientId, accessError, loading } = useAuth();

  // ========================================================================
  // PROFILE FORM STATE
  // ========================================================================
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [timezone, setTimezone] = useState("UTC");

  // ========================================================================
  // PASSWORD CHANGE FORM STATE
  // ========================================================================
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // ========================================================================
  // UI STATE
  // ========================================================================
  const [profileLoading, setProfileLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // ========================================================================
  // PAGE METADATA
  // ========================================================================
  useEffect(() => {
    setPageMetadata({
      title: "Account settings — Kiru Tech",
      description: "Manage your Kiru account profile and password.",
      robots: "noindex, nofollow",
    });
  }, []);

  // ========================================================================
  // LOAD USER PROFILE
  // ========================================================================
  // Fetches profile data from the `profiles` table when user mounts or changes
  // Uses an `active` flag to prevent state updates on unmounted component
  useEffect(() => {
    if (!user) return;
    let active = true;
    setProfileLoading(true);
    void (async () => {
      try {
        const { data, error: profileError } = await supabase.from("profiles")
          .select("full_name, username, job_title, timezone")
          .eq("user_id", user.id)
          .single();
        if (!active) return;
        if (profileError) throw profileError;
        setFullName(data.full_name);
        setUsername(data.username);
        setJobTitle(data.job_title);
        setTimezone(data.timezone);
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load your profile.");
      } finally {
        if (active) setProfileLoading(false);
      }
    })();
    return () => { active = false; };
  }, [user]);

  // ========================================================================
  // UNAUTHENTICATED REDIRECT
  // ========================================================================
  // If auth has loaded but no user exists, redirect to login page
  if (!loading && !user) return <Navigate to="/auth" replace />;

  // ========================================================================
  // SAVE PROFILE
  // ========================================================================
  // Validates username format, then updates the profiles table
  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (!user) throw new Error("Sign in to update your account.");

      // Normalize username: trim and lowercase
      const cleanUsername = username.trim().toLowerCase();

      // Validate username: 3-30 chars, starts with letter/number, allows dots/underscores/hyphens
      if (!/^[a-z0-9][a-z0-9._-]{2,29}$/.test(cleanUsername)) {
        throw new Error("Username must be 3–30 characters and use letters, numbers, dots, underscores, or hyphens.");
      }

      // Update profile in database
      const { error: saveError } = await supabase.from("profiles").update({
        full_name: fullName.trim(),
        username: cleanUsername,
        job_title: jobTitle.trim(),
        timezone: timezone.trim() || "UTC",
      }).eq("user_id", user.id);
      if (saveError) throw saveError;

      setMessage("Profile saved.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save your profile.");
    } finally {
      setBusy(false);
    }
  };

  // ========================================================================
  // CHANGE PASSWORD
  // ========================================================================
  // Requires current password for re-authentication, then updates via Supabase Auth
  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (!currentPassword) throw new Error("Enter your current password.");
      if (newPassword.length < 8) throw new Error("Password must be at least 8 characters.");
      if (newPassword !== confirmPassword) throw new Error("Passwords do not match.");

      // updateUser with current_password performs re-authentication before change
      const { error: passwordError } = await supabase.auth.updateUser({
        current_password: currentPassword,
        password: newPassword,
      });
      if (passwordError) throw passwordError;

      // Clear password fields on success
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Password updated.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to change your password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-muted/40 px-4 py-10 sm:px-6">
      <a className="skip-link" href="#account-main">Skip to account settings</a>
      <div id="account-main" className="mx-auto max-w-2xl">
        {/* Back link to appropriate dashboard based on user type */}
        <Link to={role ? "/admin" : clientId ? "/client" : "/"} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-navy">
          <ArrowLeft className="h-4 w-4" /> Back to workspace
        </Link>

        <div className="mt-7 flex items-center gap-3">
          <LogoMark variant="navy" className="h-10 w-10" />
          <div>
            <h1 className="font-display text-2xl font-semibold text-navy">Account settings</h1>
            <p className="mt-1 text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        {/* Error / Access / Success messages */}
        {accessError && <p role="alert" className="mt-5 border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{accessError}</p>}
        {error && <p role="alert" className="mt-5 border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        {message && <p role="status" className="mt-5 border border-status-complete/30 bg-status-complete/5 p-3 text-sm text-status-complete">{message}</p>}

        {/* Profile Edit Section */}
        <section className="mt-6 border border-border bg-card p-5 sm:p-7">
          <h2 className="font-display text-lg font-semibold">Profile</h2>
          {profileLoading ? (
            <SkeletonLoader label="Loading your profile information" size="compact" rows={4} className="mt-5" />
          ) : (
            <form className="mt-5 space-y-4" onSubmit={saveProfile}>
              <div className="space-y-2"><Label htmlFor="full-name">Full name</Label><Input id="full-name" value={fullName} onChange={(event) => setFullName(event.target.value)} required maxLength={120} /></div>
              <div className="space-y-2"><Label htmlFor="username">Username</Label><Input id="username" value={username} onChange={(event) => setUsername(event.target.value)} required maxLength={30} autoComplete="username" /></div>
              <div className="space-y-2"><Label htmlFor="job-title">Job title</Label><Input id="job-title" value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} maxLength={120} /></div>
              <div className="space-y-2"><Label htmlFor="timezone">Time zone</Label><Input id="timezone" value={timezone} onChange={(event) => setTimezone(event.target.value)} maxLength={80} /></div>
              <Button type="submit" disabled={busy}>Save profile</Button>
            </form>
          )}
        </section>

        {/* Password Change Section */}
        <section className="mt-5 border border-border bg-card p-5 sm:p-7">
          <h2 className="font-display text-lg font-semibold">Change password</h2>
          <form className="mt-5 space-y-4" onSubmit={changePassword}>
            <div className="space-y-2"><Label htmlFor="current-password">Current password</Label><Input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></div>
            <div className="space-y-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required minLength={8} /></div>
            <div className="space-y-2"><Label htmlFor="confirm-password">Confirm new password</Label><Input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={8} /></div>
            <Button type="submit" variant="outline" disabled={busy}>Update password</Button>
          </form>
        </section>
      </div>
    </main>
  );
};

export default Account;
