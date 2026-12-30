-- Record the hardening migration already applied to the BOKAMOSO Supabase project.
-- The scalar JWT lookup avoids repeated auth.jwt() evaluation per row.
-- The fixed search_path prevents the trigger function resolving objects from
-- an untrusted schema. Clerk must be configured as Supabase Third-Party Auth.

alter function public.set_updated_at() set search_path = '';

drop policy if exists "Students can read their own profile" on public.student_profiles;
create policy "Students can read their own profile"
on public.student_profiles for select to authenticated
using (clerk_user_id = ((select auth.jwt()) ->> 'sub'));

drop policy if exists "Students can insert their own profile" on public.student_profiles;
create policy "Students can insert their own profile"
on public.student_profiles for insert to authenticated
with check (clerk_user_id = ((select auth.jwt()) ->> 'sub'));

drop policy if exists "Students can update their own profile" on public.student_profiles;
create policy "Students can update their own profile"
on public.student_profiles for update to authenticated
using (clerk_user_id = ((select auth.jwt()) ->> 'sub'))
with check (clerk_user_id = ((select auth.jwt()) ->> 'sub'));

drop policy if exists "Students can delete their own profile" on public.student_profiles;
create policy "Students can delete their own profile"
on public.student_profiles for delete to authenticated
using (clerk_user_id = ((select auth.jwt()) ->> 'sub'));

drop policy if exists "Students can read their own plan" on public.student_plans;
create policy "Students can read their own plan"
on public.student_plans for select to authenticated
using (clerk_user_id = ((select auth.jwt()) ->> 'sub'));

drop policy if exists "Students can insert their own plan" on public.student_plans;
create policy "Students can insert their own plan"
on public.student_plans for insert to authenticated
with check (clerk_user_id = ((select auth.jwt()) ->> 'sub'));

drop policy if exists "Students can update their own plan" on public.student_plans;
create policy "Students can update their own plan"
on public.student_plans for update to authenticated
using (clerk_user_id = ((select auth.jwt()) ->> 'sub'))
with check (clerk_user_id = ((select auth.jwt()) ->> 'sub'));

drop policy if exists "Students can delete their own plan" on public.student_plans;
create policy "Students can delete their own plan"
on public.student_plans for delete to authenticated
using (clerk_user_id = ((select auth.jwt()) ->> 'sub'));
