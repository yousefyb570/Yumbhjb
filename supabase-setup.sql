-- Run this script in Supabase SQL Editor.
-- It creates student enrollment and lesson progress tables with row-level security.
create table if not exists public.enrollments (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','active','revoked')),
  created_at timestamptz not null default now()
);
create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_number int not null check (lesson_number between 1 and 26),
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_number)
);
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
-- Students can read only their own enrollment. Enrollment activation is done in Supabase dashboard by the owner.
create policy "student reads own enrollment" on public.enrollments
for select to authenticated using (auth.uid() = user_id);
create policy "student reads own progress" on public.lesson_progress
for select to authenticated using (auth.uid() = user_id);
create policy "student inserts own progress" on public.lesson_progress
for insert to authenticated with check (auth.uid() = user_id);
create policy "student updates own progress" on public.lesson_progress
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- To activate a student after creating their account:
-- insert into public.enrollments(user_id,status)
-- values ('AUTH_USER_UUID_HERE','active')
-- on conflict (user_id) do update set status='active';
