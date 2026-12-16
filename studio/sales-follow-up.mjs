const film = '/media/six-words.mp4'
const play = '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M6 3.8q0-1.4 1.4-.6l13.1 8q1.2.8 0 1.6l-13.1 8Q6 21.6 6 20.2z"/></svg>'
const hero = `<section class="sf-hero" data-sc-act="flow">
  <img class="sf-night" src="/media/house2.webp" alt="" fetchpriority="high">
  <div class="wrap">
    <div class="sf-intro">
      <span class="k teal">Sales follow-up</span>
      <h1>What if your next sale is already <em>in your inbox?</em></h1>
      <p>Interested buyers get busy, have questions or need time. We set up automatic follow-ups by email or text. Your team handles replies.</p>
      <div class="actions">
        <a href="#calculator" class="btn">Revenue calculator</a>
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

const examples=[
  {
    label:'They got distracted',business:'Fitness studio',
    lines:['Still up for the Saturday class?','Yes! My phone rang halfway through signing up.','Here’s a link to finish where you left off.','Done. See you Saturday!'],
    status:'Class booked',tag:'Saturday',badge:'9 AM',caption:'Booked',
    body:'They’d already decided. A link back to their registration saves them from starting over.'
  },
  {
    label:'They have a question',business:'Online shop',
    lines:['Still deciding between the two bags?','Yes. Will my 15-inch laptop fit in either one?','It’ll fit in the tote. The backpack holds up to 13 inches.','That helps. I’ll go with the tote.'],
    status:'Question answered',tag:'Tote',badge:'15″',caption:'Fits',
    body:'“Just checking in” leaves the buyer to figure it out. A clear answer helps them choose.'
  },
  {
    label:'They need more time',business:'Real estate',
    lines:['Would you like to tour any of the homes I sent?','I’d love to. Our lease runs through June, though.','Would it help if I sent you fresh listings in April?','Yes, early April would be perfect.'],
    status:'Follow-up scheduled',tag:'April',badge:'01',caption:'Reconnect',
    body:'They told you when they’ll be ready. Pause the reminders and pick things up in April.'
  }
]
const conversation = `<section id="overview" class="sf-example paper" data-sc-act="flow">
  <div class="wrap">
    <div>
      <span class="k">Three conversations</span>
      <h2>Why do interested <em>customers go quiet?</em></h2>
      <div class="sf-choices" role="group" aria-label="Explore reasons customers go quiet">
        ${examples.map((item,i)=>`<button type="button" aria-controls="exchange" aria-pressed="${i===0}" data-sf-choice="${i}"><span>0${i+1}</span>${item.label}<span aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M4 12h16m-7-7 7 7-7 7"/></svg></span></button>`).join('')}
      </div>
    </div>
    <div id="exchange" aria-live="polite" aria-atomic="true">
      ${examples.map((item,i)=>`<div class="sf-case"${i===0?'':' hidden'}>
        <div class="sf-thread">
          <div class="sf-contact"><span aria-hidden="true">${item.business[0]}</span>${item.business} <small>Example</small></div>
          <div class="sf-texts">${item.lines.map((line,j)=>`<div><span class="sf-sr">${j%2?'Customer':'You'}: </span>${line}</div>`).join('')}</div>
          <div class="sf-status">${item.status}</div>
          <div class="sf-date" aria-hidden="true"><span>${item.tag}</span>${item.badge}<small>${item.caption}</small></div>
        </div>
        <p>${item.body}</p>
      </div>`).join('')}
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
    <a class="line sf-discuss" href="${salesSetup}">Talk through your follow-up</a>
    <noscript>Multiply the extra sales you could close each month by your average sale. Multiply that amount by 12 for a full year.</noscript>
  </div>
</section>`

const setup=`<section class="sf-setup paper" id="client" data-sc-act="flow">
  <div class="wrap">
    <div class="sf-plan">
      <span class="k">What RelevAInt sets up</span>
      <h2>Who follows up, <em>and when?</em></h2>
      <ol>
        <li><h3>Pick the right moment</h3><p>Choose what starts a follow-up, from a new inquiry to a date the customer requested.</p></li>
        <li><h3>Make the message personal</h3><p>You approve the emails and texts. Each one picks up where the customer left off.</p></li>
        <li><h3>Hand replies to your team</h3><p>As soon as someone replies, reminders stop. Your team gets the conversation and the details they need.</p></li>
      </ol>
    </div>
    <div class="sf-project">
      <div class="sf-work">
        <img loading="lazy" src="/media/total-project.jpg" alt="Total Detailing’s paint protection website" width="1353" height="929">
        <div class="sf-record" aria-hidden="true"><span>Customer inquiry</span><strong>Paint protection film</strong><span>Vehicle details attached</span></div>
      </div>
      <h3>Inside Total Detailing</h3>
      <p>The shop sees which car the driver owns and which panels they want protected. The team can answer their question without asking for those details again.</p>
      <a href="/work/total-detailing" class="line">See the project</a>
    </div>
  </div>
</section>`


export function followUpPage({before,after,ending,salesSetup}){
  const closing=ending('Turn more interest <em>into sales.</em>','Let’s find the right time and message to pick up the conversation. Pricing depends on the tools you use and the follow-up you need.',salesSetup,'Discuss follow-up',true)
  return {
    cls:'servicePage sf-page',service:'sales',title:'Sales follow-up for interested customers | RelevAInt',
    description:'See how personal follow-up helps customers finish a purchase, get answers or reconnect when they’re ready. Calculate what a few more sales could be worth.',
    pic:'/media/house2.webp',
    html:`${before}<main id="main">${hero}${conversation}${calculator(salesSetup)}${setup}${closing}</main>${dialog}${after}<script type="module" src="/sales-follow-up.mjs"></script>`
  }
}
