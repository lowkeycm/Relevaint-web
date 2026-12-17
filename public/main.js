'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),text=(sel,t)=>{if($(sel))$(sel).textContent=t},params=new URLSearchParams(location.search),route=document.querySelector('[data-route]').dataset.route;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),nav=$('#nav'),menu=$('.menu');
const art=window.ScrollCraft?.mount();
document.fonts.ready.then(()=>art?.layout());
if(window.ResizeObserver && art)new ResizeObserver(()=>art.layout()).observe(document.body);
function motion(off){
 document.documentElement.classList.toggle('still',off);
 $('#motion').setAttribute('aria-pressed',String(off));text('#motion',off?'Motion reduced':'Reduce motion');
 if(off)all('video').forEach(v=>v.pause())
}
let pref;try{pref=sessionStorage.getItem("motion")}catch{}
motion(pref==='off'||reduced.matches);
reduced.addEventListener('change',e=>motion(e.matches));
$('#motion').onclick=()=>{let off=!document.documentElement.classList.contains('still');motion(off);try{sessionStorage.setItem("motion",off?'off':'on')}catch{}};

// A native disclosure keeps every destination available with or without scripting.
const serviceNav=nav.querySelector('.svcNav')
const trigger=serviceNav?.querySelector('summary')
const desktopNav=matchMedia('(min-width:961px) and (hover:hover)')
let hoverOnly=false
function dismissServices(){
 if(serviceNav)serviceNav.open=false
 hoverOnly=false
}
function menuState(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 if(open)nav.querySelector('a').focus()
 else dismissServices()
}
menu.onclick=()=>menuState(!nav.classList.contains('open'))
if(trigger){
 serviceNav.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'&&desktopNav.matches&&!serviceNav.open){
   hoverOnly=true
   serviceNav.open=true
  }
 })
 serviceNav.addEventListener('pointerleave',e=>{
  if(e.pointerType==='mouse'&&desktopNav.matches&&!serviceNav.querySelector('a:focus'))dismissServices()
 })
 trigger.addEventListener('click',e=>{
  if(hoverOnly&&serviceNav.open)e.preventDefault()
  hoverOnly=false
 })
 trigger.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){
   e.preventDefault()
   serviceNav.open=true
   hoverOnly=false
   serviceNav.querySelector('a').focus()
  }
 })
}
document.addEventListener('click',e=>{
 if(menu.contains(e.target))return
 if(!serviceNav?.contains(e.target))dismissServices()
 if(!nav.contains(e.target)||e.target.closest('a'))menuState(false)
})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 if(serviceNav?.open){dismissServices();trigger.focus()}
 else if(nav.classList.contains('open')){menuState(false);menu.focus()}
})
document.addEventListener('focusin',e=>{
 if(!serviceNav?.contains(e.target))dismissServices()
 if(!nav.contains(e.target)&&!menu.contains(e.target))menuState(false)
})
matchMedia('(max-width:960px)').addEventListener('change',()=>menuState(false))
function header(){ $('header').classList.toggle('past',scrollY>20) }
window.addEventListener('scroll',header,{passive:true});header();
const topics={web:'Website project',creative:'Creative and video',shop:'Online store',sales:'Sales Process & Lead Management',operations:'AI and automation',custom:'Custom software',care:'Website care',system:'Connected project',partner:'Ongoing partnership',attract:'Attract more customers',close:'Close more sales',simplify:'Simplify operations',other:'Project conversation'};
const projects={total:'Total Detailing',song:'Your Song',rtv:'RTV AI Studios',heritage:'Heritage Coach',os:'RelevAInt OS'};
const cases={'total-detailing':'total','your-song':'song','heritage-coach':'heritage','rtv-ai-studios':'rtv','relevaint-os':'os'};
const examples={appointments:'Apex · Paint protection',projects:'Lumen · Outdoor lighting',ecommerce:'Form · Home fitness'};
const pick=(data,k)=>Object.hasOwn(data,k)?k:'';
const referrals={r7kf32:['total','sales','Follow a driver’s paint protection request from the website to the team preparing a quote.'],m4qp91:['song','shop','See how a shopper can hear a custom song before purchasing the full track.']};
const ref=pick(referrals,params.get('ref')),inv=referrals[ref];
const channels=['email','search','direct','portfolio','website','social','paid','referral'];
const medium=(params.get('utm_medium')||'').toLowerCase();
const sourceTag=channels.includes(params.get('source'))?params.get('source'):({cpc:'paid',paid_social:'paid',social:'social',organic:'search',referral:'referral',email:'email'})[pick({cpc:1,paid_social:1,social:1,organic:1,referral:1,email:1},medium)]||(inv?'referral':'');
const aliases={'Websites & landing pages':'web','Video & ad creative':'creative','Social content & workflows':'creative','Funnels & follow-up':'sales','Sales tools & integrations':'operations','Connected system':'system','Not sure yet':'other','custom-software':'custom',websites:'web',crm:'sales','follow-up':'sales','sales-process-lead-management':'sales','connected-system':'system',automation:'operations',video:'creative'};
let service=pick(topics,params.get('service'))||aliases[pick(aliases,params.get('service'))]||document.querySelector('[data-route]').dataset.service||inv?.[1]||'';
let project=pick(projects,params.get('project'))||cases[route.split('/')[1]]||inv?.[0]||'';
const story=pick(examples,params.get('experience'))||pick(examples,route.split('/')[1]);
const agendaByService={web:'What visitors need to see and what they should do next.',creative:'The customer, the product and what we should show on camera.',shop:'Where shoppers hesitate between the product page and checkout.',sales:'Walk through a recent inquiry, who handled it and where your team could use help.',operations:'Bring one repetitive task and the tools your team uses today.',custom:'A specific workflow, its exceptions and the rules we should test.',care:'Hosting, checks and the limits of monthly support.',system:'The handoff between the marketing, the website and the team.',partner:'Who will set priorities and which improvements to plan first.',attract:'What your strongest customers value and how to show it.',close:'Who responded to your last few inquiries and what happened next.',simplify:'Where the same task gets done twice and which checks still need a person.',other:'Walk through a recent sale and one thing you would like to work better.'};
function contextLink(el){
 if(!el)return;
 const url=new URL(el.href,location.href);
 if(url.origin!==location.origin||url.pathname===location.pathname&&url.hash)return;
 if(ref)url.searchParams.set('ref',ref);
 if(sourceTag)url.searchParams.set('source',sourceTag);
 if(url.pathname==='/contact'){
   if(!url.hash)url.hash='inquiry';
   if(!url.searchParams.get('project')&&project)url.searchParams.set('project',project);
   if(!url.searchParams.get('service')&&service)url.searchParams.set('service',service);
   if(story)url.searchParams.set('experience',story);
 }
 el.href=url.href;
}
if(inv&&$('#invited')){
 const area=$('#invited'); area.hidden=false; const name=document.createElement('h3'),p=document.createElement('p'),a=document.createElement('a');
 name.textContent=projects[inv[0]];p.textContent=inv[2];a.href='/work/'+Object.keys(cases).find(k=>cases[k]===inv[0]);a.textContent='See this project';a.className='line';
 const row=document.createElement('div'),tryIt=document.createElement('a');row.className='actions';tryIt.className='btn';
 tryIt.href=inv[0]==='total'?'/experience/appointments':'/experience/ecommerce';tryIt.textContent=inv[0]==='total'?'Try the booking example':'Try the store example';row.append(tryIt,a);area.append(name,p,row)
}
all('a[href^="/"]').forEach(contextLink);
// Keep cross-page destinations aligned after fonts and interactive content settle.
function alignSection(){
 if(!location.hash||route==='pricing')return;
 const target=document.getElementById(location.hash.slice(1));
 if(!target||!target.closest('main'))return;
 if(target.matches('details'))target.open=true;
 const view=target.matches('.cinema')?target.querySelector('.reel'):target;
 view?.scrollIntoView({block:target.matches('.cinema')?'center':'start',behavior:'instant'});
}
window.addEventListener('hashchange',alignSection);
if(location.hash && performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
 const initialHash=location.hash;
 const initialY=scrollY;
 document.fonts.ready.then(()=>requestAnimationFrame(()=>{
   if(location.hash===initialHash && (scrollY===initialY||initialY===0))alignSection();
 }));
}
if((location.hash==='#contact'||(!route&&params.has('service')&&!ref))&&route!=='contact')location.replace('/contact'+location.search);
let detail='',omitExample=false,contextTitle=()=>[projects[project],omitExample?'':examples[story],detail].filter(Boolean).join(' · ');
const dialog=$('#schedule');
function bookCall(){
 const about=contextTitle(),s=service||'other';
 const consult=route==='services/consulting',automate=route==='services/automation';
 const title=consult?'Consulting & training':automate?'Workflow automation':topics[s]||topics.other;
 const agenda=consult?'Bring one question about a business decision, a slow process or a task your team could use AI for.':automate?'Walk through one repeated task, the tools involved and who needs to approve exceptions.':agendaByService[s]||agendaByService.other;
 text('#schedule .k',consult||automate?'Free introduction · 30 min':s==='sales'||s==='close'?'Sales consultation · 30 min':'AI Consultation · 30 min');
 text('#sch-title',title);
 text('#sch-agenda',(about?about+'. ':'')+agenda);
 text('#copy','Copy agenda');$('#agenda').hidden=true;dialog.showModal();
}
all('[data-book]').forEach(b=>b.onclick=bookCall);
dialog.querySelector('[data-close]').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog&&!(e.offsetX>=0&&e.offsetX<dialog.clientWidth&&e.offsetY>=0&&e.offsetY<dialog.clientHeight))dialog.close()};
$('#copy').onclick=async()=>{const t=$('#sch-title').textContent+'\n'+$('#sch-agenda').textContent;
try{await navigator.clipboard.writeText(t);text('#copy','Copied')}catch{$('#agenda').hidden=false;$('#agenda').value=t;$('#agenda').select()}};
