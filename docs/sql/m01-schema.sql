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
