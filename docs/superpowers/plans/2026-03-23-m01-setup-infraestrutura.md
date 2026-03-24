1# M01 — Setup & Infraestrutura: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the Coachly Next.js 15 app with Supabase connected, design system applied, SQL schema documented, and the project compiling cleanly — ready for M02 Auth.

**Architecture:** Next.js 15 App Router with `src/` layout, Supabase SSR for server/client/middleware split, Tailwind + shadcn/ui for UI. All Supabase types are hand-maintained in `src/types/database.ts` for M01 (auto-generation comes later). The SQL schema is provided for manual execution in the Supabase dashboard.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, @supabase/ssr, framer-motion, react-hook-form + zod, @tanstack/react-table, recharts, date-fns, lucide-react

---

## File Map

| File | Action | Responsibility |
|------|--------|---------------|
| `package.json` + all deps | Create (via `create-next-app` + installs) | Project config |
| `.env.local` | Create | Supabase credentials |
| `middleware.ts` | Create | Route protection via Supabase session |
| `tailwind.config.ts` | Modify | Coachly design tokens |
| `src/app/globals.css` | Modify | CSS custom properties + scrollbar |
| `src/app/layout.tsx` | Modify | Root layout with Inter font + metadata |
| `src/app/page.tsx` | Create | Auth-aware redirect (root → /login or /dashboard) |
| `src/app/(auth)/login/page.tsx` | Create | Placeholder for M02 |
| `src/app/(auth)/layout.tsx` | Create | Auth group layout passthrough |
| `src/app/(dashboard)/dashboard/page.tsx` | Create | Placeholder at `/dashboard`, redirects unauthenticated |
| `src/app/(dashboard)/layout.tsx` | Create | Dashboard group layout passthrough |
| `src/lib/supabase/client.ts` | Create | Browser Supabase client |
| `src/lib/supabase/server.ts` | Create | Server Component Supabase client |
| `src/lib/supabase/middleware.ts` | Create | Middleware Supabase client + route logic |
| `src/types/database.ts` | Create | TypeScript types for trainers + students tables |
| `docs/sql/m01-schema.sql` | Create | SQL to run in Supabase dashboard (reference) |

---

## Task 1: Scaffold Next.js project in current directory

The repo root already contains `README.md` and `skills/`. Use `.` as the project path — `create-next-app` supports this.

**Files:**
- Create: all Next.js scaffold files at repo root

- [ ] **Step 1.1: Run create-next-app**

```bash
# Run from: /Users/mmoreira4/Documents/mmoreira/APLICACOES/Coachly/Coachly
npx create-next-app@latest . \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --no-turbopack \
  --yes
```

> `--yes` skips the interactive prompts using defaults. The existing `README.md` will be preserved.

- [ ] **Step 1.2: Verify scaffold**

```bash
ls src/app && cat package.json | grep '"next"'
```

Expected: `src/app/` exists, `"next": "^15.x.x"` in package.json.

---

## Task 2: Install all dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 2.1: Install Supabase**

```bash
npm install @supabase/supabase-js @supabase/ssr
```

- [ ] **Step 2.2: Init shadcn/ui (non-interactive)**

```bash
npx shadcn@latest init --defaults
```

> Uses Default style, Neutral base color, CSS variables enabled.

- [ ] **Step 2.3: Add shadcn components**

```bash
npx shadcn@latest add button input label card dialog dropdown-menu avatar badge separator skeleton tabs --overwrite
```

- [ ] **Step 2.4: Install remaining deps**

```bash
npm install framer-motion react-hook-form zod @hookform/resolvers @tanstack/react-table recharts date-fns lucide-react clsx tailwind-merge
```

- [ ] **Step 2.5: Verify install**

```bash
cat package.json | grep -E '"@supabase|framer-motion|zod|recharts"'
```

Expected: all four appear in dependencies.

---

## Task 3: Create .env.local

**Files:**
- Create: `.env.local`

> **IMPORTANT:** The user must supply their own `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` from https://kkrntmuehwrlkmdjuhet.supabase.co → Settings → API.

- [ ] **Step 3.1: Create .env.local**

Create `/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://kkrntmuehwrlkmdjuhet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=REPLACE_WITH_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=REPLACE_WITH_SERVICE_ROLE_KEY
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

- [ ] **Step 3.2: Confirm .gitignore protects it**

```bash
grep ".env.local" .gitignore
```

Expected: `.env.local` is listed. If not, add it:

```bash
echo ".env.local" >> .gitignore
```

---

## Task 4: Create directory structure

**Files:**
- Create: all required src/ subdirectories

- [ ] **Step 4.1: Create all directories**

```bash
mkdir -p src/app/\(auth\)/login \
         src/app/\(auth\)/signup \
         src/app/\(auth\)/callback \
         src/app/\(dashboard\)/dashboard \
         src/app/\(dashboard\)/alunos/novo \
         src/app/\(dashboard\)/treinos \
         src/app/\(dashboard\)/evolucao \
         src/app/\(dashboard\)/financeiro \
         src/app/onboarding \
         src/app/aluno \
         src/components/layout \
         src/components/shared \
         src/components/alunos \
         src/components/treinos \
         src/components/evolucao \
         src/components/financeiro \
         src/lib/supabase \
         src/lib/actions \
         src/lib/validations \
         src/types \
         src/hooks \
         docs/sql
```

> `src/components/ui` is already created by shadcn init.

- [ ] **Step 4.2: Verify**

```bash
ls src/lib/supabase src/types src/hooks
```

Expected: directories exist (empty is fine).

---

## Task 5: Supabase library files

**Files:**
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/middleware.ts`

- [ ] **Step 5.1: Create client.ts**

Create `src/lib/supabase/client.ts`:

```typescript
import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

- [ ] **Step 5.2: Create server.ts**

Create `src/lib/supabase/server.ts`:

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
```

- [ ] **Step 5.3: Create middleware.ts (lib)**

Create `src/lib/supabase/middleware.ts`:

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Redirect unauthenticated users away from protected routes
  const protectedPaths = ['/alunos', '/treinos', '/evolucao', '/financeiro', '/dashboard']
  const isProtected = protectedPaths.some((path) =>
    request.nextUrl.pathname.startsWith(path)
  )

  if (isProtected && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Redirect authenticated users away from auth pages
  const authPaths = ['/login', '/signup']
  const isAuthPath = authPaths.includes(request.nextUrl.pathname)

  if (isAuthPath && user) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
```

- [ ] **Step 5.4: Create root middleware.ts**

Create `middleware.ts` (project root, not in src/):

```typescript
import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

---

## Task 6: TypeScript database types

**Files:**
- Create: `src/types/database.ts`

- [ ] **Step 6.1: Create database.ts**

Create `src/types/database.ts`:

```typescript
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      trainers: {
        Row: {
          id: string
          full_name: string
          bio: string | null
          avatar_url: string | null
          specialty: string | null
          whatsapp: string | null
          plan: string
          created_at: string
          onboarding_complete: boolean
        }
        Insert: {
          id: string
          full_name: string
          bio?: string | null
          avatar_url?: string | null
          specialty?: string | null
          whatsapp?: string | null
          plan?: string
          onboarding_complete?: boolean
        }
        Update: {
          full_name?: string
          bio?: string | null
          avatar_url?: string | null
          specialty?: string | null
          whatsapp?: string | null
          plan?: string
          onboarding_complete?: boolean
        }
      }
      students: {
        Row: {
          id: string
          trainer_id: string
          full_name: string
          email: string | null
          phone: string | null
          avatar_url: string | null
          goal: string | null
          access_token: string
          status: string
          created_at: string
        }
        Insert: {
          trainer_id: string
          full_name: string
          email?: string | null
          phone?: string | null
          goal?: string | null
          status?: string
        }
        Update: {
          full_name?: string
          email?: string | null
          phone?: string | null
          avatar_url?: string | null
          goal?: string | null
          status?: string
        }
      }
    }
    Views: Record<string, never>
    Functions: {
      get_trainer_id: {
        Args: Record<string, never>
        Returns: string
      }
    }
    Enums: Record<string, never>
  }
}
```

---

## Task 7: Apply Coachly design system

**Files:**
- Modify: `src/app/globals.css`
- Modify: `tailwind.config.ts`

- [ ] **Step 7.1: Replace globals.css**

Replace the contents of `src/app/globals.css` entirely:

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --color-bg:            #E8E9E0;
  --color-surface:       #F5F5EE;
  --color-surface-muted: #D5D5C8;
  --color-surface-dark:  #192830;
  --color-white:         #FFFFFF;
  --color-text-primary:  #192830;
  --color-text-body:     #2F3136;
  --color-text-muted:    #6B7280;
  --color-text-inverted: #F5F5EE;
  --color-accent:        #2D5A4F;
  --color-border:        #C8C9C0;
  --color-border-dark:   #393E28;
  --color-success:       #1A7A5E;
  --color-danger:        #C53030;
  --color-warning:       #B45309;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

html { -webkit-font-smoothing: antialiased; }

body {
  font-family: 'Inter', system-ui, sans-serif;
  background-color: var(--color-bg);
  color: var(--color-text-body);
  font-size: 16px;
  line-height: 1.6;
}

:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--color-border); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--color-text-muted); }
```

- [ ] **Step 7.2: Merge Coachly tokens into tailwind.config.ts**

> **Do NOT replace the entire file.** `shadcn init` generates a config with CSS variable color mappings (`bg-background`, `text-foreground`, `bg-primary`, etc.) that shadcn components depend on. We merge Coachly tokens into the existing `extend.colors` block alongside the shadcn tokens.
>
> Note: `accent` and `border` exist in both shadcn and Coachly. The Coachly values below will override the shadcn CSS variable mappings for those two keys — this is intentional for M01. If shadcn component styling breaks in later modules, restore `border` and `accent` to their shadcn CSS var values and rename the Coachly tokens.

Open `tailwind.config.ts` and **add** these entries inside the existing `theme.extend.colors` object (alongside the shadcn color entries that are already there):

```typescript
// Add inside theme.extend.colors — alongside existing shadcn entries
bg:              '#E8E9E0',
surface:         '#F5F5EE',
'surface-muted': '#D5D5C8',
dark:            '#192830',
// Overrides shadcn's CSS-var-based accent and border:
accent:          '#2D5A4F',
border:          '#C8C9C0',
'text-primary':  '#192830',
'text-body':     '#2F3136',
'text-muted':    '#6B7280',
'border-dark':   '#393E28',
success:         '#1A7A5E',
danger:          '#C53030',
warning:         '#B45309',
```

Also add/replace inside `theme.extend`:

```typescript
fontFamily: {
  sans: ['Inter', 'system-ui', 'sans-serif'],
},
// These override shadcn's borderRadius values — acceptable for Coachly:
borderRadius: {
  sm:   '4px',
  md:   '8px',
  lg:   '12px',
  xl:   '16px',
  pill: '9999px',
},
```

---

## Task 8: Root layout and page files

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`
- Create: `src/app/(auth)/layout.tsx`
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/app/(dashboard)/layout.tsx`
- Create: `src/app/(dashboard)/dashboard/page.tsx`

- [ ] **Step 8.1: Replace layout.tsx**

Replace `src/app/layout.tsx`:

```typescript
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Coachly — Personal Trainer SaaS',
  description: 'A plataforma profissional para personal trainers acompanharem a evolução dos seus alunos.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="bg-bg text-text-body antialiased">
        {children}
      </body>
    </html>
  )
}
```

- [ ] **Step 8.2: Replace page.tsx (root)**

Replace `src/app/page.tsx`:

```typescript
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  } else {
    redirect('/login')
  }
}
```

- [ ] **Step 8.3: Create (auth)/layout.tsx**

Create `src/app/(auth)/layout.tsx`:

```typescript
import type { ReactNode } from 'react'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
```

- [ ] **Step 8.4: Create (auth)/login/page.tsx placeholder**

Create `src/app/(auth)/login/page.tsx`:

```typescript
export default function LoginPage() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="bg-white rounded-lg p-8 border border-border w-full max-w-sm">
        <h1 className="text-2xl font-bold text-text-primary mb-2">Coachly</h1>
        <p className="text-text-muted mb-6">M01 Setup completo ✓</p>
        <p className="text-sm text-text-muted">Login implementado no M02</p>
      </div>
    </div>
  )
}
```

- [ ] **Step 8.5: Create (dashboard)/layout.tsx**

Create `src/app/(dashboard)/layout.tsx`:

```typescript
import type { ReactNode } from 'react'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
```

- [ ] **Step 8.6: Create (dashboard)/dashboard/page.tsx placeholder**

> This file lives at `src/app/(dashboard)/dashboard/page.tsx` — the route group `(dashboard)` is invisible in the URL, so this maps to `/dashboard`. Without this, the `/dashboard` redirects throughout the app result in a 404.

Create `src/app/(dashboard)/dashboard/page.tsx`:

```typescript
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="min-h-screen bg-bg p-8">
      <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
      <p className="text-text-muted mt-2">Implementado no M02</p>
    </div>
  )
}
```

---

## Task 9: Save SQL schema as reference file

**Files:**
- Create: `docs/sql/m01-schema.sql`

> This SQL must be run **manually** in the Supabase SQL Editor at https://kkrntmuehwrlkmdjuhet.supabase.co. It cannot be run from code in M01.

- [ ] **Step 9.1: Create docs/sql/m01-schema.sql**

Create `docs/sql/m01-schema.sql`:

```sql
-- ============================================================
-- COACHLY — Schema Inicial (M01)
-- Executar no Supabase SQL Editor:
-- https://kkrntmuehwrlkmdjuhet.supabase.co
-- ============================================================

-- Tabela de trainers (complementa auth.users)
CREATE TABLE IF NOT EXISTS public.trainers (
  id                  UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name           TEXT NOT NULL,
  bio                 TEXT,
  avatar_url          TEXT,
  specialty           TEXT,
  whatsapp            TEXT,
  plan                TEXT NOT NULL DEFAULT 'free',
  onboarding_complete BOOLEAN NOT NULL DEFAULT false,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabela de alunos
CREATE TABLE IF NOT EXISTS public.students (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trainer_id   UUID NOT NULL REFERENCES public.trainers(id) ON DELETE CASCADE,
  full_name    TEXT NOT NULL,
  email        TEXT,
  phone        TEXT,
  avatar_url   TEXT,
  goal         TEXT,
  access_token UUID NOT NULL DEFAULT gen_random_uuid(),
  status       TEXT NOT NULL DEFAULT 'active',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índices
CREATE INDEX IF NOT EXISTS students_trainer_id_idx ON public.students(trainer_id);
CREATE INDEX IF NOT EXISTS students_access_token_idx ON public.students(access_token);
CREATE UNIQUE INDEX IF NOT EXISTS students_access_token_unique ON public.students(access_token);

-- ============================================================
-- RLS
-- ============================================================

ALTER TABLE public.trainers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- Função helper
CREATE OR REPLACE FUNCTION public.get_trainer_id()
RETURNS UUID AS $$
  SELECT id FROM public.trainers WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Políticas: trainers
CREATE POLICY "trainer_select_own"
  ON public.trainers FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "trainer_insert_own"
  ON public.trainers FOR INSERT
  WITH CHECK (id = auth.uid());

CREATE POLICY "trainer_update_own"
  ON public.trainers FOR UPDATE
  USING (id = auth.uid());

-- Políticas: students
CREATE POLICY "trainer_all_own_students"
  ON public.students FOR ALL
  USING (trainer_id = public.get_trainer_id());

-- ============================================================
-- Storage: avatars
-- ============================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "avatars_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND auth.uid() IS NOT NULL);

CREATE POLICY "avatars_select"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "avatars_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
```

- [ ] **Step 9.2: Note for human — run SQL manually**

After creating the file, the human must:
1. Open https://kkrntmuehwrlkmdjuhet.supabase.co
2. Go to SQL Editor
3. Paste and run the contents of `docs/sql/m01-schema.sql`
4. Verify: Table Editor shows `trainers` and `students` with lock icons (RLS enabled)
5. Verify: Storage shows `avatars` bucket

---

## Task 10: Verification

- [ ] **Step 10.1: TypeScript check**

```bash
npx tsc --noEmit
```

Expected: no errors. If there are errors, fix them before proceeding.

- [ ] **Step 10.2: ESLint check**

```bash
npm run lint
```

Expected: no errors (warnings are acceptable).

- [ ] **Step 10.3: Start dev server**

```bash
npm run dev
```

Expected: server starts at localhost:3000 with no errors in terminal.

- [ ] **Step 10.4: Manual browser check**

Open http://localhost:3000/login — verify placeholder page shows "M01 Setup completo ✓".

---

## Task 11: Commit

- [ ] **Step 11.1: Stage and commit**

```bash
git add \
  src/ \
  middleware.ts \
  tailwind.config.ts \
  docs/ \
  package.json \
  package-lock.json \
  tsconfig.json \
  next.config.ts \
  components.json \
  .gitignore
git commit -m "feat(setup): next15 app router, supabase conectado, tema coachly, schema sql, rls"
```

- [ ] **Step 11.2: Push**

```bash
git push -u origin main
```

---

## Known Typos Fixed from Spec

The original M01 document contained several typos. These are corrected in this plan:

| Original | Fixed |
|----------|-------|
| `pross.env.NEXT_PUBLIC_SUPABASE_URL` | `process.env.NEXT_PUBLIC_SUPABASE_URL` |
| `ct url = request.nextUrl.clone()` | `const url = request.nextUrl.clone()` |
| `@supabase/supabase-js` not listed in install | Added to Task 2 install |
| `typescriport type Json` | `export type Json` |
| `srpage.tsx` | `src/app/page.tsx` |
| `@/lib/supabasserver` | `@/lib/supabase/server` |
| `pc.get_trainer_id()` in SQL policy | `public.get_trainer_id()` |
| `tudents_access_token_idx` index name | `students_access_token_idx` |
| `fonts.googleap.com` | `fonts.googleapis.com` |
| `text-h1`, `text-body-sm` (non-existent Tailwind classes) | `text-2xl`, `text-sm` |

---

## Post-M01 Checklist (Human Actions Required)

- [ ] Fill in real keys in `.env.local` (ANON_KEY, SERVICE_ROLE_KEY)
- [ ] Run SQL from `docs/sql/m01-schema.sql` in Supabase SQL Editor
- [ ] Verify tables `trainers`, `students` appear in Table Editor with RLS lock icons
- [ ] Verify `avatars` bucket appears in Storage
- [ ] Deploy to Vercel: import repo, add env vars, deploy
- [ ] Verify Vercel preview URL opens `/login` placeholder
