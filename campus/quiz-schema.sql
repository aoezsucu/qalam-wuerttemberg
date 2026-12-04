begin;
create table public.campus_quiz_questions (
 id uuid primary key default gen_random_uuid(),
 lesson_id uuid not null references public.campus_lessons(id) on delete cascade,
 question text not null check(length(btrim(question)) between 1 and 500),
 options text[] not null check(cardinality(options)=4 and array_ndims(options)=1 and array_lower(options,1)=1 and array_position(options,null) is null and length(btrim(options[1])) between 1 and 300 and length(btrim(options[2])) between 1 and 300 and length(btrim(options[3])) between 1 and 300 and length(btrim(options[4])) between 1 and 300),
 correct_index smallint not null check(correct_index between 0 and 3),
 published boolean not null default false
);
alter table public.campus_quiz_questions enable row level security;
revoke all on public.campus_quiz_questions from public,anon,authenticated;
grant select,insert,update,delete on public.campus_quiz_questions to authenticated;
create policy quiz_read on public.campus_quiz_questions for select to authenticated using(
 campus_private.campus_role()='admin' or
 (campus_private.campus_role()='teacher' and campus_private.campus_assigned(lesson_id)) or
 (campus_private.campus_role()='student' and published and exists(select 1 from public.campus_lessons l where l.id=lesson_id and l.published))
);
create policy quiz_write on public.campus_quiz_questions for all to authenticated
 using(campus_private.campus_role()='admin' or (campus_private.campus_role()='teacher' and campus_private.campus_assigned(lesson_id)))
 with check(campus_private.campus_role()='admin' or (campus_private.campus_role()='teacher' and campus_private.campus_assigned(lesson_id)));
commit;
