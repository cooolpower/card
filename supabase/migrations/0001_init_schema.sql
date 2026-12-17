-- CardPick SaaS 초기 데이터베이스 스키마 (Supabase PostgreSQL + RLS)
-- Supabase SQL Editor 또는 CLI(supabase db push)로 실행하세요.

create extension if not exists "pgcrypto";

-- 1. 사용자 프로필 (SaaS 플랜 관리용)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "사용자는 본인 프로필만 조회 가능"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "사용자는 본인 프로필만 수정 가능"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 2. 공용 인기 카드 카탈로그 (서비스 운영자가 관리)
create table if not exists public.card_catalog (
  id text primary key,
  name text not null,
  issuer text not null,
  annual_fee integer not null default 0,
  min_monthly_spend integer not null default 0,
  total_monthly_benefit_limit integer,
  accent_theme text not null default 'navy',
  rules jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.card_catalog enable row level security;

create policy "카드 카탈로그는 누구나 조회 가능"
  on public.card_catalog for select
  to anon, authenticated
  using (true);

-- 3. 사용자 보유 카드 지갑
create table if not exists public.user_cards (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  template_id text references public.card_catalog (id) on delete set null,
  name text not null,
  issuer text not null,
  annual_fee integer not null default 0,
  min_monthly_spend integer not null default 0,
  base_monthly_spend integer not null default 0,
  total_monthly_benefit_limit integer,
  accent_theme text not null default 'navy',
  rules jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_cards_user_id on public.user_cards (user_id);
create index if not exists idx_user_cards_template_id on public.user_cards (template_id);

alter table public.user_cards enable row level security;

create policy "사용자는 본인 카드만 조회 가능"
  on public.user_cards for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "사용자는 본인 카드만 추가 가능"
  on public.user_cards for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "사용자는 본인 카드만 수정 가능"
  on public.user_cards for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "사용자는 본인 카드만 삭제 가능"
  on public.user_cards for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 4. 사용자 소비 및 적용 혜택 로그
create table if not exists public.spending_logs (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  card_id text not null,
  card_name text not null,
  category text not null,
  merchant text not null,
  amount integer not null check (amount > 0),
  applied_benefit integer not null default 0 check (applied_benefit >= 0),
  matched_rule_title text not null,
  spent_at timestamptz not null default now()
);

create index if not exists idx_spending_logs_user_spent_at
  on public.spending_logs (user_id, spent_at desc);

alter table public.spending_logs enable row level security;

create policy "사용자는 본인 소비 내역만 조회 가능"
  on public.spending_logs for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "사용자는 본인 소비 내역만 추가 가능"
  on public.spending_logs for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "사용자는 본인 소비 내역만 삭제 가능"
  on public.spending_logs for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 신규 회원가입 시 profiles 행 자동 생성 트리거
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

revoke execute on function public.handle_new_user() from public, anon, authenticated;
