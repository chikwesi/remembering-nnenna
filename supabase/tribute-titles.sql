-- Preserve complete programme tributes and support optional titles.
alter table public.tributes add column if not exists title text;
alter table public.tributes drop constraint if exists tributes_message_check;
alter table public.tributes add constraint tributes_message_check
  check (char_length(message) between 2 and 5000);
alter table public.tributes add constraint tributes_title_length_check
  check (title is null or char_length(title) <= 160);
