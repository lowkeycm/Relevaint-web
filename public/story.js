'use strict';
const spec=JSON.parse($('#sample').textContent),v=$('video'),car=$('#coupe'),house=$('.house'),gym=$('.equipment'),slot=$('#slot'),action=$('#fromStory');
let choice=0,lit=true,spin=0,frame=0,response=0,advanced=false,amount=0,started=false;
service=spec.goal;
const fromFilm=house&&params.get('film')==='six-words';
if(fromFilm){
 choice=1;$('#warm').value=78;
 spec.ask=['Can you install before the holidays?','I can offer December 18, weather permitting. Would you like me to hold it for you?'];
 spec.miss='Any questions about your quote?';
 spec.result[1]='“Sounds great. Let’s get it booked.” Sam confirms the installation date and removes the follow-up reminder.';
}
new IntersectionObserver(e=>{if(!e[0].isIntersecting){v.pause();return}
 if(!started&&!document.documentElement.classList.contains('still')){started=true;v.play().catch(()=>{})}
},{threshold:.32}).observe(v);
const tabs=all('.chapters a');
function markChapter(){const current=tabs.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.43).pop()||tabs[0];tabs.forEach(a=>a.classList.toggle('current',current===a))}
addEventListener('scroll',markChapter,{passive:true});markChapter();
function jump(s){const t=$(s);t.tabIndex=-1;t.focus({preventScroll:true});t.scrollIntoView({block:'start'})}
function draw(){if(!car||frame)return;frame=requestAnimationFrame(()=>{frame=0;window.Coupe(car,choice===1,spin)})}
if(car){
 new ResizeObserver(draw).observe(car);const angle=$('#angle');
 angle.oninput=()=>{spin=Number(angle.value);text('#degree',spin+'°');draw()};
 let origin;
 car.onpointerdown=e=>{origin=[e.clientX,spin]};
 car.onpointermove=e=>{if(!origin||!e.buttons)return;angle.value=(origin[1]+(e.clientX-origin[0])*.8+720)%360;angle.oninput()};
 car.onpointerleave=car.onpointerup=car.onpointercancel=()=>origin=null;
}
function showLights(){
 all('.house img').forEach((im,k)=>{im.classList.toggle('lit',k===(lit?choice+1:0));im.setAttribute('aria-hidden',String(k!==(lit?choice+1:0)))});
 $('#before').setAttribute('aria-pressed',String(!lit));text('#before',lit?'Show unlit house':'Restore lighting');
}
if(house){
 $('#before').onclick=()=>{lit=!lit;showLights()};
 $('#warm').oninput=()=>{lit=true;refresh()};
}
if(gym)$('#components').onclick=()=>{
 const show=$('#exploded').hidden;$('#exploded').hidden=!show;
 $('#components').setAttribute('aria-pressed',String(show));text('#components',show?'Back to room':'Explore components')
};
function sync(){
 const u=new URL(action.href);u.searchParams.set('service',spec.goal);u.searchParams.set('option',choice);u.searchParams.set('slot',slot.selectedIndex);
 if(house)u.searchParams.set('warm',$('#warm').value);
 if(fromFilm)u.searchParams.set('film','six-words');
 u.searchParams.set('outcome',response+(advanced?3:0));action.href=u.href;all('a[href*="/contact"]').forEach(link=>link.href=u.href);
}
function resolve(k,act=false){
 response=k;advanced=act;all('[data-path]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===k)));
 const item=spec.items[choice][0],r=spec.result,agent=spec.staff,advance=$('#advance');
 let copy=k===2?['Follow-up stopped',r[0],r[1],r[2],'']:
 k===1?(act?['Reply reviewed · Reminder stopped',agent+' has replied','“'+spec.ask[1]+'”','The conversation stays with '+agent+'. No generic reminder goes out.',(car?'Simulate confirmation':house?'Simulate acceptance':'Simulate checkout')]:[(fromFilm?'Check the schedule · AI draft for ':'AI draft · Waiting for ')+agent,'“'+spec.ask[0]+'”','Suggested reply for '+item.toLowerCase()+'. “'+spec.ask[1]+'”',fromFilm?'Follow-up paused. Sam checks the installer’s availability before approving a date.':'Follow-up paused. '+agent+' checks the details before sending.','Simulate approval']):
 act?['Reminder sent','A person takes over','There’s still no response. '+agent+' gets a task to review the '+item.toLowerCase()+' inquiry.','Automated reminders stop. The team decides whether another call would help.','Customer replies']:['Reminder scheduled','One day later','“'+item+' · '+spec.miss+'”','If they reply or complete the next step, this reminder is canceled.','Simulate no response'];
 ['status','progress','reply','after','advance'].forEach((s,i)=>text('#'+s,copy[i]));
 advance.hidden=!copy[4];advance.onclick=()=>{if(!act)resolve(k,true);else resolve(k+1)};
 sync();
}
function refresh(){
 let [item,description,n,photo]=spec.items[choice];amount='$'+(n+(gym&&slot.selectedIndex?250:0)).toLocaleString('en-US');
 all('.choice').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===choice)));
 text('#spec',description);text('#price',amount);
 if(car){draw();car.setAttribute('aria-label','Teal protective film on the coupe. '+description)}
 if(house){
  const t=Number($('#warm').value),temp=t<35?'Cool':t>65?'Warm':'Neutral';
  text('#temperature',temp);item+=' · '+temp.toLowerCase();showLights();
  house.style.setProperty('--tint',t<50?'rgba(75,154,255,'+((50-t)*.006)+')':'rgba(255,145,26,'+((t-50)*.007)+')')
 }
 if(gym){all('.kit img').forEach((im,i)=>im.hidden=i>choice);$('.equipPart').src='/media/'+(choice===0?'gym3':photo)+'.webp';$('.equipPart').alt=description;all('#exploded figure').forEach((f,i)=>f.classList.toggle('included',i<=choice))}
 const summary=amount+' · '+slot.value;
 detail=item+' · '+summary;
 all('.picked').forEach(im=>im.src='/media/'+photo+'.webp');
 all('.summary').forEach(el=>el.textContent=summary);
 all('.itemName').forEach(el=>el.textContent=item);
 text('#task',car?'Check the calendar for '+slot.value+'.':house?'Plan the '+item.split(' ·')[0].toLowerCase()+' site visit.':slot.selectedIndex?'Arrange room access for setup.':'Prepare a delivery estimate.');
 resolve(0)
}
all('.choice').forEach((b,i)=>b.onclick=()=>{choice=i;lit=true;refresh()});
slot.onchange=refresh;
$('#submitDemo').onclick=()=>{refresh();jump('#team')};
all('[data-path]').forEach((b,i)=>b.onclick=()=>{resolve(i);if(innerWidth<760)$('.reply').scrollIntoView({block:'center'})});
$('#reset').onclick=()=>{choice=fromFilm?1:0;slot.selectedIndex=0;lit=true;if(house)$('#warm').value=fromFilm?78:50;if(gym&&!$('#exploded').hidden)$('#components').click();if(car){$('#angle').value=0;$('#angle').oninput()}refresh();v.currentTime=0;started=false;jump('#spot')};
refresh();
