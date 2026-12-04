-- Run in Supabase SQL Editor.
create table if not exists public.enrollments (
 user_id uuid primary key references auth.users(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','active','revoked')),
 created_at timestamptz not null default now()
);
create table if not exists public.lesson_progress (
 user_id uuid not null references auth.users(id) on delete cascade,
 lesson_number int not null check(lesson_number between 1 and 26),
 completed boolean not null default false,
 updated_at timestamptz not null default now(),
 primary key(user_id,lesson_number)
);
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
drop policy if exists "student reads own enrollment" on public.enrollments;
create policy "student reads own enrollment" on public.enrollments for select to authenticated using(auth.uid()=user_id);
drop policy if exists "student reads own progress" on public.lesson_progress;
create policy "student reads own progress" on public.lesson_progress for select to authenticated using(auth.uid()=user_id);
drop policy if exists "student inserts own progress" on public.lesson_progress;
create policy "student inserts own progress" on public.lesson_progress for insert to authenticated with check(auth.uid()=user_id);
drop policy if exists "student updates own progress" on public.lesson_progress;
create policy "student updates own progress" on public.lesson_progress for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);

-- Automatically activate only the specified learner email.
create or replace function public.handle_new_course_user()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
 insert into public.enrollments(user_id,status)
 values(new.id,case when lower(coalesce(new.email,''))='yousefqyb@gmail.com' then 'active' else 'pending' end)
 on conflict(user_id) do update set status=excluded.status;
 return new;
end;
$$;
drop trigger if exists on_auth_user_created_course on auth.users;
create trigger on_auth_user_created_course after insert on auth.users
for each row execute procedure public.handle_new_course_user();

-- Activate this email if its Auth account already exists.
insert into public.enrollments(user_id,status)
select id,'active' from auth.users where lower(email)='yousefqyb@gmail.com'
on conflict(user_id) do update set status='active';
