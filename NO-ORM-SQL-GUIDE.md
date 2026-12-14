# NO-ORM SQL GUIDE

**Project:** Kiru Studio Command Centre  
**Stack:** React + Vite + Supabase (PostgreSQL)  
**Approach:** No ORM. Raw SQL migrations + Supabase JS client + hand-maintained TypeScript types.

This guide explains the database layer from first principles. It is written for future maintainers (and your future self) so you never have to guess how a table, policy, index, or type fits together.

---

## 1. Philosophy: Why No ORM?

We removed Drizzle ORM because:

1. **Supabase is already Postgres.** The `@supabase/supabase-js` client is thin, typed, and powerful enough.
2. **Migrations should be visible SQL.** An ORM hides schema changes behind code. With raw `.sql` files in `migrations/`, every table, column, and policy is auditable in git.
3. **RLS is database-level.** You write it in SQL once, and it protects data regardless of which frontend or mobile app connects later.

**The golden rule:**  
*Never edit production data through the Supabase Dashboard UI alone. Always write a numbered `.sql` migration file, run it in the SQL Editor, commit it to git, then update `types.ts`.*

---

## 2. Core Concepts Deep Dive

### 2.1 Creating a Table

A table is where your application data lives. In Supabase (Postgres), every table lives in a schema — here, we use `public`.

#### Syntax

```sql
CREATE TABLE IF NOT EXISTS public.table_name (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  column_name data_type NOT NULL DEFAULT value,
  another_column text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
```

#### Data Types You’ll Use Most

| Type | Use Case | Example |
|------|----------|---------|
| `uuid` | Primary keys, foreign keys | `id`, `user_id` |
| `text` | Unbounded strings | `name`, `email`, `description` |
| `varchar(n)` | Fixed-ish strings | `status` (if you want a limit) |
| `integer` / `bigint` | Whole numbers | `progress` (0–100) |
| `numeric(12,2)` | Money / precise decimals | `amount`, `budget_amount` |
| `boolean` | True/false | `archived`, `is_active` |
| `timestamptz` | Time with timezone | `created_at`, `due_date` |
| `text[]` | Array of strings | `services` (client services list) |
| `jsonb` | Flexible structured data | `notification_preferences`, `details` |

#### Constraints

- `PRIMARY KEY` — unique row identifier.
- `NOT NULL` — field must have a value.
- `DEFAULT` — value used if none provided (e.g., `now()`, `gen_random_uuid()`).
- `UNIQUE` — no two rows can have the same value (e.g., `invoice_number`).
- `CHECK` — validate data (e.g., `CHECK (amount >= 0)`, `CHECK (progress BETWEEN 0 AND 100)`).
- `REFERENCES other_table(id)` — foreign key relationship.

#### Real-Life Story

> **Waithaka’s invoicing disaster.**  
> Waithaka built an invoicing feature but forgot the `CHECK (amount >= 0)` constraint. A team member accidentally typed `-5000` as an invoice amount. The frontend accepted it, the database saved it, and the client received a "credit note" for negative money.  
> **Lesson:** Constraints are not bureaucracy. They are the last line of defense against bad data.

#### Importance

Tables define your domain. If the table is wrong, every query, form, and report built on top of it is wrong.

---

### 2.2 Users & Auth (Supabase Auth)

Supabase manages authentication in a separate `auth.users` table (you do not create this). Your application data refers to users via `auth.uid()`.

#### The `profiles` Pattern

Never store profile info directly in `auth.users`. Instead, create a `public.profiles` table:

```sql
CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  username text UNIQUE,
  avatar_url text,
  job_title text,
  status text,
  timezone text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
```

#### Real-Life Story

> **The missing profile.**  
> A client signed up via Supabase Auth. The welcome email was sent, but when they clicked “Dashboard,” the app crashed. Why? The code looked up `profiles` by `user_id`, but no profile row existed yet.  
> **Fix:** Always insert a matching `profiles` row inside a database trigger or your signup flow the moment `auth.users` creates a row.

#### Importance

`auth.uid()` is the bridge between Supabase Auth (who is logged in) and your application tables (what they own). Every user-facing table should link back to `profiles.user_id` or `auth.uid()`.

---

### 2.3 Row Level Security (RLS)

RLS is a Postgres feature that acts like a **bouncer at the database door**. Even if your frontend holds the `anon` API key, the database will reject queries that don’t match a policy.

#### How It Works

1. `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`
2. Create policies that say who can `SELECT`, `INSERT`, `UPDATE`, or `DELETE`.
3. If no policy matches, the row is invisible (for `SELECT`) or the write is rejected (for `INSERT`/`UPDATE`/`DELETE`).

#### Real-Life Story

> **The client who saw everyone’s projects.**  
> The Kiru CRM had a `projects` table. RLS was not enabled. A client logged in and called `supabase.from('projects').select('*')`. Because there was no RLS, the database returned **all projects** — including those belonging to other clients.  
> **Fix:** Enable RLS and add a policy: `USING (client_id = (select id from clients where client_user_id = auth.uid()))`. Now each client sees only their own rows.

#### Importance

RLS is your **security layer**. Without it, anyone with your public `anon` key can read or mutate your entire database. With it, the database enforces access rules even if your React code has a bug.

---

### 2.4 Creating Policies

A policy is a rule attached to a table.

#### Syntax

```sql
CREATE POLICY policy_name
  ON table_name
  FOR <SELECT | INSERT | UPDATE | DELETE | ALL>
  TO <anon | authenticated | public | specific_role>
  USING ( <condition for reading existing rows> )
  WITH CHECK ( <condition for new rows on INSERT/UPDATE> );
```

- `USING` — applies to `SELECT`, and to the `WHERE` clause of `UPDATE`/`DELETE` (can I see this row?).
- `WITH CHECK` — applies to `INSERT` and `UPDATE` (is this new data allowed?).

#### Common Pattern: Team vs Client

```sql
-- Team members (authenticated + role check) can manage everything
CREATE POLICY "projects_all_for_team"
  ON public.projects
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid()
        AND ur.role IN ('admin','manager','staff')
    )
  );

-- Clients can only see their own projects
CREATE POLICY "projects_select_own"
  ON public.projects
  FOR SELECT
  TO authenticated
  USING (
    client_id IN (
      SELECT id FROM public.clients
      WHERE client_user_id = auth.uid()
    )
  );
```

#### Real-Life Story

> **The unverified client loophole.**  
> A new client signed up, but the admin had not yet flipped their `status` to `'active'`. Because the RLS policy only checked `client_user_id = auth.uid()`, the unverified client could see project details, task lists, and live chat conversations before approval.  
> **Fix:** Add `AND status = 'active'` to the client-side SELECT policy. Now unverified clients see nothing until the admin verifies them.

#### Importance

Policies turn a wide-open database into a multi-tenant, role-aware system. Write them carefully — a missing policy means data leakage; an overly strict policy means your own admin can’t work.

---

### 2.5 Creating Indexes

Indexes make reads faster. Without them, every `SELECT` scans the entire table (a “sequential scan”), which gets slower as data grows.

#### Syntax

```sql
CREATE INDEX IF NOT EXISTS idx_projects_client_id
  ON public.projects(client_id);

CREATE INDEX IF NOT EXISTS idx_invoices_status
  ON public.invoices(status);

-- Composite index for queries that filter by two columns together
CREATE INDEX IF NOT EXISTS idx_projects_client_status
  ON public.projects(client_id, status);
```

#### Real-Life Story

> **The dashboard that took 8 seconds.**  
> The Kiru admin dashboard listed all projects for a client. With 50,000 rows, the query took 8 seconds because Postgres scanned every row.  
> **Fix:** `CREATE INDEX idx_projects_client_id ON projects(client_id)`. Query time dropped to 40 milliseconds.

#### Importance

Indexes are **performance insurance**. Add them on foreign keys, columns used in `WHERE`, and columns used for sorting (`ORDER BY`). Too many indexes slow down writes, so index what you actually query.

---

### 2.6 Functions (RPC) & Triggers

Sometimes logic belongs in the database, not the frontend.

#### SQL Function Example

```sql
CREATE OR REPLACE FUNCTION public.has_role(
  _user_id uuid,
  _role public.app_role
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
```

- `SECURITY DEFINER` — runs with the privileges of the function owner (bypasses RLS for the check itself).
- `SECURITY INVOKER` — runs with the caller’s privileges (respects RLS).

#### Trigger Example (auto `updated_at`)

```sql
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_invoices_updated_at
  BEFORE UPDATE ON public.invoices
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
```

#### Real-Life Story

> **The stale timestamp.**  
> The team updated invoices manually through SQL, but `updated_at` never changed because they forgot the trigger. Support couldn’t tell which invoices were recently edited.  
> **Fix:** A `BEFORE UPDATE` trigger ensures `updated_at` is always refreshed, no matter how the row is changed.

#### Importance

Functions keep business logic in one place (the database). Triggers automate maintenance (timestamps, audit logs).

---

### 2.7 Enums

Use enums for fixed sets of values.

```sql
CREATE TYPE public.app_role AS ENUM ('admin', 'manager', 'staff');
CREATE TYPE public.task_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled');
```

#### Real-Life Story

> **The typo bug.**  
> A developer inserted `task_status = 'in-progess'` (typo) instead of `'in_progress'`. The frontend broke because it only expected the four valid values.  
> **Fix:** Postgres enums reject `'in-progess'` at the database level. Typos become immediate errors, not silent data corruption.

---

## 3. The No-ORM Workflow (Step by Step)

Whenever you need a database change:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Write SQL in migrations/000X_descriptive_name.sql       │
│ 2. Run it in Supabase Dashboard → SQL Editor               │
│ 3. Update src/integrations/supabase/types.ts               │
│ 4. Use supabase.from('table') in React components          │
│ 5. Commit .sql + types.ts + component changes to git       │
└─────────────────────────────────────────────────────────────┘
```

### Example: Adding a `contact_inquiries` table

**1. Migration file:** `migrations/0003_contact_inquiries.sql`

```sql
CREATE TABLE IF NOT EXISTS public.contact_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  description text NOT NULL,
  slot text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "contact_inquiries_insert_anon"
  ON public.contact_inquiries
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "contact_inquiries_select_auth"
  ON public.contact_inquiries
  FOR SELECT TO authenticated USING (true);
```

**2. Run** in Supabase SQL Editor.

**3. Update `types.ts`** — add the table under `public.Tables` with `Row`, `Insert`, `Update`, and `Relationships`.

**4. Use in React:**

```tsx
const { error } = await supabase
  .from("contact_inquiries")
  .insert({ name, email, description, slot, status: "new" });
```

---

## 4. Project-Specific Guide

### 4.1 Where Things Live

| Path | Purpose |
|------|---------|
| `migrations/` | Numbered `.sql` files. The source of truth for schema changes. |
| `src/integrations/supabase/client.ts` | The Supabase client instance. Import `supabase` from here. |
| `src/integrations/supabase/types.ts` | TypeScript declaration of your database schema. Must match Postgres. |
| `src/hooks/useAuth.tsx` | Auth context. Resolves user role (`admin`/`manager`/`staff`) or client ID. |
| `supabase/config.toml` | Local Supabase CLI config (if you run Supabase locally). |

### 4.2 General Shape of `types.ts`

`types.ts` is a big TypeScript type called `Database`. It has this shape:

```typescript
export type Database = {
  public: {
    Tables: {
      table_name: {
        Row: { ... }          // What you get back on SELECT
        Insert: { ... }       // What you send on INSERT
        Update: { ... }       // What you send on UPDATE
        Relationships: [ ... ] // Foreign key metadata (optional but helpful)
      }
    }
    Functions: {
      function_name: {
        Args: { ... }
        Returns: ...
      }
    }
    Enums: {
      enum_name: "value1" | "value2"
    }
  }
}
```

#### Helper Types Exported

- `Tables<'table_name'>` → Row type
- `TablesInsert<'table_name'>` → Insert type
- `TablesUpdate<'table_name'>` → Update type
- `Enums<'enum_name'>` → Enum union type

#### Real Example from this Project

```typescript
projects: {
  Row: {
    id: string
    client_id: string
    created_by: string
    name: string
    status: string
    progress: number
    budget_amount: number | null
    // ... etc
  }
  Insert: { ... }
  Update: { ... }
  Relationships: [
    { foreignKeyName: "projects_client_id_fkey", columns: ["client_id"], referencedRelation: "clients", referencedColumns: ["id"] },
    { foreignKeyName: "projects_created_by_fkey", columns: ["created_by"], referencedRelation: "profiles", referencedColumns: ["user_id"] },
  ]
}
```

### 4.3 What Maintainers Must Care About

| Priority | Item | Why |
|----------|------|-----|
| **P0** | RLS enabled on every user-facing table | Prevents data leaks. |
| **P0** | `types.ts` matches Postgres schema | TypeScript lies otherwise; runtime errors appear. |
| **P1** | Foreign keys + indexes on queried columns | Data integrity + speed. |
| **P1** | Numbered migrations committed to git | Reproducible schema; audit trail. |
| **P2** | `has_role()` RPC used for admin checks | Centralized role logic. |
| **P2** | `provision_first_admin` only called once | Seeds the superadmin account. |

### 4.4 The `has_role` Pattern (Role-Based Access)

This project checks roles via an RPC function instead of hardcoding role logic in TypeScript:

```ts
const { data: isAdmin } = await supabase.rpc("has_role", {
  _user_id: user.id,
  _role: "admin",
});
```

**Why:** The database is the source of truth for roles. If you change a role in SQL, every client checking `has_role` picks it up immediately.

### 4.5 The `provision_first_admin` Pattern

This project seeds the first admin via a secure SQL function:

```sql
SELECT public.provision_first_admin('admin@kiru.tech');
```

**Important:** Run this **once** in the Supabase SQL Editor after migrations. It creates the initial admin profile and role. After that, the admin creates staff/clients through the UI.

### 4.6 Adding a New Table: Checklist

1. [ ] Create `migrations/000X_name.sql`
2. [ ] `CREATE TABLE` with `uuid` PK, `created_at`, `updated_at`
3. [ ] Add foreign keys with `ON DELETE CASCADE` where appropriate
4. [ ] `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`
5. [ ] Write policies (`USING` for reads, `WITH CHECK` for writes)
6. [ ] Add indexes on filtered/sorted columns
7. [ ] Run migration in Supabase SQL Editor
8. [ ] Add table to `types.ts` (`Row`, `Insert`, `Update`, `Relationships`)
9. [ ] Use `supabase.from('table')` in components
10. [ ] Commit SQL + types + code to git

### 4.7 Adding a New Column to Existing Table

```sql
ALTER TABLE public.projects
  ADD COLUMN archived boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_projects_archived
  ON public.projects(archived);
```

Then update the corresponding `Row`, `Insert`, and `Update` types in `types.ts`.

---

## 5. Cheat Sheet

| Task | SQL |
|------|-----|
| Create table | `CREATE TABLE public.t (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), ...);` |
| Enable RLS | `ALTER TABLE public.t ENABLE ROW LEVEL SECURITY;` |
| Policy: select own rows | `CREATE POLICY ... ON t FOR SELECT TO authenticated USING (user_id = auth.uid());` |
| Policy: insert any | `CREATE POLICY ... ON t FOR INSERT TO anon WITH CHECK (true);` |
| Add column | `ALTER TABLE public.t ADD COLUMN column_name type;` |
| Add index | `CREATE INDEX IF NOT EXISTS idx_t_col ON public.t(column_name);` |
| Create enum | `CREATE TYPE public.status AS ENUM ('a','b');` |
| Create function | `CREATE OR REPLACE FUNCTION public.fn() RETURNS ... LANGUAGE sql AS $$ ... $$;` |
| Run RPC from JS | `await supabase.rpc('fn_name', { arg: value })` |

---

## 6. Common Pitfalls

| Pitfall | Symptom | Fix |
|---------|---------|-----|
| Forgot `ENABLE ROW LEVEL SECURITY` | Any `anon` user can read all rows | Run `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` |
| `types.ts` out of sync with Postgres | TypeScript says column exists, runtime says it doesn’t | Update `types.ts` immediately after every migration |
| Using `auth.uid()` in `WITH CHECK` for `INSERT` | New rows rejected even by owner | `auth.uid()` works in `WITH CHECK`, but ensure the user is authenticated |
| No index on foreign key | Dashboard slow as data grows | Add `CREATE INDEX` on every `..._id` foreign key |
| Editing production data in Dashboard UI | Schema drift; git out of sync | Always use migration files |

---

## 7. Story Summary

> **Waithaka’s rule for the Kiru CRM:**  
> If it touches the database, it starts in `migrations/`, runs in SQL Editor, is reflected in `types.ts`, and is protected by RLS.  
> No shortcuts. No ORM magic. Just SQL you can read, version, and defend.

When in doubt, open `migrations/0000_kiru_admin_workspace.sql` and read how the first table, role, and admin were seeded. Every other migration follows that same pattern.
