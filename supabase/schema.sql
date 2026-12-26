-- =============================================================================
-- A NEW YEAR EXPERIENCE 2027 — Supabase / PostgreSQL Migration Schema
-- =============================================================================
-- Includes profiles, greetings, greeting_media, greeting_scenes, greeting_views,
-- strict Row Level Security (RLS), and server-side unlock_at enforcement.

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Greetings (public metadata + protected content columns)
create table if not exists public.greetings (
  id text primary key,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  recipient_name text not null default '',
  sender_name text not null default '',
  subtitle text not null default '',
  template_id text not null default 'apple_liquid_glass'
    check (template_id in (
      'midnight_luxury', 'golden_celebration', 'romantic_night',
      'aurora_dreams', 'minimal_white', 'apple_liquid_glass'
    )),
  status text not null default 'draft'
    check (status in ('draft', 'scheduled', 'published', 'expired')),
  open_mode text not null default 'scheduled'
    check (open_mode in ('immediate', 'scheduled')),
  unlock_at timestamptz not null default '2027-01-01T00:00:00+03:00',
  timezone text not null default 'Asia/Baghdad',
  cover_image_url text default '',
  letter_title text not null default 'رسالة كُتبت لك...',
  letter_body text not null default '',
  letter_font text not null default 'ibm_arabic',
  letter_size text not null default 'normal',
  letter_align text not null default 'right',
  music_title text not null default 'Midnight Reflection',
  music_artist text not null default 'New Year 2027',
  music_url text default '',
  music_cover_url text default '',
  wishes jsonb not null default '[]'::jsonb,
  views_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Greeting Media
create table if not exists public.greeting_media (
  id uuid primary key default gen_random_uuid(),
  greeting_id text not null references public.greetings (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  media_type text not null check (media_type in ('image', 'cover', 'audio')),
  storage_path text not null,
  title text not null default '',
  caption text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Greeting Scenes
create table if not exists public.greeting_scenes (
  id uuid primary key default gen_random_uuid(),
  greeting_id text not null references public.greetings (id) on delete cascade,
  scene_key text not null check (scene_key in ('intro', 'countdown', 'wishes', 'letter', 'memories', 'sky', 'final')),
  is_enabled boolean not null default true,
  sort_order integer not null default 0
);

-- 5. Greeting Views
create table if not exists public.greeting_views (
  id uuid primary key default gen_random_uuid(),
  greeting_id text not null references public.greetings (id) on delete cascade,
  viewed_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.greetings enable row level security;
alter table public.greeting_media enable row level security;
alter table public.greeting_scenes enable row level security;
alter table public.greeting_views enable row level security;

-- Profiles RLS
create policy "Owners read own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Owners update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Greetings RLS (Owner full access; public reads strictly gated by server now() >= unlock_at)
create policy "Owners manage own greetings"
  on public.greetings for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "Public reads unlocked greetings"
  on public.greetings for select
  using (
    status = 'published'
    or (status = 'scheduled' and now() >= unlock_at)
  );

-- Safe RPC for public waiting metadata BEFORE unlock (does NOT return letter_body or private media)
create or replace function public.get_greeting_waiting_meta(p_id text)
returns table (
  id text,
  title text,
  recipient_name text,
  template_id text,
  status text,
  open_mode text,
  unlock_at timestamptz,
  timezone text,
  server_time timestamptz,
  is_unlocked boolean
)
language sql
security definer
set search_path = public
as $$
  select
    g.id,
    g.title,
    g.recipient_name,
    g.template_id,
    g.status,
    g.open_mode,
    g.unlock_at,
    g.timezone,
    now() as server_time,
    (g.status = 'published' or (g.status = 'scheduled' and now() >= g.unlock_at)) as is_unlocked
  from public.greetings g
  where g.id = p_id
    and g.status in ('scheduled', 'published', 'expired');
$$;

-- Media RLS (strictly gated until server now() >= unlock_at)
create policy "Owners manage greeting media"
  on public.greeting_media for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "Public reads unlocked media"
  on public.greeting_media for select
  using (
    exists (
      select 1 from public.greetings g
      where g.id = greeting_id
        and (g.status = 'published' or (g.status = 'scheduled' and now() >= g.unlock_at))
    )
  );

-- Scenes RLS
create policy "Owners manage greeting scenes"
  on public.greeting_scenes for all
  using (exists (select 1 from public.greetings g where g.id = greeting_id and g.owner_id = auth.uid()));

create policy "Public reads unlocked scenes"
  on public.greeting_scenes for select
  using (
    exists (
      select 1 from public.greetings g
      where g.id = greeting_id
        and (g.status = 'published' or (g.status = 'scheduled' and now() >= g.unlock_at))
    )
  );

-- Views RLS
create policy "Public records view on unlocked greeting"
  on public.greeting_views for insert
  with check (
    exists (
      select 1 from public.greetings g
      where g.id = greeting_id
        and (g.status = 'published' or (g.status = 'scheduled' and now() >= g.unlock_at))
    )
  );

create policy "Owners read own greeting views"
  on public.greeting_views for select
  using (exists (select 1 from public.greetings g where g.id = greeting_id and g.owner_id = auth.uid()));
