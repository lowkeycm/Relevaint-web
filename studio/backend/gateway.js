// Server-side review and live ingresses are deployed with independent credentials.
const digest="__SHA256__",checkDigest="__CHECK_SHA256__";
const ops=new Set(["create","event","summary","booked","replied","advance","claim","settle","check","health"]);
const match=(bytes,sum)=>/^[a-f0-9]{64}$/.test(sum)&&bytes.map((b,i)=>b^parseInt(sum.slice(i*2,i*2+2),16)).reduce((a,b)=>a|b,0)===0;
Deno.serve(async req=>{
 const fail=status=>new Response(null,{status,headers:{"Cache-Control":"no-store"}});
 if(req.method!=="POST")return fail(405);
 const raw=req.headers.get("x-review-key")||"";
 if(raw.length<48||raw.length>160)return fail(403);
 const bytes=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw)));
 const full=match(bytes,digest);
 if(!full&&!match(bytes,checkDigest))return fail(403);
 const body=await req.text();
 if(body.length>64000)return fail(413);
 let payload;
 try{payload=JSON.parse(body)}catch{return fail(400)}
 if(!ops.has(payload?.op)||(!full&&payload.op!=="health"))return fail(403);
 if(!full)payload={op:"health"};
 const secret=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}").default||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!secret)return fail(503);
 const headers={apikey:secret,"Content-Type":"application/json"};
 if(secret.startsWith("ey"))headers.Authorization="Bearer "+secret;
 const res=await fetch(Deno.env.get("SUPABASE_URL")+"/rest/v1/rpc/relevaint_stage_action",{method:"POST",headers,body:JSON.stringify({payload}),signal:AbortSignal.timeout(9000)});
 if(!res.ok)return fail(502);
 const value=await res.json();
 if(!full)return Response.json({ok:value?.ok===true&&value?.canStore===true,channel:value?.channel},{headers:{"Cache-Control":"no-store"}});
 return Response.json(value,{headers:{"Cache-Control":"no-store"}});
});
