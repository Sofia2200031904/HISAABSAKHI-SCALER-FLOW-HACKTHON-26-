-- Run once in your project's Supabase SQL Editor.
create table if not exists public.activity_log (
  id uuid primary key,
  owner_id uuid not null references auth.users(id),
  server_received_at timestamptz not null default now(),
  payload jsonb not null
);
alter table public.activity_log enable row level security;
revoke all on public.activity_log from anon, authenticated;
grant select, insert on public.activity_log to authenticated;
create policy "Read own activity" on public.activity_log for select to authenticated using (auth.uid() = owner_id);
create policy "Append own activity" on public.activity_log for insert to authenticated with check (auth.uid() = owner_id);

create or replace function public.block_activity_mutation() returns trigger
language plpgsql as $$
begin
  raise exception 'Activity records are append-only; updates and deletions are prohibited';
end;
$$;
create trigger activity_log_append_only before update or delete on public.activity_log
for each row execute function public.block_activity_mutation();

insert into storage.buckets (id, name, public) values ('diary-recordings', 'diary-recordings', false)
on conflict (id) do nothing;
create policy "Read own recordings" on storage.objects for select to authenticated
using (bucket_id = 'diary-recordings' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Append own recordings" on storage.objects for insert to authenticated
with check (bucket_id = 'diary-recordings' and (storage.foldername(name))[1] = auth.uid()::text);
-- Deliberately no UPDATE or DELETE policies for client accounts.
