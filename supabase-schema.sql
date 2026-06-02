-- Run this in the Supabase SQL editor.

create extension if not exists "pgcrypto";

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  title text not null,
  author text not null,
  created_at timestamptz not null default now()
);

create table if not exists chapters (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  chapter_number int not null,
  title text not null
);

create table if not exists session_members (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  user_id uuid not null,
  joined_at timestamptz not null default now(),
  unique(session_id, user_id)
);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  user_id uuid not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists reactions (
  id uuid primary key default gen_random_uuid(),
  comment_id uuid not null references comments(id) on delete cascade,
  user_id uuid not null,
  type text not null default 'like',
  created_at timestamptz not null default now(),
  unique(comment_id, user_id)
);

alter table sessions enable row level security;
create policy "Allow authenticated users to select sessions" on sessions
  for select using (auth.role() = 'authenticated');
create policy "Allow authenticated users to insert sessions" on sessions
  for insert with check (auth.role() = 'authenticated');
create policy "Allow session owners to manage their sessions" on sessions
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

alter table chapters enable row level security;
create policy "Allow authenticated users to select chapters" on chapters
  for select using (auth.role() = 'authenticated');
create policy "Allow authenticated users to insert chapters" on chapters
  for insert with check (auth.role() = 'authenticated');

alter table session_members enable row level security;
create policy "Allow authenticated users to select session members" on session_members
  for select using (auth.role() = 'authenticated');
create policy "Allow authenticated users to insert session members" on session_members
  for insert with check (auth.role() = 'authenticated');

alter table comments enable row level security;
create policy "Allow authenticated users to select comments" on comments
  for select using (auth.role() = 'authenticated');
create policy "Allow authenticated users to insert comments" on comments
  for insert with check (auth.uid() = user_id);
create policy "Allow comment owners to update or delete their comments" on comments
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Allow comment owners to delete their comments" on comments
  for delete using (auth.uid() = user_id);

alter table reactions enable row level security;
create policy "Allow authenticated users to select reactions" on reactions
  for select using (auth.role() = 'authenticated');
create policy "Allow authenticated users to insert reactions" on reactions
  for insert with check (auth.uid() = user_id);
create policy "Allow reaction owners to delete their reactions" on reactions
  for delete using (auth.uid() = user_id);
