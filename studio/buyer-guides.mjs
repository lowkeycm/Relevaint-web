
const icons={
 search:'M21 21l-6-6M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
 proof:'M3 5h18v15H3zM3 16l5-5 4 4 2-2 7 6M16 9h.01',
 send:'M22 2 2 10l8 4 4 8 8-20ZM10 14 22 2',
 job:'M9 5H5v17h14V5h-4M9 3h6v4H9zM8 14l3 3 5-6',
 note:'M21 15a3 3 0 0 1-3 3h-8l-6 4V7a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3zM8 9h9m-9 4h6',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
 team:'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M13 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M17 4q6 3 0 7m1 4q4 1 3 6',
 path:'M5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 1 0 0 5Zm0 0v7q0 4 4 4h6m0 0-3-3m3 3-3 3M10 6h6q3 0 3 3v5m0 0 3-3m-3 3-3-3',
 spark:'M10 3 12.5 10 20 12.5 12.5 15 10 22 7.5 15 1 12.5 7.5 10ZM19 2v6m-3-3h6',
 phone:'M5 3h4l2 5-3 2a16 16 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z',
 cross:'M6 6l12 12M6 18 18 6',
 check:'M4 12l5 5L20 6',arrow:'M4 12h16m-6-6 6 6-6 6'
}
const icon=key=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`
const stage=(kind,body,id='')=>`<section class="guideBlock ${kind}" ${id?`id="${id}"`:''} data-sc-act="flow"><div class="wrap">${body}</div></section>`
const heading=(label,title)=>`<div class="guideTitle"><span class="k">${label}</span><h2>${title}</h2></div>`
const pathSteps=steps=>`<ol class="pathSteps">${steps.map(([symbol,title,copy])=>`<li><span class="stepIcon">${icon(symbol)}</span><h3>${title}</h3><p>${copy}</p></li>`).join('')}</ol>`
const compare=(cols,rows)=>`<table class="decision"><thead><tr>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map(([k,...vals])=>`<tr><th scope="row">${k}</th>${vals.map((v,i)=>`<td><span class="cellKey" aria-hidden="true">${cols[i+1]}</span>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`
const stepsList=items=>`<ol class="stepList">${items.map(([name,desc],i)=>`<li><span aria-hidden="true">0${i+1}</span><div><h3>${name}</h3><p>${desc}</p></div></li>`).join('')}</ol>`
const inlineLink=(to,label)=>`<a class="guideLink" href="${to}">${label}${icon('arrow')}</a>`
const jump=(to,label)=>`<div class="guideJump">${inlineLink(to,label)}</div>`
const plates=cards=>`<div class="filmStrip">${cards.map(([pic,topic,title,desc,to,label])=>`<article>
  <div class="filmStill"><img loading="lazy" class="rise" alt="" src="/media/${pic}"></div>
  <span class="k">${topic}</span><h3>${title}</h3><p>${desc}</p>${to?inlineLink(to,label):''}</article>`).join('')}</div>`

// A comparison on wide screens and a short list of additions per package on phones.
// Each item is listed once, under the first package that includes it.
function websitePackages(sites) {
  const price = site => `<a href="/pricing#${site.id}" class="guideLink" aria-label="See pricing for the ${site.name}">See pricing ${icon('arrow')}</a>`
  const included = `<span class="included" role="img" aria-label="Included">${icon('check')}</span>`
  const missing = '<span class="excluded" role="img" aria-label="Not included">–</span>'
  const rows = sites.flatMap((site, first) => site.features.map(feature =>
    `<tr><th scope="row">${feature}</th>${sites.map((_,i)=>`<td>${i >= first ? included : missing}</td>`).join('')}</tr>`
  ))
  return `<div class="packageHeading"><h2>Compare <em>website packages</em></h2>
      <span id="care">${inlineLink('/pricing#websites','Compare all prices')}</span>
    </div>
    <table class="packageTable" aria-label="Website packages and included features">
      <thead><tr><th scope="col">What’s included</th>${sites.map(s=>`<th scope="col"><span>${s.name}</span><p>${s.audience}</p></th>`).join('')}</tr></thead>
      <tbody>
        <tr><th scope="row">Pages included</th>${sites.map(s=>`<td>Up to ${s.pages}</td>`).join('')}</tr>
        ${rows.join('')}
      </tbody>
      <tfoot><tr><th scope="row">One-time or monthly</th>${sites.map(s=>`<td>${price(s)}</td>`).join('')}</tr></tfoot>
    </table>
    <div class="packageList">${sites.map((s,i)=>`<article>
      <h3>${s.name}</h3><p>${s.audience}</p>
      <strong>Up to ${s.pages} pages</strong>
      <ul>
        ${i ? `<li>${icon('check')}Everything in the ${sites[i-1].name}</li>` : ''}
        ${s.features.map(feature=>`<li>${icon('check')}${feature}</li>`).join('')}
      </ul>
      ${price(s)}
    </article>`).join('')}</div>`
}


// Compare two concrete examples. The check means the page supports the action,
// not that a search ranking, inquiry or sale is guaranteed.
function websiteGoals(sites) {
  const groups = [
    ['presence', [
      ['spark', 'Look professional', true],
      ['proof', 'Show what the price covers', false],
      ['phone', 'Let visitors call in one tap', false]
    ]],
    ['visibility', [
      ['search', 'Get found by service and town', false],
      ['team', 'Send leads to your CRM', false]
    ]],
    ['intake', [
      ['job', 'Get detailed quote requests', false],
      ['path', 'Route leads to the right person', false]
    ]]
  ]
  const mark = yes => `<span class="goalMark" role="img" aria-label="${yes?'Yes':'No'}">${icon(yes?'check':'cross')}</span>`
  const rows = groups.map(([id,goals])=>{
    const site = sites.find(s=>s.id===id)
    const label = site.name.replace(/ Website$/,'')
    return `<tbody>${goals.map(([symbol,goal,basic],i)=>`<tr>
      <th scope="row"><span>${icon(symbol)}${goal}</span></th>
      <td>${mark(basic)}</td><td>${mark(true)}</td>
      ${i===0?`<td class="firstPlan" rowspan="${goals.length}"><a href="/pricing#${site.id}" aria-label="See pricing for the ${site.name}">${label}${icon('arrow')}</a></td>`:''}
    </tr>`).join('')}</tbody>`
  }).join('')
  return `<div class="goalShowcase">
    <div class="goalHeadline"><h2 id="goalTitle">Which site <em>gets the call?</em></h2>
      ${inlineLink('#options','Compare packages')}
    </div>
    <div class="paintSites" role="img" aria-label="Two sample websites for the same painter. The basic site lists services. The RelevAInt site shows the town, what the job includes and how to call or request a quote.">
      <div class="paintDemo paintBasic">
        <div class="paintBar"><i></i><b>Oak Hill Painting</b></div>
        <div class="paintBody">
          <img src="/media/house0.webp" loading="lazy" alt="">
          <span>Our services</span><small>Interior &amp; exterior painting</small>
        </div>
      </div>
      <div class="paintDemo paintFull">
        <div class="paintBar"><i></i><b>Oak Hill Painting</b><span>${icon('phone')}Call</span></div>
        <div class="paintBody">
          <img src="/media/house1.webp" loading="lazy" alt="">
          <small>Pottstown, PA</small><span>Exterior painting</span>
          <small>Prep · Primer · Two coats</small>
          <b>Request a quote ${icon('arrow')}</b>
        </div>
      </div>
    </div>
  </div>
  <table class="goalMatrix" aria-labelledby="goalTitle">
    <thead><tr><th scope="col">Your goal</th><th scope="col">Basic site</th><th scope="col">RelevAInt</th><th scope="col">Starting package</th></tr></thead>
    ${rows}
  </table>`
}


export function websiteGuide(sites){
  return stage('paper webRoute',
    heading('From a search to a sale','How does a search <em>turn into a call?</em>')+
    pathSteps([
      ['search','Get found','A homeowner searches for an exterior painter nearby. A page about local painting jobs gives them a way to find you.'],
      ['proof','Get understood','Photos of scraping, repairs and primer show why your quote might be higher.'],
      ['send','Get chosen','They like your work. A button beside the photos lets them request an estimate from their phone.']
    ]),'pages')+
    stage('ribbon webCompare',websiteGoals(sites),'lead-capture')+
    stage('paper detailProof',`<div class="casePair"><div>${heading('Client website · Total Detailing','From “How much?” <em>to a specific job.</em>')}
        <a class="caseScreen" href="/work/total-detailing"><img src="/media/total-project.jpg" width="1353" height="929" loading="lazy" alt="Total Detailing website with Services and Get a Quote highlighted. See the client project."><span class="screenPin pinServices" aria-hidden="true">01</span><span class="screenPin pinQuote" aria-hidden="true">02</span></a>
      </div><div>${stepsList([
        ['Find the service','A driver looking for paint protection can compare coverage options.'],
        ['Request a quote','The driver can tell the shop which car they own and what they want covered.'],
        ['Call back prepared','The shop has the vehicle and service on file. The first call can cover options and price.']
      ])}${inlineLink('/work/total-detailing','See the client project')}</div></div>`)+
    stage('ribbon webFit',websitePackages(sites),'options')
}
export function videoGuide({urls,sixWords,series}){
  return stage('paper videoChoices',heading('Produced by RTV AI Studios','What should someone <em>do after watching?</em>')+
    plates([
      ['auto3.webp','Animated Promo/Explainer','Understand the difference','Show which panels each protection package covers before a driver compares prices.',urls.promo,'See animated videos'],
      ['house2.webp','Cinematic commercial','Picture the result','Take a homeowner from a dark walkway to guests arriving under the lights.',urls.film,'Explore commercials'],
      ['studio.webp','Monthly content','Keep your business in mind','Answer four customer questions and show your service in action in two commercials each month.',urls.monthly,'See a sample month']
    ])+jump('/pricing#video','Compare video prices'),'overview')+sixWords+series
}
export function automationGuide(){
  return stage('paper handoff',heading('Example · Outdoor lighting','One address. <em>Three places it needs to go.</em>')+
    pathSteps([
      ['note','Estimate request','The homeowner enters the address, photos and timing once.'],
      ['job','Customer record','The request creates a task for the estimator. Missing details get flagged for review.'],
      ['team','Crew work order','After approval, the crew gets the same address and the work the customer accepted.']
    ]),'overview')+
    stage('ribbon',`<div class="casePair"><div>${heading('Where the handoff happens','What still needs <em>a person?</em>')}
      ${inlineLink('/experience/projects','Try the lighting estimate')}</div>
      <div class="roles"><div>${icon('path')}<h3>Software handles the repeat work</h3><p>Copy the details, route the request and prepare the work order.</p></div>
      <div>${icon('team')}<h3>Your team makes the decisions</h3><p>Check unusual requests, set the price and approve what goes to the crew.</p></div></div></div>`)
}
export function followGuide(){
  return stage('paper replyStory',`<div class="casePair">
    <div>${heading('Example · An open estimate','The price was fine. <em>The timing wasn’t clear.</em>')}
    <p>A homeowner needs lights installed before a party. A generic reminder leaves the one real question unanswered.</p>
    ${inlineLink('/services/creative#six-words','Watch the film about a missed sale')}</div>
    <div class="exchange"><span class="k">A follow-up that uses the estimate</span>
      <blockquote>“Are you still hoping to have the patio lights up before your party?”</blockquote>
      <blockquote>“Yes. Could the crew come before Friday?”</blockquote>
      <div>${icon('check')}<span><strong>Reminders stop.</strong> The salesperson gets the reply and checks availability before promising a date.</span></div></div>
    </div>`,'overview')+
    stage('ribbon',heading('From quote to reply','Every open quote has <em>a next step.</em>')+
      pathSteps([['job','Quote sent','Assign the person responsible and set a follow-up date.'],['clock','No reply yet','Send a relevant question or remind the salesperson to call.'],['note','Customer responds','Pause automatic messages and hand the conversation to the owner.']])+
      jump('/experience/projects','Try the lighting estimate'))
}
export function crmGuide(){
  return stage('paper recordStory',`<div class="casePair">
    <div>${heading('Customer relationship management','Anyone can pick up <em>the next call.</em>')}<p>When the person who sent the estimate is out, the customer shouldn’t have to start over. A CRM keeps the request, conversation and next step together.</p>
      ${inlineLink('/work/heritage-coach','See how Heritage Coach handles inquiries')}</div>
    <div class="jobSheet"><span class="k">Example customer record</span><h3>Driveway lighting</h3>
      <dl><div><dt>Requested</dt><dd>Front walk and driveway</dd></div><div><dt>Last conversation</dt><dd>Estimate sent Tuesday</dd></div>
      <div><dt>Open question</dt><dd>Can installation happen before Friday?</dd></div><div><dt>Assigned to</dt><dd>Jordan · Sales</dd></div>
      <div><dt>Next step</dt><dd>Check the crew calendar and call back</dd></div></dl></div></div>`,'overview')+
    stage('ribbon',heading('A working sales pipeline','What could slip <em>through the cracks?</em>')+
      compare(['What to check','What can go wrong','What your team sees'],[
        ['New inquiries','Two people assume the other replied.','One person assigned to each request.'],
        ['Open estimates','A quote sits in an inbox.','A follow-up date and the last conversation.'],
        ['Overdue calls','You have to ask everyone for an update.','One list of the calls that need attention.']
      ])+jump('/experience/appointments','Follow a booking from the customer’s side'))
}
export function consultingGuide(){
  return stage('paper',heading('Choose the help you need','What do you need <em>to decide or fix?</em>')+
    compare(['Your situation','Best fit','What you take away'],[
      ['“Should I change software?”','Consulting','A decision based on what your tools can already do and what switching would cost.'],
      ['“Why do estimates take days?”','Process review','A list of the delays in one workflow and which fixes to tackle first.'],
      ['“How can my staff use AI?”','Team workshop','Hands-on practice with a task your team does, a reusable guide and a follow-up session.'],
      ['“Who can help put this into practice?”','Ongoing partnership','Agreed priorities and regular help carrying them out.']
    ])+jump('/pricing#consulting','Compare consulting and workshop prices'),'overview')+
    stage('ribbon',heading('Example · A slow estimate','Does the team need <em>a new tool or a better handoff?</em>')+
    pathSteps([['search','Find the delay','An estimator spends the morning chasing missing site photos.'],['job','Change the request','Ask for the photos when the job first comes in.'],['clock','Check the result','Compare the time from inquiry to estimate on the next few jobs.']])+
    jump('/services/automation','See which steps you can automate'),'automation')
}

export function formatGuide(format) {
  if(format==='promo') return stage('paper',heading('Animated Promo/Explainer','What keeps coming up <em>on the phone?</em>')+
    compare(['Customer question','What the video shows','Where to use it'],[
      ['“What’s included?”','The parts of the job, labeled on your photos.','Alongside the estimate'],
      ['“What’s the difference?”','Two options side by side.','On your service page'],
      ['“How do I get the offer?”','The deadline and the next step.','In an ad or email']
    ])+jump('/pricing#animated','See animated video prices'),'overview')
  if(format==='commercial') return stage('paper',heading('Planning your commercial','Choose the story <em>your buyers recognize.</em>')+
    plates([['house0.webp','A familiar problem','A skit','A guest misses a step on a dark path. The homeowner finally understands the need for better lighting.'],
      ['house2.webp','The result','A product story','Show the same home before and after dark. Let buyers see what would change at their place.'],
      ['studio.webp','A common objection','A spokesperson','Answer the question that holds up a sale. Use an RTV character, an original cast or a recurring brand character.']])+
    jump('/pricing#commercials','Compare commercial prices'),'overview')
  return stage('paper',heading('Sample month · Outdoor lighting','Six videos from <em>one installation.</em>')+
    `<div class="calendarStrip" id="example">${['Daytime roofline','Changing colors','Installation day','Getting an estimate','A backyard dinner','The first holiday lights'].map((title,i)=>`<div><span>0${i+1} &nbsp; / &nbsp; ${i<4?'Animated':'Commercial'}</span><h3>${title}</h3></div>`).join('')}</div>
    <p class="scopeNote">Up to 30 seconds each. RTV AI Studios handles planning, scripts and production. Your team handles posting and ad placement.</p>`+
    jump('/pricing#monthly','See monthly pricing'),'overview')
}

export function specialtyGuide(system){
  if(system) return stage('paper',heading('One order across three steps','Keep the promise <em>from the ad.</em>')+
    pathSteps([['proof','The offer matches','The ad opens the exact product or package the shopper saw.'],['job','The choices stay','The options they picked carry over to the order.'],['note','The right email goes out','A completed purchase stops checkout reminders and starts confirmation.']])+
    jump('/work/your-song','See the Your Song purchase flow'),'overview')
  return stage('paper',heading('Example · Quoting a job','Can your team trust <em>the number?</em>')+
    compare(['Before rollout','What to check','Why it matters'],[
      ['Pricing rules','Minimums, labor, materials and travel','The estimate reflects how you charge.'],
      ['Real jobs','Compare estimates against past quotes.','You can spot a mismatch before a customer does.'],
      ['Exceptions','Flag unusual work for a person to review.','Your team decides what can go out.']
    ])+jump('/work/relevaint-os','See a working example of custom software'),'overview')
}
