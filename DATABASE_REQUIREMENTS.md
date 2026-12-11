# Kiru workspace database requirements

## Migration baseline

Database changes are additive and live in `drizzle/migrations/`:

- `0000_kiru_admin_workspace.sql` creates staff roles, profiles, clients, projects, tasks, conversations, calendar events, and activity history with row-level security (RLS).
- `0001_client_portal_accounts_and_project_requests.sql` links client accounts to client records and adds project/feature requests and meeting requests.
- `0002_workspace_persistence_and_first_admin.sql` adds project progress, safe workspace-directory and task/conversation creation functions, and a guarded first-admin bootstrap function.

Apply pending migrations through the trusted Cloud migration connection configured as `LOVABLE_DB_MIGRATION_URL`. Do not put that connection string, a service-role key, or any database credential in a `VITE_` variable. The browser uses only the Supabase URL and publishable key; RLS remains the authorization boundary.

The local workspace does not currently have `LOVABLE_DB_MIGRATION_URL` or a service-role key configured. Migration `0002` is therefore **written but not confirmed applied to Cloud**. The app expects the new `projects.progress` column and the functions introduced by that migration.

## Data model

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "has profile"
  AUTH_USERS ||--o{ USER_ROLES : "has staff role"
  CLIENTS o|--|| AUTH_USERS : "optional linked client_user_id"
  CLIENTS ||--o{ PROJECTS : owns
  PROJECTS ||--o{ TASKS : contains
  TASKS ||--o{ TASK_ASSIGNEES : assigned
  AUTH_USERS ||--o{ TASK_ASSIGNEES : "assigned user"
  PROJECTS ||--o{ PROJECT_REQUESTS : receives
  AUTH_USERS ||--o{ PROJECT_REQUESTS : creates
  PROJECTS ||--o{ CLIENT_MEETING_REQUESTS : schedules
  AUTH_USERS ||--o{ CLIENT_MEETING_REQUESTS : requests
  CONVERSATIONS ||--o{ CONVERSATION_MEMBERS : includes
  AUTH_USERS ||--o{ CONVERSATION_MEMBERS : joins
  CONVERSATIONS ||--o{ MESSAGES : contains
  AUTH_USERS ||--o{ MESSAGES : authors
  CLIENTS o|--o{ CALENDAR_EVENTS : related
  PROJECTS o|--o{ CALENDAR_EVENTS : related
```

`projects.progress` is an integer from 0 to 100. A client sees only projects belonging to the client record linked to their authenticated user. Client account links are unique; the account must be confirmed before it can be linked.

## Authorization invariants

| Actor | Allowed access |
| --- | --- |
| Signed-out visitor | Public marketing pages only; no workspace records |
| Staff member | Workspace records allowed by their RLS policies; assigned tasks can be updated; team requirements can be created |
| Manager | Staff workspace access plus client/project/task/conversation management and meeting-request review |
| Administrator | Manager access plus team-profile edits and client account linking; role changes remain a privileged backend operation |
| Linked client | Own linked client record, its projects/tasks, own feature requests and meeting requests, and own profile |

- Roles live in `public.user_roles`, never in sign-up metadata or client-editable profile fields.
- `has_role` only checks the authenticated caller's own user ID; clients cannot use it to inspect another account's role.
- `get_workspace_directory` returns staff directory data only to authenticated workspace members.
- `create_workspace_task` and `create_workspace_conversation` use the caller's session and rely on table RLS for authorization. Their multi-row writes are transactional.
- A client can create a feature request only for a project owned by their linked client record. Meeting times must be in the future; managers/admins can approve or decline them.
- Users can update their own profile and password. Only administrators can edit other team profiles. Profile updates do not grant roles.
- Sign-up creates an unprivileged account. It never grants a staff role.

## Data and module flow

```mermaid
flowchart LR
  UI["Admin / client portal / account forms"] --> AUTH["AuthProvider: session + role/client link"]
  AUTH --> GUARD["AuthGuard / ClientGuard"]
  GUARD --> DATA["workspaceData.ts: typed reads, writes, row mapping"]
  DATA --> API["Supabase client: publishable key + user session"]
  API --> RLS["Postgres RLS policies and checked RPCs"]
  RLS --> DB["Cloud tables"]
  DB --> RLS
  RLS --> API
  API --> DATA
  DATA --> UI
```

```mermaid
sequenceDiagram
  participant Form as React form
  participant Data as workspaceData.ts
  participant Client as Supabase client
  participant Policy as Postgres RLS / RPC
  participant Table as Workspace tables
  Form->>Data: Submit typed camelCase values
  Data->>Data: Map values to database snake_case
  Data->>Client: Send request with current user session
  Client->>Policy: Request with publishable key + JWT
  Policy->>Policy: Validate caller, row ownership, and role
  Policy->>Table: Commit permitted write atomically
  Table-->>Client: Persisted row(s)
  Client-->>Data: Typed database result
  Data->>Data: Map snake_case rows to UI records
  Data-->>Form: Refresh saved workspace state
```

## First administrator bootstrap

After the owner verifies the intended account and confirms it exists with a confirmed email, a trusted database operator can call `public.provision_first_admin(_account_email)` once using the privileged migration/admin path. The function refuses an unknown or unconfirmed account, serializes concurrent bootstrap attempts, and will not replace an already-existing administrator. It is not executable by `anon` or `authenticated`; never call it from browser code or expose a service-role credential.

## Permission/workflow verification checklist

Run these checks against a non-production Cloud project after applying migrations:

1. Sign up a new account and verify it has no row in `user_roles` and cannot open `/admin`.
2. Link one confirmed account to a client. Verify it can read that client's projects but cannot read another client's records.
3. Verify that client can create a feature request and future meeting request only for its own project; reject past meeting times and cross-client project IDs.
4. Verify a staff account can create a requirement and update only tasks allowed by assignment/RLS, but cannot create clients/projects or edit another user's profile.
5. Verify managers can create/update workspace projects/tasks and review meeting requests, but cannot edit team profiles or link client accounts.
6. Verify administrators can edit team profiles and link clients, but sign-up and self-profile updates never add or change roles.
7. Verify messages, calendar events, client records, tasks, and requests remain after a reload and appear only to authorized users.
8. Check client, account, and admin pages at narrow mobile width and desktop width, including loading, empty, and error states.

The current local test/build checks do not substitute for these authenticated Cloud RLS checks.
