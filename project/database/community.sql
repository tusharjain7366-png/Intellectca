-- IntellectCA adult pilot. Run once in Supabase SQL Editor as project owner.
begin;
create schema if not exists ica_club;
revoke all on schema ica_club from public,anon,authenticated;
create table if not exists ica_club.members(
 id uuid primary key default gen_random_uuid(), account uuid unique not null references auth.users(id) on delete cascade,
 banned boolean not null default false, joined timestamptz default now(),
 paper text, skill text, goal text, slot text, updated timestamptz);
create table if not exists ica_club.posts(
 id uuid primary key default gen_random_uuid(), author uuid references ica_club.members on delete cascade,
 room text not null, body text not null, sent timestamptz default now(), hidden boolean default false);
create index if not exists club_room on ica_club.posts(room,sent desc);
create index if not exists club_author on ica_club.posts(author,sent desc);
create table if not exists ica_club.links(
 sender uuid references ica_club.members on delete cascade, recipient uuid references ica_club.members on delete cascade,
 kind text, sent timestamptz default now(), primary key(sender,recipient,kind));
create table if not exists ica_club.reports(
 reporter uuid references ica_club.members on delete cascade,target uuid references ica_club.members on delete cascade,
 post uuid references ica_club.posts on delete set null,reason text,created timestamptz default now(),resolved boolean default false,
 primary key(reporter,target));
revoke all on all tables in schema ica_club from public,anon,authenticated;
create or replace function public.ica_social(op text, args jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog,ica_club,pg_temp as $$
declare me members%rowtype; peer uuid:=(args->>'peer')::uuid; r text:=args->>'room'; msg text:=btrim(args->>'body');
 valid boolean:=coalesce(r in ('f-acc','f-law','f-qa','f-eco','i-aa','i-law','i-tax','i-cost','i-aud','i-fmsm','l-fr','l-afm','l-aud','l-dt','l-idt','l-ibs'),false);
 connected boolean:=false; incoming boolean:=false; pid uuid:=(args->>'post')::uuid;
begin
 if auth.uid() is null or not exists(select from auth.users where id=auth.uid() and email_confirmed_at is not null) then raise exception 'Verify email first'; end if;
 if op='join' and args->>'adult'='true' then insert into members(account) values(auth.uid()) on conflict do nothing; end if;
 select * into me from members where account=auth.uid() for update;
 if me.id is null then return '{"join":true}';end if;
 if me.banned then return '{"banned":true}';end if;
 if op='profile' and not valid then raise exception 'Choose a subject';end if;
 if peer is not null then
  if peer=me.id or not exists(select from members where id=peer and not banned) then raise exception 'Unavailable';end if;
  perform pg_advisory_xact_lock(hashtext(least(peer,me.id)::text),hashtext(greatest(peer,me.id)::text));
  if op='unblock' then delete from links where sender=me.id and recipient=peer and kind='block';return '{}';end if;
  if op in ('report','block','disconnect') then
   if op='report' then
    if pid is not null and not exists(select from posts where id=pid and author=peer and (room not like 'dm:%' or room='dm:'||least(peer,me.id)||':'||greatest(peer,me.id))) then raise exception 'Invalid message';end if;
    insert into reports(reporter,target,post,reason) values(me.id,peer,pid,left(args->>'reason',150))
    on conflict(reporter,target) do update set post=excluded.post,reason=excluded.reason,created=now(),resolved=false;
   end if;
   delete from links where kind='invite' and ((sender=me.id and recipient=peer) or (sender=peer and recipient=me.id));
   if op<>'disconnect' then insert into links(sender,recipient,kind) values(me.id,peer,'block') on conflict do nothing; end if;
   return '{}';
  end if;
  if exists(select from links where kind='block' and ((sender=me.id and recipient=peer) or (sender=peer and recipient=me.id))) then raise exception 'Unavailable';end if;
  incoming:=exists(select from links where sender=peer and recipient=me.id and kind='invite');
  connected:=incoming and exists(select from links where sender=me.id and recipient=peer and kind='invite');
  if op='invite' then
   if me.paper is null or not exists(select from members where id=peer and paper=me.paper) then raise exception 'Select the same paper';end if;
   if (select count(*) from links where sender=me.id and kind='invite')>=20 then raise exception 'Invitation limit';end if;
   insert into links(sender,recipient,kind) values(me.id,peer,'invite') on conflict do nothing;
   return '{}';
  end if;
  if op in ('send','read') then
   if not connected then raise exception 'Both students must agree';end if;
   r:='dm:'||least(peer,me.id)||':'||greatest(peer,me.id);
  end if;
 elsif op in ('send','read','profile') and not valid then raise exception 'Choose a subject';
 end if;
 if op='off' or op='profile' then
  if op='profile' and not coalesce((args->>'skill') in ('Learning','Practising','Confident') and (args->>'goal') in ('Explain concepts','Solve questions','Revise together') and (args->>'slot') in ('Morning','Afternoon','Evening','Night'),false) then raise exception 'Complete your profile';end if;
  if op='off' or me.paper is distinct from r then delete from links where kind='invite' and (sender=me.id or recipient=me.id);end if;
  update members set paper=case when op='off' then null else r end,skill=args->>'skill',goal=args->>'goal',slot=args->>'slot',updated=now() where id=me.id;
  return '{}';
 elsif op='send' then
  if msg is null or length(msg) not between 1 and 700 or msg ~* '(https?://|www[.]|@|[0-9]{10})' then raise exception 'Check your text';end if;
  if exists(select from posts where author=me.id and sent>now()-interval '3 seconds') then raise exception 'Please wait three seconds';end if;
  insert into posts(author,room,body) values(me.id,r,msg);return '{}';
 elsif op='read' then
  return jsonb_build_object('posts',coalesce((select jsonb_agg(x order by sent) from (
   select p.id,p.author,p.body,p.sent from posts p join members m on m.id=p.author
   where p.room=r and not p.hidden and not m.banned and not exists(select from links where kind='block' and ((sender=m.id and recipient=me.id) or (sender=me.id and recipient=m.id)))
   order by p.sent desc limit 60)x),'[]'::jsonb));
 end if;
 return jsonb_build_object('id',me.id,'paper',me.paper,'goal',me.goal,'slot',me.slot,'skill',me.skill,
 'blocked',(select coalesce(jsonb_agg(recipient),'[]'::jsonb) from links where sender=me.id and kind='block'),
 'people',(select coalesce(jsonb_agg(x),'[]'::jsonb) from (
 select m.id,m.skill,m.goal,m.slot,
 exists(select from links where sender=me.id and recipient=m.id and kind='invite') as outgoing,
 exists(select from links where sender=m.id and recipient=me.id and kind='invite') as incoming
 from members m where m.paper=me.paper and m.id<>me.id and not m.banned
 and not exists(select from links where kind='block' and ((sender=m.id and recipient=me.id) or (sender=me.id and recipient=m.id)))
 order by incoming desc,outgoing desc,(m.slot=me.slot) desc,(m.goal=me.goal) desc,m.updated desc limit 80)x));
end $$;
revoke all on function public.ica_social(text,jsonb) from public,anon;
grant execute on function public.ica_social(text,jsonb) to authenticated;
commit;
