-- Run once in the Supabase SQL editor. No changes to videos or faculties.
begin;
create table public.ica_lectures (
 channel text not null, id text not null check (id ~ '^[A-Za-z0-9_-]{11}$'),
 title text not null, published_at timestamptz not null,
 checked_at timestamptz not null default now(), primary key(channel,id)
);
create index ica_feed on public.ica_lectures(published_at desc,id);
create index ica_channel_feed on public.ica_lectures(channel,published_at desc,id);
create table public.ica_progress (
 channel text primary key, playlist text not null, cursor_token text,
 started timestamptz not null, finished timestamptz
);
alter table public.ica_lectures enable row level security;
alter table public.ica_progress enable row level security;
revoke all on public.ica_lectures, public.ica_progress from public,anon,authenticated;
grant select on public.ica_lectures to anon, authenticated;
create policy read_recent on public.ica_lectures for select to anon,authenticated using(checked_at > now()-interval '29 days');
grant select,insert,update,delete on public.ica_lectures,public.ica_progress to service_role;
commit;
