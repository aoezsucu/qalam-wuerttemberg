begin;
create table public.campus_messages (
 id uuid primary key default gen_random_uuid(),
 title text not null check(length(btrim(title)) between 1 and 160),
 body text not null check(length(btrim(body)) between 1 and 5000),
 audience text not null check(audience in ('all','student','teacher','module')),
 module int check(module between 0 and 5),
 published boolean not null default false,
 created_at timestamptz not null default now(),
 check((audience='module' and module is not null) or (audience<>'module' and module is null))
);
create table public.campus_message_reads (
 message_id uuid references public.campus_messages(id) on delete cascade,
 user_id uuid references public.campus_profiles(id) on delete cascade,
 primary key(message_id,user_id)
);
alter table public.campus_messages enable row level security;
alter table public.campus_message_reads enable row level security;
revoke all on public.campus_messages,public.campus_message_reads from public,anon,authenticated;
grant select,insert,update,delete on public.campus_messages to authenticated;
grant select,insert on public.campus_message_reads to authenticated;
create policy message_read on public.campus_messages for select to authenticated using(
 campus_private.campus_role()='admin' or
 (published and campus_private.campus_role() in ('student','teacher') and (
 audience='all' or audience=campus_private.campus_role() or
 (audience='module' and (
 (campus_private.campus_role()='student' and exists(select 1 from public.campus_enrollments e where e.user_id=auth.uid() and e.module=campus_messages.module))
 or (campus_private.campus_role()='teacher' and exists(select 1 from public.campus_lessons l where l.teacher_id=auth.uid() and l.module=campus_messages.module))
 ))))
);
create policy message_admin on public.campus_messages for all to authenticated
 using(campus_private.campus_role()='admin') with check(campus_private.campus_role()='admin');
create policy own_message_reads on public.campus_message_reads for select to authenticated
 using(user_id=auth.uid() and campus_private.campus_role() in ('student','teacher') and exists(select 1 from public.campus_messages m where m.id=message_id and m.published));
create policy own_message_read_insert on public.campus_message_reads for insert to authenticated
 with check(user_id=auth.uid() and campus_private.campus_role() in ('student','teacher') and exists(select 1 from public.campus_messages m where m.id=message_id and m.published));
-- Profile name changes via narrowly scoped private helper. Do not grant direct full_name update:
-- existing admin update policy would otherwise combine permissively with a self-update policy.
create function campus_private.change_own_name(new_name text) returns void
 language plpgsql security definer set search_path='' as $$
 begin
 if auth.uid() is null or campus_private.campus_role() is null then raise exception 'not authorized'; end if;
 if new_name is null or length(btrim(new_name)) not between 1 and 200 then raise exception 'invalid name'; end if;
 update public.campus_profiles set full_name=btrim(new_name) where id=auth.uid();
 end $$;
revoke all on function campus_private.change_own_name(text) from public,anon,authenticated;
grant execute on function campus_private.change_own_name(text) to authenticated;
create function public.campus_change_own_name(new_name text) returns void
 language sql security invoker set search_path='' as $$ select campus_private.change_own_name(new_name); $$;
revoke all on function public.campus_change_own_name(text) from public,anon,authenticated;
grant execute on function public.campus_change_own_name(text) to authenticated;
commit;
