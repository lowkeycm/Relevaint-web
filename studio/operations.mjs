// Primary offers in the Simplify operations section. Keep prices in the shared guide.
const flow='data-sc-act="flow"'
const paths={
 arrow:'M4 12h16m-6-6 6 6-6 6',
 check:'M5 12l5 5L20 6',
 order:'M8 3h8v4H8zM7 5H4v16h16V5h-3M8 12h8m-8 4h5',
 calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 5 2 2 5-5',
 message:'M21 12a9 9 0 0 1-13 8l-5 1 1-5a9 9 0 1 1 17-4M8 11h8m-8 4h4',
 hold:'M12 8v5m0 3v.1M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0'
}
const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
const quote='/contact?service=operations&amp;offer=automation'
const film='/media/workflow-automation.mp4'
const ticket=`<a class="op-ticket" href="${film}" aria-label="Watch video: How workflow automation works, 1 minute 9 seconds" aria-haspopup="dialog" aria-controls="op-film">
  <div class="op-receipt" aria-hidden="true">
    <div class="op-receipt-top"><span>Flower delivery</span> #1048</div>
    <strong>Spring bouquet</strong>
    <div class="op-cut"></div>
    <div class="op-receipt-foot"><span>Friday · 2–4 pm</span><i></i></div>
  </div>
  <span class="op-seal">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.7a1 1 0 0 1 1.52-.85l10 6.3a1 1 0 0 1 0 1.7l-10 6.3A1 1 0 0 1 8 18.3z"/></svg>
    Watch video <span>1:09</span>
  </span>
</a>`
const filmDialog=`<dialog id="op-film" class="op-film vp-dialog" aria-labelledby="op-film-title">
  <div><span id="op-film-title">Workflow automation</span><button type="button" aria-label="Close video">Close <span aria-hidden="true">×</span></button></div>
  <video playsinline controls preload="none" poster="/media/workflow-automation.webp" aria-label="How workflow automation works">
    <track kind="captions" src="/media/workflow-automation.vtt" srclang="en" label="English">
  </video>
</dialog>`
const autoHero=`<section class="op-hero op-shop" ${flow}>
  <img class="op-photo" src="/media/follow-through.webp" alt="" fetchpriority="high" width="1536" height="1024">
  <div class="wrap"><div class="op-start">
    <span class="k teal">Workflow automation</span>
    <h1>How much of your day is <em>repeat work?</em></h1>
    <p>Enter the details once. Connect the tools you use so calendars, customer records and emails stay up to date without all the copying.</p>
    <div class="actions"><a class="btn" href="#overview">Try a workflow ${icon('arrow')}</a><a class="line" href="#time">Estimate time saved</a></div>
  </div>${ticket}</div>
</section>`

function choices(labels,group){
 return `<div class="op-picks" role="group" aria-label="${group}">${labels.map((label,i)=>`<button type="button" aria-pressed="${i===0}" aria-controls="op-result" data-op-pick="${i}"><span>0${i+1}</span>${label}${icon('arrow')}</button>`).join('')}</div>`
}
const delivery=[
 {label:'Complete order',detail:'Friday · 2–4 pm',address:'18 Oak St, Apt 4B',
  title:'Ready for delivery',action:'The shop calendar gets a Friday delivery.',message:'The customer gets a confirmation with the address and time.'},
 {label:'Missing apartment number',detail:'Friday · 2–4 pm',address:'18 Oak St, Apt ?',
  title:'Waiting for details',action:'Scheduling pauses. The driver waits for a complete address.',message:'The customer gets one question. “What’s the apartment number?”',
  fix:'Customer replies “4B”',done:'Address complete',final:'The reply updates the address. The delivery goes on the calendar.'},
 {label:'Rush request',detail:'Today · before noon',address:'18 Oak St, Apt 4B',
  title:'Needs approval',action:'The shop manager gets a request to check today’s route.',message:'The customer knows the request is under review. No one has promised a time.',
  fix:'Approve as manager',done:'Rush approved',final:'The manager approves. The driver sees the new stop before noon.'}
]
function orderCard(d,i,fixed=false){
 const pause=d.fix&&!fixed
 return `<div class="op-order${pause?' op-pause':''}" data-op-state="${i}${fixed?'-done':''}"${i?' hidden':''}>
    <div class="op-docket"><span>Flower delivery · #1048</span><strong>Spring bouquet</strong><div>${fixed?delivery[0].address:d.address} <span>${d.detail}</span></div></div>
    <div class="op-route">
      <div>${icon('order')}<div><strong>Order received</strong><span>The order form updates the customer record.</span></div></div>
      <div>${icon(pause?'hold':'calendar')}<div><strong>${fixed?d.done:d.title}</strong><span>${fixed?d.final:d.action}</span></div></div>
      <div>${icon('message')}<div><strong>${pause?'Customer update':'Delivery confirmed'}</strong><span>${fixed?delivery[0].message:d.message}</span></div></div>
    </div>
  </div>`
}
const workflow=`<section class="op-fold op-milk paper" id="overview" ${flow}>
 <div class="wrap op-pair" data-op-select>
   <div>
     <span class="k">Try a flower shop order</span>
     <h2>What can run <em>on its own?</em></h2>
     <p>Change one detail. See when the order goes through and when someone needs to step in.</p>
     ${choices(delivery.map(d=>d.label),'Choose an order example')}
   </div>
   <div class="op-demo">
     <div id="op-result" aria-live="polite" aria-atomic="true">
       ${delivery.map((d,i)=>orderCard(d,i)+(d.fix?orderCard(d,i,true):'')).join('')}
     </div>
     <div class="op-continue">
       <span data-op-hint>${icon('check')} No retyping. No extra calls.</span>
       ${delivery.slice(1).map((d,i)=>`<button type="button" data-op-fix="${i+1}" aria-controls="op-result" hidden><span>${d.fix}</span> ${icon('arrow')}</button>`).join('')}
     </div>
   </div>
 </div>
</section>`
const capacity=`<section class="op-fold op-night" id="time" ${flow}>
 <div class="wrap">
   <span class="k teal">Time calculator</span>
   <h2>What could you <em>get back?</em></h2>
   <div class="op-pair" data-op-time>
    <div class="op-entries">
      <div><label for="op-volume">Times you do the task each week</label><input type="number" id="op-volume" value="40" min="0" max="100000" step="1" inputmode="numeric" required></div>
      <div><label for="op-before">Minutes each time today</label><input type="number" id="op-before" value="8" min="0" max="1440" step="any" inputmode="decimal" required></div>
      <div><label for="op-after">Minutes you’d still spend checking</label><input type="number" id="op-after" value="2" min="0" max="1440" step="any" inputmode="decimal" required></div>
      <div class="op-time-foot"><span>Try your own numbers.</span><button type="button" data-reset>Reset example</button></div>
    </div>
    <div class="op-ledger" aria-live="polite" aria-atomic="true">
      <div data-hours>
        <span>Time freed up each week</span>
        <strong id="op-total">4 hours</strong>
        <div class="op-meter">Today <b id="op-now">5 hr 20 min</b></div>
        <div class="op-bar"><i></i></div>
        <div class="op-meter">With automation <b id="op-later">1 hr 20 min</b></div>
        <div class="op-bar"><i id="op-fill"></i></div>
        <p id="op-math">40 tasks × 6 minutes saved per task</p>
      </div>
      <p id="op-error" hidden></p>
    </div>
   </div>
   <p class="op-aside">This estimate uses your numbers. Try a task like booking appointments, entering invoices or sending order updates.</p>
   <a class="line" href="${quote}">Request an automation quote</a>
 </div>
</section>`
const script='<script type="module" src="/operations.mjs"></script>'
export function automationPage({before,after,ending}){
 const close=ending('Which task would you <em>hand off?</em>','Tell us where the work repeats. We’ll check which tools can connect and agree on the steps that need your approval before quoting the work.',quote,'Discuss my workflow',true)
 return {cls:'servicePage op-page',service:'operations',title:'Workflow Automation & Integrations | RelevAInt',
  description:'Connect your business tools, cut repeat data entry and keep important decisions with your team. Try a sample workflow and estimate how much time you could save.',
  pic:'/media/follow-through.webp',
  html:`${before}<main id="main">${autoHero}${workflow}${capacity}${proof}${close}</main>${filmDialog}${after}${script}`}
}

const proof=`<section class="op-fold op-milk paper op-proof" ${flow}>
  <div class="wrap op-pair">
    <div>
      <span class="k">Inside RelevAInt OS</span>
      <h2>Who approves <em>the final version?</em></h2>
      <p>A project can start with an email, voice note or link. In our own business, RelevAInt OS turns that request into a proposed job and keeps the drafts together. A person reviews the work and decides what’s ready.</p>
      <a class="line" href="/work/relevaint-os">See the approval process</a>
    </div>
    <div class="op-work">
      <img src="/media/sector1.webp" alt="Two colleagues reviewing a project together" loading="lazy">
      <div class="op-note"><span>Sample project</span><strong>Spring campaign</strong><span>${icon('hold')} Draft 3 · Awaiting approval</span></div>
    </div>
  </div>
</section>`

const consultHero=`<section class="op-hero op-consult" ${flow}>
  <div class="wrap">
    <div class="op-start">
      <span class="k teal">Business consulting &amp; AI training</span>
      <h1>What’s worth <em>fixing first?</em></h1>
      <p>Before you buy software or spend hours training your team, find out what’s slowing them down. Work with Clay to decide what to change and how to put it into practice.</p>
      <div class="actions"><a href="#overview" class="btn">Find the right help ${icon('arrow')}</a><a class="line" id="pricing" href="/pricing#consulting">See pricing</a></div>
    </div>
    <div class="op-portrait">
      <img src="/media/clay.webp" alt="Clay Mallory, founder of RelevAInt" fetchpriority="high" width="1071" height="1468">
      <div class="op-id"><strong>Clay Mallory</strong><span>16 years in sales and operations</span></div>
    </div>
  </div>
</section>`

const questions=[
  {need:'Should we switch software?',label:'Hourly consulting',title:'Check what you already own.',
   example:'Your team wants a new CRM because leads keep slipping through. Can your current one assign each inquiry and flag overdue replies?',
   takeaway:'A recommendation on what to keep, change or replace, with the reasons behind it.',
   id:'hourly',cta:'Discuss a decision'},
  {need:'Why does work keep piling up?',label:'Process review',title:'Find the step that holds up the rest.',
   example:'An invoice takes days to send. Follow a recent job from completion to billing. Is the delay a missing signature, an unclear handoff or the software?',
   takeaway:'A map of one workflow, where it stalls and which fixes to try first.',
   id:'review',cta:'Discuss a process review'},
  {need:'How could our team use AI?',label:'Team AI workshop',title:'Practice with work your team already does.',
   example:'Turn rough notes into a customer reply. Learn how to give AI clear instructions and catch mistakes before anything goes out.',
   takeaway:'A hands-on workshop, a reusable team playbook and a follow-up session.',
   id:'workshop',cta:'Plan a workshop'},
  {need:'Who can help us follow through?',label:'Ongoing partnership',title:'Keep the changes moving.',
   example:'A new process works for one person, but the rest of the team still takes the old route. Review real examples together and adjust the steps that keep getting skipped.',
   takeaway:'Agreed priorities, regular working sessions and a way to check what’s improving.',
   id:'partnership',cta:'Discuss ongoing help'}
]
function matcher(offerLink){
 return `<section class="op-fold op-milk paper" id="overview" ${flow}>
  <div class="wrap op-pair" data-op-select>
    <div>
      <span class="k">Consulting &amp; training options</span>
      <h2>What’s on <em>your mind?</em></h2>
      ${choices(questions.map(q=>q.need),'Choose a business question')}
    </div>
    <div class="op-response" id="op-result" aria-live="polite" aria-atomic="true">
      ${questions.map((q,i)=>`<div data-op-state="${i}"${i?' hidden':''}>
        <span class="k">${q.label}</span>
        <h3>${q.title}</h3><p>${q.example}</p>
        <div class="op-take"><strong>What you leave with</strong><p>${q.takeaway}</p></div>
        ${offerLink(q.id,q.cta)}
      </div>`).join('')}
    </div>
  </div>
 </section>`
}
const practice=`<section class="op-fold op-night" id="workshop" ${flow}>
 <div class="wrap op-pair">
  <div>
    <span class="k teal">Try a workshop exercise</span>
    <h2>Would you send <em>this reply?</em></h2>
    <p>Your team asked AI to draft a customer email from a phone call. Read the notes, then check the draft.</p>
    <a href="/contact?service=operations&amp;offer=workshop" class="line">Ask about team training</a>
  </div>
  <div class="op-exercise">
    <div class="op-notes">
      <span>${icon('order')} Call notes</span>
      <p>Jordan wants a Friday installation. Crew availability pending. Confirm access to the backyard.</p>
    </div>
    <div class="op-draft">
      <span>${icon('message')} AI draft</span>
      <p>Hi Jordan, <mark>we’ve booked your installation for Friday.</mark> Will the crew have access to your backyard?</p>
      <div id="op-reviewed" hidden>
        <strong>Friday is a request. The crew hasn’t confirmed.</strong>
        <p><b>Revised reply</b>Hi Jordan, I’ll check if our crew is free Friday and get back to you. Will they have access to your backyard?</p>
        <small>Team rule · Check dates, prices and promises against the source before sending.</small>
      </div>
      <button type="button" data-op-check aria-controls="op-reviewed" aria-expanded="false"><span>Check the draft</span>${icon('arrow')}</button>
    </div>
  </div>
 </div>
</section>`
export function consultingPage({before,after,ending,inquiry,offerLink}){
 const intro=inquiry('consultation','other','Introductory consultation · Free 30-minute call')
 const close=ending('Let’s talk through <em>one decision.</em>','Bring a question about sales, operations or AI to a free 30-minute call with Clay.',intro,'Ask Clay a question',true)
 const bridge=`<div class="op-bridge" id="automation"><div class="wrap"><span>Already know which task keeps repeating?</span><a class="line" href="/services/automation">Explore workflow automation</a></div></div>`
 return {cls:'servicePage op-page',service:'operations',title:'Business Consulting & Team AI Training | RelevAInt',
  description:'Decide whether to switch software, improve a process or train your team to use AI. Try a sample workshop exercise and compare the help available.',
  pic:'/media/clay.webp',
  html:`${before}<main id="main">${consultHero}${matcher(offerLink)}${practice}${bridge}${close}</main>${after}${script}`}
}
