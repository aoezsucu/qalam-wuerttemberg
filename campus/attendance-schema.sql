begin;
create table public.campus_attendance (
 lesson_id uuid not null references public.campus_lessons(id) on delete cascade,
 student_id uuid not null references public.campus_profiles(id) on delete cascade,
 attended boolean not null,
 primary key(lesson_id,student_id)
);
alter table public.campus_attendance enable row level security;
revoke all on public.campus_attendance from public,anon,authenticated;
grant select,insert,update(attended) on public.campus_attendance to authenticated;
create index campus_attendance_student_idx on public.campus_attendance(student_id);
-- Private helper exposes only a boolean; teacher roster is limited to assigned modules.
create function campus_private.attendance_can_write(lid uuid,sid uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists (
 select 1 from public.campus_lessons l
 join public.campus_enrollments e on e.module=l.module and e.user_id=sid
 join public.campus_profiles p on p.id=sid and p.role='student' and p.status='approved'
 where l.id=lid and l.status='Bestätigt' and l.published
 and l.lesson_date <= (now() at time zone 'Europe/Berlin')::date
 and (campus_private.campus_role()='admin' or
 (campus_private.campus_role()='teacher' and l.teacher_id=auth.uid())));
$$;
revoke all on function campus_private.attendance_can_write(uuid,uuid) from public,anon,authenticated;
grant execute on function campus_private.attendance_can_write(uuid,uuid) to authenticated;
create policy attendance_read on public.campus_attendance for select to authenticated using (
 campus_private.campus_role()='admin' or
 (campus_private.campus_role()='teacher' and campus_private.campus_assigned(lesson_id)) or
 (campus_private.campus_role()='student' and student_id=auth.uid()
 and exists(select 1 from public.campus_lessons l where l.id=lesson_id and l.published and l.status='Bestätigt'))
);
create policy attendance_insert on public.campus_attendance for insert to authenticated
 with check(campus_private.attendance_can_write(lesson_id,student_id));
create policy attendance_update on public.campus_attendance for update to authenticated
 using(campus_private.attendance_can_write(lesson_id,student_id))
 with check(campus_private.attendance_can_write(lesson_id,student_id));
-- A narrow security-definer roster in private schema, reached by an invoker wrapper.
create function campus_private.attendance_roster(lid uuid)
returns table(student_id uuid,display_name text,attended boolean)
language sql stable security definer set search_path='' as $$
 select p.id,coalesce(nullif(p.full_name,''),'Teilnehmer '||left(p.id::text,8)),a.attended
 from public.campus_lessons l join public.campus_enrollments e on e.module=l.module
 join public.campus_profiles p on p.id=e.user_id
 left join public.campus_attendance a on a.lesson_id=l.id and a.student_id=p.id
 where l.id=lid and campus_private.attendance_can_write(l.id,p.id)
 order by p.full_name,p.id;
$$;
revoke all on function campus_private.attendance_roster(uuid) from public,anon,authenticated;
grant execute on function campus_private.attendance_roster(uuid) to authenticated;
create function public.campus_attendance_roster(lid uuid)
returns table(student_id uuid,display_name text,attended boolean)
language sql stable security invoker set search_path='' as $$
 select * from campus_private.attendance_roster(lid);
$$;
revoke all on function public.campus_attendance_roster(uuid) from public,anon,authenticated;
grant execute on function public.campus_attendance_roster(uuid) to authenticated;
commit;
