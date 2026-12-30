-- Make future submissions immediately visible; leave existing rows unchanged.
begin;
alter table public.tributes alter column approved set default true;
drop policy if exists "Anyone can submit a tribute" on public.tributes;
create policy "Anyone can submit a tribute" on public.tributes
  for insert with check (approved = true);
commit;
