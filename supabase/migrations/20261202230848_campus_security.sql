-- Qalam Campus: apply only to a dedicated test Supabase project.
begin;
create table public.campus_profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 email text not null,
 full_name text not null default '',
 role text not null default 'student' check (role in ('student','teacher','admin')),
 status text not null default 'pending' check (status in ('pending','approved','blocked'))
);
create function public.campus_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
 insert into public.campus_profiles(id,email,full_name) values(new.id,coalesce(new.email,''),left(coalesce(new.raw_user_meta_data->>'full_name',''),200));
 return new;
end $$;
create trigger campus_new_user after insert on auth.users for each row execute function public.campus_new_user();
insert into public.campus_profiles(id,email) select id,coalesce(email,'') from auth.users on conflict do nothing;
create function public.campus_role() returns text language sql stable security definer set search_path = '' as $$
 select role from public.campus_profiles where id=(select auth.uid()) and status='approved' and exists(select 1 from auth.users u where u.id=(select auth.uid()) and u.email_confirmed_at is not null);
$$;
revoke all on function public.campus_role() from public;
grant execute on function public.campus_role() to authenticated;
create table public.campus_lessons (
 id uuid primary key default gen_random_uuid(),
 module int not null check(module between 0 and 5),
 title text not null, lesson_date date not null, lesson_time time, teacher_id uuid references public.campus_profiles(id) on delete set null,
 teacher_name text not null default '', status text not null default 'Unbestätigt' check(status in ('Unbestätigt','Bestätigt','Verschoben','Entfallen')),
 recording_url text, recording_password text, live_url text, published boolean not null default false
);
create table public.campus_enrollments (
 user_id uuid references public.campus_profiles(id) on delete cascade,
 module int check(module between 0 and 5),
 primary key(user_id,module)
);
create table public.campus_reports (
 lesson_id uuid references public.campus_lessons(id) on delete cascade,
 teacher_id uuid references public.campus_profiles(id) on delete cascade,
 report_date date not null, topic text not null, attendance int not null check(attendance between 0 and 10000),
 notes text not null default '', updated_at timestamptz not null default now(), primary key(lesson_id,teacher_id)
);
create table public.campus_materials (
 id uuid primary key default gen_random_uuid(), lesson_id uuid not null references public.campus_lessons(id) on delete cascade,
 title text not null, object_path text not null unique, filename text not null
);
alter table public.campus_profiles enable row level security;
alter table public.campus_lessons enable row level security;
alter table public.campus_enrollments enable row level security;
alter table public.campus_reports enable row level security;
alter table public.campus_materials enable row level security;
revoke all on public.campus_profiles,public.campus_lessons,public.campus_enrollments,public.campus_reports,public.campus_materials from anon,authenticated;
grant select on public.campus_profiles to authenticated;
grant update(role,status) on public.campus_profiles to authenticated;
grant select,insert,update,delete on public.campus_lessons,public.campus_enrollments,public.campus_reports,public.campus_materials to authenticated;
create policy profile_read on public.campus_profiles for select to authenticated using(id=(select auth.uid()) or (select public.campus_role())='admin');
create policy profile_admin_update on public.campus_profiles for update to authenticated using((select public.campus_role())='admin' and id<>(select auth.uid())) with check((select public.campus_role())='admin' and id<>(select auth.uid()));
create policy enrollment_read on public.campus_enrollments for select to authenticated using(user_id=(select auth.uid()) or (select public.campus_role())='admin');
create policy enrollment_admin on public.campus_enrollments for all to authenticated using((select public.campus_role())='admin') with check((select public.campus_role())='admin');
create policy lesson_read on public.campus_lessons for select to authenticated using(
 (select public.campus_role())='admin' or
 ((select public.campus_role())='teacher' and teacher_id=(select auth.uid())) or
 ((select public.campus_role())='student' and published and exists(select 1 from public.campus_enrollments e where e.user_id=(select auth.uid()) and e.module=campus_lessons.module))
);
create policy lesson_admin on public.campus_lessons for all to authenticated using((select public.campus_role())='admin') with check((select public.campus_role())='admin');
create function public.campus_assigned(p_lesson uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.campus_lessons where id=p_lesson and teacher_id=(select auth.uid()));
$$;
revoke all on function public.campus_assigned(uuid) from public;
grant execute on function public.campus_assigned(uuid) to authenticated;
create policy report_read on public.campus_reports for select to authenticated using((select public.campus_role())='admin' or ((select public.campus_role())='teacher' and teacher_id=(select auth.uid()) and public.campus_assigned(lesson_id)));
create policy report_insert on public.campus_reports for insert to authenticated with check((select public.campus_role())='teacher' and teacher_id=(select auth.uid()) and public.campus_assigned(lesson_id));
create policy report_update on public.campus_reports for update to authenticated using((select public.campus_role())='teacher' and teacher_id=(select auth.uid()) and public.campus_assigned(lesson_id)) with check((select public.campus_role())='teacher' and teacher_id=(select auth.uid()) and public.campus_assigned(lesson_id));
create policy material_read on public.campus_materials for select to authenticated using((select public.campus_role())='admin' or ((select public.campus_role())='teacher' and public.campus_assigned(lesson_id)));
create policy material_admin on public.campus_materials for all to authenticated using((select public.campus_role())='admin') with check((select public.campus_role())='admin');
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('qalam-teaching','qalam-teaching',false,52428800,array['application/pdf','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']);
create policy campus_storage_read on storage.objects for select to authenticated using(bucket_id='qalam-teaching' and ((select public.campus_role())='admin' or ((select public.campus_role())='teacher' and exists(select 1 from public.campus_materials m where m.object_path=storage.objects.name and public.campus_assigned(m.lesson_id)))));
create policy campus_storage_insert on storage.objects for insert to authenticated with check(bucket_id='qalam-teaching' and (select public.campus_role())='admin');
create policy campus_storage_delete on storage.objects for delete to authenticated using(bucket_id='qalam-teaching' and (select public.campus_role())='admin');
commit;
