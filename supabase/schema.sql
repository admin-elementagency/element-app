-- Beauty Preview MVP — Supabase schema
-- Run with: supabase db push  (or paste into the SQL editor)

create extension if not exists "pgcrypto";

-- ---------- previews ----------
create table if not exists public.previews (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  provider        text not null,                  -- 'replicate' | 'fal' | 'mock'
  treatment_ids   text[] not null,
  intensity       text not null default 'natural',
  prompt          text not null,
  result_url      text not null,
  source_hash     text,                           -- sha256 of source image (optional)
  user_id         uuid                            -- nullable until auth lands
);

create index if not exists previews_created_at_idx on public.previews (created_at desc);

-- ---------- leads ----------
create table if not exists public.leads (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  name            text not null,
  email           text not null,
  phone           text,
  treatment_ids   text[] not null default '{}',
  preview_id      uuid references public.previews(id) on delete set null,
  status          text not null default 'new',     -- new | contacted | booked | lost
  source          text not null default 'web',     -- web | ios | android
  user_agent      text
);

create index if not exists leads_status_idx on public.leads (status);
create unique index if not exists leads_email_unique on public.leads (lower(email));

-- ---------- storage ----------
-- A private bucket for source selfies; never made public.
insert into storage.buckets (id, name, public)
values ('selfies', 'selfies', false)
on conflict (id) do nothing;

-- A public bucket for AI-generated previews (signed URLs preferred, but
-- public is acceptable for the MVP since results don't contain PHI by themselves).
insert into storage.buckets (id, name, public)
values ('previews', 'previews', true)
on conflict (id) do nothing;

-- ---------- RLS ----------
alter table public.previews enable row level security;
alter table public.leads    enable row level security;

-- Service role bypasses RLS, which is what the Next.js API routes use.
-- Anon clients have no direct access — they go through /api/preview/*.
create policy "no anon read previews" on public.previews for select using (false);
create policy "no anon read leads"    on public.leads    for select using (false);
