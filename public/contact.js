'use strict';
const form=$('#inquiry'),what=$('#what'),note=$('#note'),receipt=$('#receipt');
let showStory=!!story;
const offerList=JSON.parse($('#offers')?.textContent || '{}');
const offerKey=params.get('offer');
let offer=Object.hasOwn(offerList,offerKey) ? offerList[offerKey] : null;
if(offer?.service!==service || story)offer=null;
function selected(){
 if(!story)return;
 const info=JSON.parse($('#catalog').textContent)[Object.keys(examples).indexOf(story)];
 const idx=(key,max)=>Math.min(max-1,Math.max(0,Math.floor(Number(params.get(key)))||0));
 const item=info.items[idx('option',info.items.length)],time=idx('slot',2);
 const total=item[2]+(time&&story==='ecommerce'?250:0);
 const warm=idx('warm',101);
 if(params.has('option'))detail=(params.get('film')==='six-words'&&story==='projects'?'Six Words · ':'')+item[0]+(story==='projects'?' · '+(warm<35?'Cool':warm>65?'Warm':'Neutral'):'')+' · $'+total.toLocaleString('en-US')+' · '+info.times[time]+' · '+['Waiting for a reply','Customer question',info.result[0],'Personal follow-up','Reply reviewed',info.result[0]][idx('outcome',6)];
}
selected();
if(offer)detail=offer.title;
const contextText=()=>showStory||offer?contextTitle():projects[project]||'';
const contactContext=()=>{const c=contextText();$('#selection').hidden=!c;text('#picked',c)};
contactContext();
$('#clear').onclick=()=>{project='';offer=null;showStory=false;omitExample=true;detail='';contactContext();what.focus()};
what.value=service||'other';
function setTopic(){service=what.value;text('#question',offer && ['hourly','review','workshop','consultation'].includes(offerKey)?'What would you like to work through together?':({attract:'Which customers are you trying to reach?',close:'Where do buyers drop off?',simplify:'What would you like to take off your team’s plate?',creative:'What should your audience see?',web:'What kind of work would you like more of? If you have a website, you can include the link.',shop:'What do you sell online?',custom:'What would you like to build?',sales:'What happens after a new inquiry?',partner:'What needs attention each month?',care:'Which website would we look after?',system:'Which parts of the process need to work together?',operations:'Which task keeps coming back?'})[service]||'What would you like to improve?')}
setTopic();
what.onchange=()=>{
 if(offer&&what.value!==offer.service){offer=null;detail='';contactContext()}
 setTopic()
};
const firstName=$('#name');
$('#inquiry').querySelector('button[type="submit"]').disabled=false;
for(const e of [firstName,note])e.oninput=()=>e.setCustomValidity(e.value&&!e.value.trim()?'Please enter a few words.':'');
const sample=$('#demoOut');
let id=crypto.randomUUID(),token='',lastPayload='';
function paint(o){
 sample.hidden=false;
 text('#receiptType','Saved · Test inquiry');
 const status={waiting:'A reminder is scheduled for tomorrow. Try a reply or booking to cancel it.',booked:'Booking recorded. No further reminders.',replied:'Reply recorded. Clay takes it from here.',review:'One day passed. Clay has a follow-up to review.'};
 text('#follow',status[o.state]+' No live mail, tasks or appointments were created.');
 $('#later').hidden=o.state!=='waiting';$('#test').hidden=['booked','replied'].includes(o.state);$('#booked').hidden=o.state==='booked';
 $('#messages').replaceChildren();
 for(const key of ['owner','confirmation','task','reminder']){
  const j=o.jobs.find(x=>x.kind===key);const row=document.createElement('details'),head=document.createElement('summary'),body=document.createElement('p');
  head.textContent=({owner:'Notification for Clay',confirmation:'Your confirmation',task:'RelevAInt OS task',reminder:'Owner reminder'})[key]+' · '+j.status;
  body.textContent=j.subject+'\n\n'+j.text;row.append(head,body);$('#messages').append(row);
 }
}
async function api(body){
 const res=await fetch('/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(16000),body:JSON.stringify(body)});
 const payload=await res.json();if(!res.ok)throw new Error(payload.error||'Unable to save. Try again.');return payload;
}
form.onsubmit=async e=>{
 e.preventDefault();
 const submit=form.querySelector('[type=submit]');
 const brief={name:firstName.value.trim(),company:$('#company').value.trim(),email:$('#email').value.trim(),message:note.value.trim(),service,context:contextText(),project,experience:showStory?story:'',source:sourceTag||'direct',ref,website:$('#fax').value};
 if(lastPayload&&lastPayload!==JSON.stringify(brief))id=crypto.randomUUID();
 lastPayload=JSON.stringify(brief);submit.disabled=true;$('#error').hidden=true;submit.textContent='Saving…';
 try{
  const result=await api({op:'create',id,brief});
  text('#review',[topics[service],contextText(),brief.company,brief.message].filter(Boolean).join('\n\n'));
  text('#thanks',brief.name.split(/\s/)[0]);text('#follow','Your inquiry is saved. Clay will follow up at '+brief.email+'.');
  if(result.test){
   if(sample){token=result.token;paint(result)}
   else{text('#receiptType','Saved · Test inquiry');text('#follow','Preview only. No emails, tasks or calendar events were created.')}
  }
  form.hidden=true;receipt.hidden=false;receipt.focus();receipt.scrollIntoView({block:'center'});
 }catch(err){$('#error').hidden=false;text('#error',err.name==='Error'?err.message:'We couldn’t confirm receipt. Your details are still here. Please retry.')}
 finally{submit.disabled=false;submit.textContent='Send inquiry'}
};
if(sample) for(const [s,op] of [['#test','replied'],['#booked','booked'],['#later','advance']])$(s).onclick=async()=>{
 all('#demoOut button').forEach(b=>b.disabled=true);
 try{paint(await api({op,id,token}))}catch{text('#follow','We couldn’t verify the update. Please try again.')}
 finally{all('#demoOut button').forEach(b=>b.disabled=false)}
};
$('#edit').onclick=()=>{form.reset();form.hidden=false;receipt.hidden=true;id=crypto.randomUUID();what.value=service;setTopic();what.focus({preventScroll:true});form.scrollIntoView({block:'start',behavior:'instant'})};
