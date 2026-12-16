const film = '/media/six-words.mp4'
const play = '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M6 3.8q0-1.4 1.4-.6l13.1 8q1.2.8 0 1.6l-13.1 8Q6 21.6 6 20.2z"/></svg>'
const hero = `<section class="sf-hero" data-sc-act="flow">
  <img class="sf-night" src="/media/house2.webp" alt="" fetchpriority="high">
  <div class="wrap">
    <div class="sf-intro">
      <span class="k teal">Sales Process &amp; Lead Management</span>
      <h1>What if your next sale is already <em>in your inbox?</em></h1>
      <p>Turn more inquiries into sales. We set up your CRM and train your team so everyone knows who’s following up, when and why.</p>
      <div class="actions">
        <a href="#customer-journey" class="btn">Follow a customer</a>
        <a href="#calculator" class="line">Revenue calculator</a>
        <a href="${film}" data-sf-play aria-haspopup="dialog" class="line">${play} Watch Six Words</a>
      </div>
    </div>
    <a href="${film}" class="sf-stage" data-sf-play aria-haspopup="dialog" aria-label="Play Six Words, a one-minute example about a holiday lighting estimate">
      <span class="sf-device">
        <span class="sf-screen"><span class="sf-play">${play}</span>
          <span class="sf-title">Six Words <span>01:00</span></span>
        </span>
      </span>
      <span class="sf-message"><span>From Six Words <span>now</span></span>Sorry. We went with someone else.</span>
    </a>
  </div>
</section>`
const dialog = `<dialog class="sf-film vp-dialog" aria-label="Six Words">
  <div><span>Six Words</span><button type="button" aria-label="Close film">Close <span aria-hidden="true">×</span></button></div>
  <video playsinline controls preload="none" poster="/media/six-words.webp" src="${film}" aria-label="Six Words">
    <track kind="captions" srclang="en" label="English" src="/media/six-words.vtt" default>
  </video>
</dialog>`

// Each stage pairs what the buyer sees with the team's corresponding CRM task.
// The same four controls work across the stories, including a planned pause.
const stages=['Inquiry','First reply','Follow-up','Outcome']
const examples=[
  {
    label:'They got distracted',business:'Fitness studio',name:'Mia',
    story:[
      {
        time:'Fri · 9:00 am',customer:'Can I try Saturday’s yoga class?',team:'Thanks, Mia. Sam will text you shortly.',auto:true,
        risk:'Two people see the message. Each assumes the other will reply.',
        owner:'Sam',status:'New inquiry',next:'Check Saturday’s openings and reply by 9:15.'
      },
      {
        time:'Fri · 9:06 am',team:'There’s room at 9. Want the signup link?',customer:'Yes, please!',
        risk:'Sending the link can look like a booking. Mia still has to sign up.',
        owner:'Sam',status:'Link sent',next:'Check at noon whether Mia finished signing up.'
      },
      {
        time:'Fri · 12:00 pm',team:'Still up for Saturday? You can pick up where you left off.',auto:true,customer:'Perfect. My phone rang halfway through!',
        risk:'A link to the homepage makes Mia start over.',
        owner:'Sam',status:'Signup resumed',next:'Pause reminders on reply. Watch for her booking.'
      },
      {
        customerFirst:true,time:'Fri · 12:03 pm',customer:'Done. See you Saturday!',team:'You’re all set for 9. We’ll have a mat for you.',
        risk:'An old reminder could make Mia think her booking failed.',
        owner:'Sam',status:'Class booked',next:'Stop signup messages. Add Mia to Saturday’s class.'
      }
    ]
  },
  {
    label:'They have a question',business:'Online shop',name:'Devon',
    story:[
      {
        time:'Tue · 1:10 pm',customer:'I like the tote and the backpack. Can you help me choose?',team:'Of course. I’m Jo. What do you carry most days?',
        risk:'A product link alone leaves Devon comparing the same two bags.',
        owner:'Jo',status:'New chat',next:'Save both bags in Devon’s record. Check the reply by 1:15.'
      },
      {
        customerFirst:true,time:'Tue · 1:12 pm',customer:'A 15-inch laptop. Will it fit in both?',team:'Let me check with Alex in the shop.',
        risk:'Devon has to repeat the question if Jo hands off a blank record.',
        owner:'Alex',status:'Handed to Alex',next:'Check both bags for a 15-inch laptop. Reply by 1:20.'
      },
      {
        time:'Tue · 1:16 pm',team:'The tote fits a 15-inch laptop. The backpack only fits up to 13.',customer:'That settles it. Is the tote available in black?',
        risk:'An automatic checkout reminder would miss the new question.',
        owner:'Alex',status:'Question answered',next:'Keep reminders off. Check stock and send the black tote link.'
      },
      {
        time:'Tue · 1:20 pm',team:'It is. Here’s the black tote.',customer:'Just ordered it. Thanks for checking!',
        risk:'If the order stays separate, the team may follow up on a sale it already won.',
        owner:'Alex',status:'Order placed',next:'Connect the order to the chat and close the inquiry.'
      }
    ]
  },
  {
    label:'They need more time',business:'Real estate',name:'Nina',
    story:[
      {
        time:'Jan 8 · 10:00 am',customer:'Can you send me two-bedroom homes near the train?',team:'Thanks, Nina. Lee will call you this morning.',auto:true,
        risk:'The request sits in a shared inbox with no deadline to call.',
        owner:'Lee',status:'New inquiry',next:'Call by 11. Confirm the train stop and move-in date.'
      },
      {
        time:'Jan 8 · 10:25 am',team:'Would you like to tour the homes near the station?',customer:'We’re interested, but our lease runs through June.',
        risk:'Pushing for a tour now could drive an interested buyer away.',
        owner:'Lee',status:'Waiting to move',next:'Pause tour invites. Ask when Nina wants to hear from you.'
      },
      {
        time:'Jan 8 · 10:28 am',team:'Would fresh listings in April help?',customer:'Yes, please call me April 1.',
        risk:'A promise to call back is easy to forget by spring.',
        owner:'Lee',status:'Follow-up scheduled',next:'Keep reminders off. Call Nina on April 1 with fresh listings.'
      },
      {
        time:'April 1 · 9:30 am',team:'Two homes near the station just came up. Ready for a look?',customer:'Yes! Could we see them on Saturday?',
        risk:'If the agent starts from scratch, Nina has to explain the move again.',
        owner:'Lee',status:'Tour requested',next:'Check Saturday access for both homes and confirm with Nina today.'
      }
    ]
  }
]
const arrow='<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M4 12h16m-7-7 7 7-7 7"/></svg>'
function scene(person,i,item,j){
  const buyer=`<div class="sf-buyer"><span class="sf-sr">${person.name}: </span>${item.customer}</div>`
  const reply=`<div class="sf-reply"><span class="sf-sr">Your team: </span>${item.team}${item.auto?'<small>Automated text</small>':''}</div>`
  return `<div class="sf-case" id="sf-story-${i}-${j}"${i||j?' hidden':''}>
    <span class="sf-sr">${stages[j]}</span>
    <div class="sf-thread">
      <div class="sf-contact"><span aria-hidden="true">${person.name[0]}</span>${person.name} · ${person.business}<small>${item.time}</small></div>
      <div class="sf-texts">${j===0||item.customerFirst?buyer+reply:reply+buyer}</div>
      <div class="sf-risk"><strong>What could go wrong?</strong> ${item.risk}</div>
    </div>
    <div class="sf-task">
      <div><span>CRM · ${item.status}</span><span>Owner <b>${item.owner}</b></span></div>
      <p>${item.next}</p>
    </div>
  </div>`
}
const journey=`<section id="customer-journey" class="sf-example paper" data-sc-act="flow">
  <div class="wrap" id="overview">
    <div>
      <span class="k">Interactive customer journey</span>
      <h2>What happens after <em>“I’m interested”?</em></h2>
      <p>Choose an example. See how each reply changes the customer record in your CRM.</p>
      <noscript>For example, a buyer asks to wait until April. The team pauses automatic messages and assigns a call for April 1.</noscript>
      <div class="sf-choices" role="group" aria-label="Choose a customer situation">
        ${examples.map((item,i)=>`<button type="button" aria-controls="exchange" aria-pressed="${i===0}" data-sf-choice="${i}"><span>0${i+1}</span>${item.label}<span>${arrow}</span></button>`).join('')}
      </div>
    </div>
    <div class="sf-walk">
      <div class="sf-track" role="group" aria-label="Jump to a step">
        ${stages.map((stage,j)=>`<button type="button" data-sf-stage="${j}" aria-controls="exchange"${j?'':' aria-current="step"'}><span>${j+1}</span>${stage}</button>`).join('')}
      </div>
      <div id="exchange" aria-live="polite" aria-atomic="true">
        ${examples.map((person,i)=>person.story.map((item,j)=>scene(person,i,item,j)).join('')).join('')}
      </div>
      <div class="sf-pager">
        <button type="button" data-sf-prev aria-controls="exchange" disabled>${arrow} Back</button>
        <span>Step <span data-sf-count>1 of ${stages.length}</span></span>
        <button type="button" data-sf-next aria-controls="exchange"><span>Next step</span> ${arrow}</button>
      </div>
    </div>
  </div>
</section>`


function field(key,label,value,error,unit=''){
  const step=key==='extra'
  return `<div class="sf-field">
    <label for="sf-${key}">${label}</label>
    <div class="sf-entry">
      ${step?'<button type="button" data-sf-step="-1" aria-label="One fewer sale">−</button>':''}
      ${unit==='$'?'<span>$</span>':''}
      <input id="sf-${key}" data-sf-input="${key}" inputmode="${step||key==='inquiries'?'numeric':'decimal'}" autocomplete="off" value="${value}" aria-describedby="sf-${key}-error">
      ${unit==='%'?'<span>%</span>':''}
      ${step?'<button type="button" data-sf-step="1" aria-label="One more sale">+</button>':''}
    </div>
    <small id="sf-${key}-error" hidden>${error}</small>
  </div>`
}
const calculator=salesSetup=>`<section class="sf-calc" id="calculator" data-sc-act="flow">
  <div class="wrap">
    <span class="k teal">Sales calculator</span>
    <h2>Same inquiries. <em>What if more people bought?</em></h2>
    <div class="sf-model" hidden>
      <div class="sf-controls">
        <div class="sf-caption"><span>Try your numbers</span><button type="button" id="sf-reset">Reset example</button></div>
        ${field('inquiries','Inquiries per month','40','Enter a whole number from 0 to 999,999.')}
        ${field('rate','Close rate today','25','Use 0 to 100 with up to two decimal places.','%')}
        ${field('value','Average sale','2,500','Use a dollar amount up to 9,999,999.99.','$')}
        ${field('extra','Extra sales per month','2','Enter a whole number from 0 to 999,999.')}
        <p class="sf-note" role="status" id="sf-limit"></p>
      </div>
      <div class="sf-result" aria-live="polite" aria-atomic="true">
        <p id="sf-incomplete" hidden>Check the highlighted fields to see your estimate.</p>
        <div id="sf-estimate">
          <div class="sf-caption">Extra revenue per month</div>
          <strong id="sf-month"></strong>
          <div id="sf-formula"></div>
          <div class="sf-annual"><b id="sf-year"></b> over 12 months at that pace</div>
          <div class="sf-rate">Today <span id="sf-now"></span></div>
          <div class="sf-bar"><div id="sf-base"></div></div>
          <div class="sf-rate">With extra sales <span id="sf-then"></span></div>
          <div class="sf-bar"><div id="sf-potential"></div></div>
        </div>
      </div>
    </div>
    <p class="sf-note">This example shows extra revenue before costs. Your numbers stay on this device.</p>
    <a class="line sf-discuss" href="${salesSetup}">Discuss my sales process</a>
    <noscript>Multiply the extra sales you could close each month by your average sale. Multiply that amount by 12 for a full year.</noscript>
  </div>
</section>`

const setup=`<section class="sf-setup paper" id="client" data-sc-act="flow">
  <div class="wrap">
    <div class="sf-plan">
      <span class="k">Three ways to work together</span>
      <h2>Where do you <em>need help?</em></h2>
      <ol>
        <li><h3>Sales Process Assessment</h3><p>Trace recent leads from first contact to decision. Get a one-time review of where sales stalled and what to fix first.</p></li>
        <li><h3>Sales System Implementation</h3><p>Set up your CRM with assignments, reply deadlines and automatic follow-ups. Train your team to handle replies and handoffs with a shared playbook.</p></li>
        <li><h3>Fractional Sales Operations</h3><p>Each month, we lead pipeline reviews, track response times and close rates, and coach your team on stalled deals. You manage the team and close the sales.</p></li>
      </ol>
    </div>
    <div class="sf-project">
      <div class="sf-work">
        <img loading="lazy" src="/media/total-project.jpg" alt="Total Detailing’s paint protection website" width="1353" height="929">
        <div class="sf-record" aria-hidden="true"><span>Customer inquiry</span><strong>Paint protection film</strong><span>Vehicle details attached</span></div>
      </div>
      <h3>Inside Total Detailing</h3>
      <p>The customer’s vehicle and selected panels go straight into the shop’s CRM. Anyone who picks up the inquiry can see what the driver wants protected.</p>
      <a href="/work/total-detailing" class="line">See the project</a>
    </div>
  </div>
</section>`


export function salesProcessPage({before,after,ending,salesSetup}){
  const closing=ending('Turn more interest <em>into sales.</em>','Let’s look at where your leads stall and what would help your team close more sales. Pricing is by quote.',salesSetup,'Discuss my sales process',true)
  return {
    cls:'servicePage sf-page',service:'sales',title:'Sales Process & Lead Management | RelevAInt',
    description:'Follow a customer from inquiry to decision. Explore sales process reviews, CRM setup, team training and fractional sales operations for your business.',
    pic:'/media/house2.webp',
    html:`${before}<main id="main">${hero}${journey}${calculator(salesSetup)}${setup}${closing}</main>${dialog}${after}<script type="module" src="/sales-follow-up.mjs"></script>`
  }
}
