# Sign-in first, then role-aware workspace and client access

## What will change
- Build branded sign-in and self-sign-up screens first, including email/password, Google, and Sign in with Lovable; keep email confirmation enabled.
- Add a homepage login link, public password recovery and reset screens, and protected `/admin` and `/client` areas.
- Give clients a private project-progress view, meeting requests, feature requests, project details, and profile editing; unlinked client accounts see no project data.
- Add an account area for all signed-in users. Users can edit their own profile and password; email stays read-only, admins may edit teammate profiles, and other teammates can only view them.
- Add project detail and requirement creation for admins and team members, without allowing clients to create internal requirements.
- Never assign a workspace role during sign-up or provision the first administrator without the owner's exact account email.

## Backend and security
- Extend profiles with a unique username and initialize it at signup; keep privilege assignments solely in `user_roles`.
- Link client accounts explicitly to client records, and enforce linked-project visibility and request permissions in Cloud row policies.
- Store feature requests and internal requirements as typed project records with separate write policies.
- Preserve existing roles (`admin`, `manager`, `staff`); treat `admin` as the superadmin and keep email changes outside self-service.
- Apply additive Cloud migrations with explicit grants, RLS, indexes, and narrowly scoped RPCs where linking requires server-side validation.

## Technical details
- Use React Router and the existing Cloud Auth client; keep public marketing pages separate from protected workspaces.
- Validate sessions with `getUser()` and resolve workspace roles through the existing protected role-check function.
- Connect new account, client, profile, and project workflows to Cloud records; keep existing dashboard preview fixtures clearly isolated until their data sources are migrated.
- Verify sign-in/sign-up UI, signed-out guards, client isolation, profile/team permissions, project workflows, and responsive screens. First-admin provisioning remains blocked until the owner supplies the exact account email.