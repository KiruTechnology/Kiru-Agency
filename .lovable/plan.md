# Sign-in and account access

## What will change
- Add email/password sign-in and sign-up pages, with email confirmation left enabled.
- Add a Login link to the public navigation and protect `/admin` for signed-in team members with an existing workspace role.
- Add an Account screen inside the admin navigation for viewing profile details, changing the user's username, changing their password, and signing out.
- Make the Team screen view-only so team members cannot edit one another's details.
- Treat the existing `admin` role as the superadmin role. Keep email read-only in the self-service account screen and never assign a role during sign-up.

## Backend and security
- Add a unique username field to the existing profile table and initialize it from signup metadata.
- Keep profile reads governed by the current team policies; restrict authenticated self-updates to the username column only.
- Require the current password for signed-in password changes. Preserve the separate `user_roles` table and verify workspace access with the existing role-check function.
- Do not provision a first administrator until the owner supplies the exact account email; the current backend has no accounts or administrator assignment.

## Technical details
- Use the existing React Router and Cloud Auth client; keep public routes separate from `/admin`.
- Add a protected admin gate that validates the user and confirms one of the existing workspace roles before rendering the dashboard.
- Keep client, project, task, calendar, and chat fixtures unchanged; they remain preview-only and are not connected to Cloud in this task.
- Verify the auth pages, signed-out guard, username/password forms, team read-only view, preview diagnostics, and relevant tests.