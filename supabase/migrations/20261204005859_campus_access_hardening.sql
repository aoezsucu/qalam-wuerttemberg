begin;
-- Keep self profile access for login/approval; module assignments require active role.
alter policy enrollment_read on public.campus_enrollments using (
 (select campus_private.campus_role())='admin'
 or (user_id=(select auth.uid()) and (select campus_private.campus_role()) in ('student','teacher'))
);
-- Atomic administration with the existing RLS policies; no privileged bypass.
create function public.campus_save_user_access(target_user uuid,new_role text,new_status text,new_modules integer[])
returns void language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null or campus_private.campus_role() is distinct from 'admin' or target_user=auth.uid() then raise exception 'not authorized' using errcode='42501'; end if;
 if target_user is null or new_role is null or new_role not in ('student','teacher','admin') or new_status is null or new_status not in ('pending','approved','blocked') or new_modules is null or exists(select 1 from unnest(new_modules) m where m is null or m not between 0 and 5) then raise exception 'invalid access settings' using errcode='22023'; end if;
 update public.campus_profiles set role=new_role,status=new_status where id=target_user;
 if not found then raise exception 'profile not found or inaccessible' using errcode='42501'; end if;
 delete from public.campus_enrollments where user_id=target_user and not(module=any(new_modules));
 insert into public.campus_enrollments(user_id,module) select target_user,m from (select distinct unnest(new_modules) m) x on conflict do nothing;
end;
$$;
revoke all on function public.campus_save_user_access(uuid,text,text,integer[]) from public,anon,authenticated;
grant execute on function public.campus_save_user_access(uuid,text,text,integer[]) to authenticated;
commit;
