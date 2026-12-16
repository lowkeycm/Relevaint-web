const film = '/media/six-words.mp4'
const play = '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M6 3.8q0-1.4 1.4-.6l13.1 8q1.2.8 0 1.6l-13.1 8Q6 21.6 6 20.2z"/></svg>'
const hero = `<section class="sf-hero" data-sc-act="flow">
  <img class="sf-night" src="/media/house2.webp" alt="" fetchpriority="high">
  <div class="wrap">
    <div class="sf-intro">
      <span class="k teal">Sales follow-up</span>
      <h1>What if your next sale is already <em>in your inbox?</em></h1>
      <p>You send the quote. A personal follow-up goes out if they go quiet. When they reply, your team takes over.</p>
      <div class="actions">
        <a href="#calculator" class="btn">Try the calculator</a>
        <a href="${film}" data-sf-play aria-haspopup="dialog" class="line">${play} Watch Six Words</a>
      </div>
    </div>
    <a href="${film}" class="sf-stage" data-sf-play aria-haspopup="dialog" aria-label="Play Six Words, a one-minute film about sales follow-up">
      <span class="sf-device">
        <span class="sf-screen"><span class="sf-play">${play}</span>
          <span class="sf-title">Six Words <span>01:00</span></span>
        </span>
      </span>
      <span class="sf-message"><span>Homeowner <span>now</span></span>Sorry. We went with someone else.</span>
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
  {label:'No follow-up',body:'The estimate sits in their inbox. You’re both waiting for the other person to call.',
    lines:['Here’s your quote for the lights.'],status:'No reply',date:'?',caption:'No next step'},
  {label:'A generic reminder',body:'They already have the quote. Asking whether they saw it leaves the timing question unanswered.',
    lines:['Just checking in. Did you see the quote?','Yes, thanks.'],status:'Quote received',date:'?',caption:'Timing unclear'},
  {label:'A personal follow-up',body:'The customer replies, so reminders stop. Your team checks the schedule before offering a date.',
    lines:['Still hoping to have your lights up by the holidays?','Yes! Can you fit us in before Christmas?','We have December 18 open. Does that work?','Sounds great. Let’s get it booked.'],status:'Installation booked',date:'18',caption:'Confirmed'}
]
const conversation = `<section id="overview" class="sf-example paper" data-sc-act="flow">
  <div class="wrap">
    <div>
      <span class="k">Example · A holiday lighting quote</span>
      <h2>Same quote. <em>Three approaches.</em></h2>
      <div class="sf-choices" role="group" aria-label="Compare follow-up approaches">
        ${examples.map((item,i)=>`<button type="button" aria-controls="exchange" aria-pressed="${i===2}" data-sf-choice="${i}"><span>0${i+1}</span>${item.label}<span aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M4 12h16m-7-7 7 7-7 7"/></svg></span></button>`).join('')}
      </div>
    </div>
    <div id="exchange" aria-live="polite" aria-atomic="true">
      ${examples.map((item,i)=>`<div class="sf-case"${i===2?'':' hidden'}>
        <div class="sf-thread">
          <div class="sf-contact"><span aria-hidden="true">H</span>Homeowner <small>Example</small></div>
          <div class="sf-texts">${item.lines.map((line,j)=>`<div><span class="sf-sr">${j%2?'Homeowner':'You'}: </span>${line}</div>`).join('')}</div>
          <div class="sf-status">${item.status}</div>
          <div class="sf-date" aria-hidden="true"><span>Dec</span>${item.date}<small>${item.caption}</small></div>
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
    <h2>What could a few more <em>sales be worth?</em></h2>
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
    <p class="sf-note">An illustration of gross revenue before costs. Results depend on actual sales. Your numbers stay on this device.</p>
    <a class="line sf-discuss" href="${salesSetup}">Talk through your follow-up</a>
    <noscript>Multiply the extra sales you could close each month by your average sale. Multiply that amount by 12 for a full year.</noscript>
  </div>
</section>`

const setup=`<section class="sf-setup paper" id="client" data-sc-act="flow">
  <div class="wrap">
    <div class="sf-plan">
      <span class="k">What RelevAInt sets up</span>
      <h2>Every open quote <em>has a next step.</em></h2>
      <ol>
        <li><h3>Set the timing</h3><p>You choose how long to wait after an estimate and when to stop following up.</p></li>
        <li><h3>Send a useful question</h3><p>If the buyer goes quiet, a message you’ve approved goes out based on what they asked for.</p></li>
        <li><h3>Get the reply to the right person</h3><p>Reminders stop. The person handling the sale gets the reply with the original request.</p></li>
      </ol>
    </div>
    <div class="sf-project">
      <div class="sf-work">
        <img loading="lazy" src="/media/total-project.jpg" alt="Total Detailing’s paint protection website" width="1353" height="929">
        <div class="sf-record" aria-hidden="true"><span>Quote request</span><strong>Paint protection film</strong><span>Vehicle details attached</span></div>
      </div>
      <h3>A quote at Total Detailing</h3>
      <p>The shop keeps the driver’s vehicle and coverage choices with the quote request. The team can pick up where the driver left off.</p>
      <a href="/work/total-detailing" class="line">See the project</a>
    </div>
  </div>
</section>`


export function followUpPage({before,after,ending,salesSetup}){
  const closing=ending('Where do your quotes <em>go quiet?</em>','Let’s talk through a recent estimate. You’ll get a setup quote based on the tools you use and the follow-up you need.',salesSetup,'Discuss follow-up',true)
  return {
    cls:'servicePage sf-page',service:'sales',title:'Sales follow-up for outstanding estimates | RelevAInt',
    description:'See how a timely follow-up can turn an open quote into a conversation. Estimate the revenue from closing more of the inquiries you already get.',
    pic:'/media/house2.webp',
    html:`${before}<main id="main">${hero}${conversation}${calculator(salesSetup)}${setup}${closing}</main>${dialog}${after}<script type="module" src="/sales-follow-up.mjs"></script>`
  }
}
