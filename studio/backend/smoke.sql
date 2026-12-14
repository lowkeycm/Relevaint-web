-- Run inside a rollback-only transaction before assignment to the public domain.
set local role service_role;
do $test$
declare
 uid uuid; test_email text; body jsonb; j jsonb; r jsonb; sample text; ok boolean; 
begin
 if exists(select 1 from relevaint_studio.inquiries) then raise exception 'This test requires an unused launch inbox';end if;
 if has_function_privilege('anon','public.relevaint_studio_action(jsonb)','EXECUTE')
   or has_schema_privilege('authenticated','relevaint_studio','USAGE') then raise exception 'Privileges'; end if;
 foreach sample in array array['attract','close','simplify','web','shop','creative','sales','operations','custom','system','partner','care','other'] loop
  uid:=gen_random_uuid();test_email:='release-'||sample||'@example.com';
  body:=jsonb_build_object('op','create','id',uid,'contactKey',sample,'clientKey',uid,'brief',
    jsonb_build_object('service',sample,'company','Release check','name','Example Owner','email',test_email,
     'source','direct','ref','','message','Simulated request for an estimate.','context','Lumen · Full roofline · $4,600'),
     'jobs','[{"kind":"owner"},{"kind":"confirmation"},{"kind":"reminder"},{"kind":"task"}]'::jsonb);
  r:=public.relevaint_studio_action(body);
  if r->>'ok' is distinct from 'true' then raise exception 'save';end if;
  perform public.relevaint_studio_action(body);
  if not exists (select 1 from public.relevaint_inquiries where id=uid and email=test_email and message like '%Full roofline%')
    or (select count(*) from relevaint_studio.outbox where inquiry=uid)<>4 then raise exception 'compatibility';end if;
  if public.relevaint_studio_action(jsonb_set(body,'{brief,message}','"Changed message"'::jsonb))->>'error' is distinct from 'conflict' then raise exception 'idempotency';end if;
 end loop;
 perform public.relevaint_studio_action(jsonb_build_object('op','booked','contactKey','shop','happenedAt',now()-interval '1 day'));
 if exists(select 1 from relevaint_studio.inquiries where state<>'waiting') then raise exception 'older booking matched';end if;
 perform public.relevaint_studio_action(jsonb_build_object('op','booked','contactKey','shop','happenedAt',now()));
 perform public.relevaint_studio_action(jsonb_build_object('op','replied','contactKey','web','happenedAt',now()));
 if (select count(*) from relevaint_studio.outbox where status='cancelled' and kind='reminder')<>2 then raise exception 'stops';end if;
 if jsonb_array_length(public.relevaint_studio_action('{"op":"claim","kinds":["reminder"]}')->'jobs')<>0 then raise exception 'premature';end if;
 update relevaint_studio.outbox set due=now()-interval '1 minute' where kind='reminder';
 r:=public.relevaint_studio_action('{"op":"claim","kinds":["reminder"]}');
 for j in select * from jsonb_array_elements(r->'jobs') loop
   if j->>'kind'<>'reminder' then raise exception 'wrong channel';end if;
   perform public.relevaint_studio_action(jsonb_build_object('op','replied','id',j->>'inquiry'));
   if (public.relevaint_studio_action(jsonb_build_object('op','check','id',j->>'id'))->>'send')::boolean then raise exception 'late reply ignored'; end if;
 end loop;
 r:=public.relevaint_studio_action('{"op":"claim","kinds":["owner","confirmation","task"]}');
 if jsonb_array_length(r->'jobs')<>4 then raise exception 'worker';end if;
 for j in select * from jsonb_array_elements(r->'jobs') loop
    perform public.relevaint_studio_action(jsonb_build_object('op','settle','id',j->>'id','provider','test-accepted'));
 end loop;
end;$test$;
select count(*) as jobs,count(*) filter(where status='cancelled') as stopped,count(*) filter(where status='delivered') as simulated_success,count(distinct inquiry) as categories from relevaint_studio.outbox;
