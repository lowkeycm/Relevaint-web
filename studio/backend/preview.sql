-- Isolated staging data. Nothing here reads or modifies a live lead or task.
create schema relevaint_stage;
revoke all on schema relevaint_stage from public,anon,authenticated;
grant usage on schema relevaint_stage to service_role;
create table relevaint_stage.inquiries (
 id uuid primary key, created_at timestamptz not null default now(),
 contact_key text not null, client_key text not null, brief jsonb not null,
 state text not null default 'waiting' check(state in ('waiting','replied','booked','review')),
 updated_at timestamptz not null default now()
);
create index on relevaint_stage.inquiries(contact_key,created_at);
create index on relevaint_stage.inquiries(client_key,created_at);
create table relevaint_stage.outbox (
 id uuid primary key default gen_random_uuid(), inquiry uuid not null references relevaint_stage.inquiries on delete cascade,
 kind text not null check(kind in ('owner','confirmation','task','reminder')),
 status text not null, content jsonb not null, due timestamptz not null,
 attempts int not null default 0, last_attempt timestamptz, provider_id text, unique(inquiry,kind)
);
create table relevaint_stage.events (
 id uuid primary key default gen_random_uuid(), occurred timestamptz not null default now(),
 event text not null, page text, source text, ref text
);
create index on relevaint_stage.events(occurred);
create index on relevaint_stage.outbox(status,due);
alter table relevaint_stage.inquiries enable row level security;
alter table relevaint_stage.outbox enable row level security;
alter table relevaint_stage.events enable row level security;
revoke all on all tables in schema relevaint_stage from public, anon, authenticated;
grant select,insert,update,delete on all tables in schema relevaint_stage to service_role;

create function public.relevaint_stage_action(payload jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $body$
declare
 op text:=payload->>'op'; uid uuid:=(payload->>'id')::uuid;
 v jsonb:=payload->'brief'; target relevaint_stage.inquiries%rowtype;
 step text; job jsonb; hold boolean:=true; response jsonb;
begin
 if op='health' then
  return jsonb_build_object('ok',true,'channel',case when hold then 'preview' else 'release' end,
   'canStore',has_table_privilege(current_user,'relevaint_stage.inquiries','INSERT')
    and has_table_privilege(current_user,'relevaint_stage.outbox','INSERT'));
 elsif op='event' then
  insert into relevaint_stage.events(event,page,source,ref) values(payload->>'event',payload->>'page',payload->>'source',payload->>'ref');
  return '{"ok":true}';
 elsif op='summary' then
  return jsonb_build_object('counts',coalesce((select jsonb_agg(to_jsonb(t)) from (
    select event,page,source,ref,count(*) as total from relevaint_stage.events
     where occurred>now()-interval '30 days' group by 1,2,3,4 order by 1,2,3,4) t),'[]'::jsonb));
 elsif op='create' then
  perform pg_advisory_xact_lock(hashtextextended(payload->>'clientKey',1));
  perform pg_advisory_xact_lock(hashtextextended(payload->>'contactKey',2));
  select * into target from relevaint_stage.inquiries where id=uid;
  if found then
    if target.brief<>v then return '{"error":"conflict"}'; end if;
  else
    if coalesce(jsonb_array_length(payload->'jobs'),0)<>4 then return '{"error":"jobs"}';end if;
    if (select count(*) from relevaint_stage.inquiries where contact_key=payload->>'contactKey' and created_at>now()-interval '15 minutes')>=4
       or (select count(*) from relevaint_stage.inquiries where client_key=payload->>'clientKey' and created_at>now()-interval '15 minutes')>=18
    then return '{"error":"limited"}'; end if;
    insert into relevaint_stage.inquiries(id,contact_key,client_key,brief) values(uid,payload->>'contactKey',payload->>'clientKey',v);
    -- LIVE_INSERT
    for job in select value from jsonb_array_elements(payload->'jobs') loop
      insert into relevaint_stage.outbox(inquiry,kind,status,content,due)
       values(uid,job->>'kind',case when job->>'kind'='reminder' then 'scheduled' when hold then 'preview' else 'queued' end,job,case when job->>'kind'='reminder' then now()+interval '1 day' else now() end);
    end loop;
    insert into relevaint_stage.events(event,page,source,ref) values('inquiry_submitted','contact',v->>'source',v->>'ref');
  end if;
 elsif op in ('replied','booked','advance') then
  if uid is null and op<>'advance' then
    if not hold and (payload->>'happenedAt' is null or payload->>'contactKey' is null) then return '{"error":"invalid"}';end if;
    for target in select * from relevaint_stage.inquiries where contact_key=payload->>'contactKey' and created_at<=coalesce((payload->>'happenedAt')::timestamptz,now()) and created_at>=now()-interval '30 days' and state in ('waiting','review','replied') for update loop
      perform public.relevaint_stage_action(jsonb_build_object('op',op,'id',target.id));
    end loop;
    return '{"ok":true}';
  end if;
  select * into target from relevaint_stage.inquiries where id=uid for update;
  if not found then return '{"error":"missing"}';end if;
  if op='advance' and hold and target.state='waiting' then
    update relevaint_stage.outbox set status='previewed' where inquiry=uid and kind='reminder' and status='scheduled';
    update relevaint_stage.inquiries set state='review',updated_at=now() where id=uid;
  elsif op in ('replied','booked') and target.state<>op and target.state<>'booked' then
    update relevaint_stage.inquiries set state=op,updated_at=now() where id=uid;
    update relevaint_stage.outbox set status='cancelled' where inquiry=uid and kind='reminder' and status in ('scheduled','queued','processing');
    insert into relevaint_stage.events(event,page,source,ref) values(case when op='booked' then 'booking_confirmed' else 'reply_received' end,'contact',target.brief->>'source',target.brief->>'ref');
  end if;
 elsif op='claim' and not hold then
  -- An ambiguous task write must be inspected rather than blindly creating duplicates.
  update relevaint_stage.outbox set status='needs_review'
   where status='processing' and last_attempt<now()-interval '15 minutes' and (kind='task' or attempts>=4);
  with due as (
    select o.id from relevaint_stage.outbox o join relevaint_stage.inquiries i on i.id=o.inquiry
    where (payload->'kinds') ? o.kind and (o.status in ('queued','scheduled') or (o.status='processing' and o.last_attempt<now()-interval '15 minutes' and o.kind<>'task'))
      and (o.kind<>'reminder' or i.state='waiting') and o.due<=now() and attempts<4
    order by o.due, o.id limit 4 for update of o skip locked
  ), taken as (
    update relevaint_stage.outbox o set status='processing',last_attempt=now(),attempts=attempts+1 from due where due.id=o.id returning o.*
  ) select jsonb_agg(to_jsonb(t)) into response from taken t;
  return jsonb_build_object('jobs',coalesce(response,'[]'::jsonb));
 elsif op='check' and not hold then
   return jsonb_build_object('send',exists(select 1 from relevaint_stage.outbox o join relevaint_stage.inquiries i on o.inquiry=i.id where o.id=uid and o.status='processing' and (o.kind<>'reminder' or i.state='waiting')));
 elsif op='settle' and not hold then
  update relevaint_stage.outbox set status=case when payload->>'provider' is not null then 'delivered' when attempts>=4 or kind='task' then 'needs_review' else 'queued' end,
  provider_id=payload->>'provider', due=case when payload->>'provider' is null then now()+interval '15 minutes' else due end where id=uid and status='processing';
  return '{"ok":true}';
 else return '{"error":"invalid"}';
 end if;
 if not hold then return '{"ok":true}';end if;
 select jsonb_build_object('state',i.state,'jobs',(select jsonb_agg(o.content||jsonb_build_object('status',o.status,'due',o.due) order by o.kind) from relevaint_stage.outbox o where o.inquiry=i.id))
 into response from relevaint_stage.inquiries i where i.id=uid;
 return response;
end $body$;
revoke all on function public.relevaint_stage_action(jsonb) from public,anon,authenticated;
grant execute on function public.relevaint_stage_action(jsonb) to service_role;
