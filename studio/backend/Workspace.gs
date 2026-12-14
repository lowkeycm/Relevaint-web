// Private, owner-installed Apps Script. Never deploy as a public web app.
// Use script properties. Do not paste secrets into this source.
const studioUrl='https://www.relevaint.io/api/studio';
function studioMailbox(value) {
 const address=String(value||'').match(/<([^<>]+)>/);
 return (address?address[1]:String(value||'')).trim().toLowerCase();
}
function studioReply(m,owner,since) {
 if(m.isDraft()||m.getDate().getTime()<since||!/^((re|aw|sv):\s*)+I received your note about /i.test(m.getSubject()))return null;
 if(!m.getHeader('In-Reply-To')&&!m.getHeader('References'))return null;
 if(!/^(no)?$/i.test(m.getHeader('Auto-Submitted')||'')||/bulk|list|junk/i.test(m.getHeader('Precedence')||''))return null;
 const email=studioMailbox(m.getFrom());
 if(email===owner||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||/^(mailer-daemon|postmaster|no-?reply)@/i.test(email))return null;
 return {op:'replied',email:email,happenedAt:m.getDate().toISOString()};
}
function studioBookings(event,owner,since) {
 if(!event.isOwnedByMe()||event.getDateCreated().getTime()<since||!/\b(AI Consultation|Business Strategy Call)\b/i.test(event.getTitle()))return [];
 const guests=event.getGuestList().filter(g=>g.getGuestStatus()!==CalendarApp.GuestStatus.NO&&studioMailbox(g.getEmail())!==owner);
 return guests.map(g=>({op:'booked',email:studioMailbox(g.getEmail()),happenedAt:event.getDateCreated().toISOString()}));
}
function studioRequest(item,secret) {
 const raw=JSON.stringify(item);
 const time=String(Math.floor(Date.now()/1000));
 const sig=Utilities.computeHmacSha256Signature(time+'.'+raw,secret,Utilities.Charset.UTF_8)
  .map(b=>('0'+((b+256)%256).toString(16)).slice(-2)).join('');
 const r=UrlFetchApp.fetch(studioUrl+'/signals',{method:'post',contentType:'application/json',payload:raw,
  headers:{'x-studio-time':time,'x-studio-signature':sig},muteHttpExceptions:true,followRedirects:false});
 if(r.getResponseCode()!==204)throw Error('Signal was not accepted. Check the website and signing key.');
}
function syncStudio() {
 const props=PropertiesService.getScriptProperties();
 const owner='clay@relevaint.io';
 if(studioMailbox(Session.getEffectiveUser().getEmail())!==owner)throw Error('Sign in with the owner account.');
 const secret=props.getProperty('STUDIO_EVENT_SECRET');
 if(!secret||secret.length<48)throw Error('Configure the private signing key first.');
 const lock=LockService.getScriptLock();
 if(!lock.tryLock(500))return;
 try{
  const now=Date.now(),since=Math.max(now-2*86400000,Number(props.getProperty('STUDIO_LAST_OK')||now-3600000)-600000);
  const query='in:anywhere -in:spam -in:trash newer_than:3d subject:"I received your note about"';
  for(let start=0;;start+=50){
   const threads=GmailApp.search(query,start,50);
   for(const thread of threads)for(const m of thread.getMessages()){
    const signal=studioReply(m,owner,since);
    if(signal)studioRequest(signal,secret);
   }
   if(threads.length<50)break;
  }
  const events=CalendarApp.getDefaultCalendar().getEvents(new Date(since),new Date(now+90*86400000));
  for(const event of events)for(const item of studioBookings(event,owner,since))studioRequest(item,secret);
  props.setProperty('STUDIO_LAST_OK',String(now));
  const cron=props.getProperty('CRON_SECRET');
  if(cron){
   const r=UrlFetchApp.fetch(studioUrl+'/dispatch',{headers:{Authorization:'Bearer '+cron},followRedirects:false,muteHttpExceptions:true});
   if(![200,204].includes(r.getResponseCode()))throw Error('Check the studio delivery worker.');
  }
 }finally{lock.releaseLock();}
}
