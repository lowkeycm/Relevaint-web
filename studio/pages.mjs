// Compile the sales routes alongside the launch pages. Only trusted site content enters the HTML.
import {priceGuide,sites} from './price-guide.mjs'
import base from './content.json' with { type: 'json' }


const shell = base['services/websites'].html
const [before, rest] = shell.split('<main id="main">')
const after = rest.split('</main>')[1]
const book = shell.match(/<button class="book" data-book>.*?<\/button>/s)[0]
const sixWords = base['services/creative'].html.match(/<section class="cinema".*?<\/section>/s)[0].replace('A $4,600 lighting job','A lighting job')
const link = (to, label, style='line') => `<a href="${to}" class="${style}">${label}</a>`
const actions = (...items) => `<div class="actions">${items.join('')}</div>`
const choices = Object.create(null)
const urls = {
  site:'/services/websites', film:'/services/cinematic-commercials',
  promo:'/services/animated-promo-explainer', monthly:'/services/monthly-content',
  consult:'/services/consulting', creative:'/services/creative'
}

// Use the same label for a selected price and the brief. No arbitrary query text enters the form.
function inquiry(id, service, title) {
  if (Object.hasOwn(choices,id) && (choices[id].service!==service || choices[id].title!==title)) throw Error('Conflicting offer '+id)
  choices[id] = { service, title }
  return `/contact?service=${service}&amp;offer=${id}`
}
function panel(title, copy, body, id='overview', extra='') {
  return `<section class="paper sales" id="${id}" data-sc-act="flow"><div class="wrap split">
    <div><h2>${title}</h2><p>${copy}</p>${extra}</div><div>${body}</div>
  </div></section>`
}
const strip = (label, title, body, links, id='example') => `<section class="ribbon sales" id="${id}" data-sc-act="flow"><div class="wrap split">
  <div><span class="k teal">${label}</span><h2>${title}</h2></div>
  <div><p>${body}</p>${actions(...links)}</div></div></section>`
const entry = (title,desc,cta='')=>`<div><h3>${title}</h3><p>${desc}</p>${cta}</div>`
const list = (...items)=>`<div class="rowlist">${items.join('')}</div>`
const ending = (title,copy,href,label) => `<section class="closing" data-sc-act="flow"><div class="wrap"><div>
  <img class="signature" src="/media/mark.webp" alt="" loading="lazy">
  <h2>${title}</h2><p>${copy}</p>${actions(link(href,label,'btn'),book)}
</div></div></section>`
function page({title,description,service='creative',label,headline,opening,image,primary,target,secondary,body}) {
  const pic = '/media/'+image
  const hero = `<section class="editorial" data-sc-act="flow"><div class="wrap">
    <div><span class="k teal">${label}</span><h1>${headline}</h1><p>${opening}</p>
    ${actions(link(target,primary,'btn'),secondary || book)}</div>
    <div class="leadPic"><img class="rise" src="${pic}" alt="" fetchpriority="high"></div>
  </div></section>`
  return {cls:'servicePage',service,title:title+' | RelevAInt',description,pic,
    html:`${before}<main id="main">${hero}${body}</main>${after}`}
}


const pricing={
  cls:'pricePage',service:'',pic:'/media/sector0.webp',title:'Website, video and consulting pricing | RelevAInt',
  description:'Compare one-time and managed websites, video packages, consulting and team training. Find out which services require a custom quote.',
  html:`${before}<main id="main">${priceGuide({inquiry,link,book})}</main>${after}`
}
const cost=(section,label)=>`<a class="line" id="pricing" href="/pricing#${section}">${label}</a>`

const salesStory = `<section id="pages" class="paper sales webStory" data-sc-act="flow"><div class="wrap split">
  <div><h2>Why is one estimate <em>higher?</em></h2>
    <p>Two painters list “exterior painting” on their websites. One charges more because the crew scrapes loose paint, repairs cracks and primes bare wood.</p>
    <p>If the homeowner can’t see that extra work, why pay more?</p>
  </div>
  <div>
    <h3>We start with what you tell a customer on the phone.</h3>
    <p>For that painter, we’d show the prep work and explain how it helps the finish last. Now the homeowner knows what to look for in each estimate.</p>
    <p>A dedicated service page gives people searching for an exterior painter a way to find that explanation. Photos of local jobs show the crew works in their area.</p>
    <p id="lead-capture">Anyone who clicks an ad for a free estimate can go straight to the offer, see what the visit covers and request one right there.</p>
  </div>
</div></section>`
const clientSite = `<section class="ribbon sales webExample" data-sc-act="flow"><div class="wrap split">
  <div class="art"><img src="/media/total-project.jpg" loading="lazy" alt="Total Detailing’s homepage featuring a paint protection project and a quote request button"></div>
  <div><span class="k teal">Client website · Total Detailing</span>
    <h2>“How much for <em>my car?</em>”</h2>
    <p>For paint protection film, the price depends on the vehicle and which panels the driver wants covered.</p>
    <p>We built pages that explain the options and send the driver’s request to the shop’s customer records. The team can see what the driver wants before picking up the phone.</p>
    ${link('/work/total-detailing','See the Total Detailing project')}
  </div>
</div></section>`
const websiteOptions = `<section class="paper sales websiteOptions" id="options" data-sc-act="flow"><div class="wrap split">
  <div><h2>What’s worth <em>paying for?</em></h2>
    <p>When you compare websites, try this on your phone. Look up the service you’d most like to sell. Can a customer see what’s included, find a job like theirs and ask for a quote?</p>
  </div>
  <div>
    <div class="rowlist">${sites.map(t=>`<div><span class="k">${t.name}</span><h3>${t.goal}</h3><p>${t.why}</p></div>`).join('')}</div>
    <p id="care">Choose a one-time build or a monthly plan that includes hosting, form testing and routine updates.</p>
    ${actions(link('/pricing#websites','Compare website prices','btn'))}
  </div>
</div></section>`
const websites = page({
  service:'web',label:'Website design and development',title:'Website design for small businesses',
  description:'See how a website helps customers understand your work, find you locally and request an estimate. Decide when a simple site is enough and when more is worth paying for.',
  headline:'What happens when people <em>look you up?</em>',image:'business-context.webp',
  opening:'Whether they find you on Google or get your name from a friend, people visit your website to decide if you’re worth calling. We show them what you do, what they’re paying for and how to get an estimate.',
  primary:'Talk about my website',target:'/contact?service=web',secondary:cost('websites','See website pricing'),
  body:salesStory+clientSite+websiteOptions+
    ending('Already have <em>a website?</em>','Send us the link. A few changes may be enough. Starting from scratch? Tell us how customers find you today.','/contact?service=web','Talk about my website')
})

const heroFilm = `<section class="cinema" id="one-car" data-sc-act="flow"><div class="wrap premiere promoSample">
  <div><span class="k teal">Heritage Coach · Campaign concept</span><h2>The One <em>Car.</em></h2>
    <p>How do you introduce a specialty vehicle in half a minute? See how the words, images and timing carry one idea from the opening frame to the close.</p>
    ${actions('<button class="btn" data-watch>Watch the film</button>',link('/work/heritage-coach','See the project'))}
  </div><div class="reel wideReel"><video controls playsinline preload="none" poster="/media/coach.webp" aria-label="The One Car, a Heritage Coach campaign concept" src="/media/coach.mp4"></video></div>
</div></section>`

const series = strip('Brand characters and series','When would you <em>reuse a character?</em>',
  'When you run ads regularly, the same face and voice can help viewers recognize your business. A Brand Avatar gives you a recurring spokesperson. A Cinematic Universe gives you a cast, a setting and connected stories for an ongoing series.',
  [link('/pricing#series','Character and episode pricing')],'series')
const creative = page({
  label:'Video production',title:'Video production, commercials and monthly content',
  description:'Explain a service, introduce an offer or help customers compare options with videos produced by RTV AI Studios.',
  headline:'What can a video <em>show your customers?</em>',
  opening:'A homeowner shopping for permanent lights may wonder how the fixtures look during the day. A close-up of the roofline followed by the same house at night answers that question before they ask for a quote.',
  image:'house2.webp',primary:'Discuss a video',target:'/contact?service=creative',secondary:cost('video','Video pricing'),
  body:panel('Which video <em>fits the job?</em>','RTV AI Studios produces our videos. You can use them in ads, on a service page or in a follow-up email.',
    list(
      entry('Animated Promo/Explainer','Use photos, moving text and graphics to explain a service or offer. A shop could show which parts of a car each protection package covers.',link(urls.promo,'Animated videos')),
      entry('Cinematic commercials','Show a familiar situation and how your service helps. A short ad can give a customer a reason to call, even if they’ve never heard of your business.',link(urls.film,'Commercials and characters')),
      entry('Monthly content','Plan videos around common questions and upcoming offers. You have material ready when a promotion starts or a customer needs an explanation.',link(urls.monthly,'Monthly video production'))
    ))+sixWords+series+
    ending('What do buyers <em>ask to see?</em>','Tell us what you sell and where customers get stuck. We’ll suggest a format and length.','/contact?service=creative','Discuss a video')
})
const promo = page({
  label:'Animated Promo/Explainer',title:'Animated promo and explainer videos',
  description:'Use photos, animation and narration to answer customer questions, compare services or promote an offer.',
  headline:'What’s included <em>in the service?</em>',image:'coach.webp',
  opening:'An animated video pairs your photos with moving text, diagrams and narration. A buyer can see what’s included, how it works and which option fits their needs.',
  primary:'Watch an example',target:'#one-car',secondary:cost('animated','Animated video pricing'),
  body:panel('When would you <em>use one?</em>','Think about what your team explains a few times a day. One short video can give every customer the same clear answer.',
    list(entry('Introduce an offer','A seasonal promotion can show what the customer gets, when the offer ends and how to book. Use it in an ad or on the page where people sign up.'),
      entry('Compare options','Show two service packages side by side. Customers can see what the extra work covers before they ask you to match a lower quote.'),
      entry('Prepare customers for a visit','Send a short walkthrough with an appointment reminder. Show what to bring or what to clear away so the crew can start when they arrive.')))+
    heroFilm+
    ending('Which question comes up <em>every week?</em>','Send it along with your answer and a link to what you sell. We’ll shape it into a short video.',inquiry('animated','creative','Animated Promo/Explainer'),'Plan my animated video')
})
const commercials = page({
  label:'Cinematic commercials',title:'Cinematic commercials and character-driven video ads',
  description:'See how a skit, spokesperson or product story can show customers what your business does. Explore original characters and ongoing series.',
  headline:'How would a customer <em>use what you sell?</em>',image:'house3.webp',
  opening:'An outdoor lighting company can show guests arriving at a house with a dark walkway, then show the same path with lighting. Customers see what would change at their own home.',
  primary:'Watch Six Words',target:'#six-words',secondary:cost('commercials','Commercial pricing'),
  body:panel('What goes <em>in the ad?</em>','Start with a decision your customer is facing. The commercial shows what your service changes and gives the viewer a way to act.',
    list(entry('A skit or a product story','Show the problem, then show the product or service in use. A skit can make an everyday frustration recognizable in a few seconds.'),
      entry('A spokesperson','Have one person address a common concern directly. For example, explain what happens after someone requests an estimate and who will contact them.'),
      entry('Casting','Use an existing RTV character like Truth or YOLO, create an original cast for one commercial or develop a recurring character for your brand.')))+
    sixWords+series+
    ending('Where will the <em>ad run?</em>','Tell us what you sell, who you want to reach and what you’d like viewers to do.',inquiry('commercial','creative','Cinematic Commercial'),'Plan my commercial')
})
const monthly = page({
  label:'Monthly Content Package',title:'Monthly video production for businesses',
  description:'Plan four animated videos and two commercials each month around the questions customers ask and the services you want to promote.',
  headline:'What will you <em>post next month?</em>',image:'studio.webp',
  opening:'When the busy season starts, planning the next ad is easy to put off. We plan and produce six short videos each month so you have something ready to share with buyers.',
  primary:'Discuss monthly videos',target:'/contact?service=creative&amp;offer=monthly-plan',secondary:cost('monthly','Monthly pricing'),
  body:panel('How do the six <em>videos work together?</em>','Each runs up to 30 seconds. RTV AI Studios handles planning, scripts and production. Your team handles posting and ad placement.',
    list(entry('Four animated promos or explainers','Cover the details people ask about most. Use these on your website or send one with an estimate to answer a specific question.'),
      entry('Two cinematic commercials','Show the service in use. Run them as ads or social posts to introduce your work to people who haven’t contacted you yet.')))+
    strip('Sample month · Outdoor lighting','One installation. <em>Six stories.</em>',
      '<strong>Four animated videos</strong> show how the lights look in daylight, how to change colors, what installation involves and how to request an estimate.</p><p><strong>Two commercials</strong> show the same home lit for a backyard dinner and the first night of the holidays.',
      [link(urls.promo+'#one-car','Watch an animated example'),link(urls.film+'#six-words','Watch a commercial')])+
    ending('What’s coming up <em>next month?</em>','Bring an upcoming offer or the service you’d like to sell more often. We’ll map out the first six videos together.',inquiry('monthly-plan','creative','Monthly Content Package'),'Discuss my monthly plan')
})

const consulting = page({
  label:'Business and AI consulting',title:'Business and AI consulting and team training',service:'operations',
  description:'Work through a sales or operations problem, review a process or train your team to use AI on everyday tasks.',
  headline:'Where does the work <em>slow down?</em>',image:'clay.webp',
  opening:'If estimates keep going out late, the cause could be missing job details, a slow approval or an unclear handoff. We walk through a recent job with you to find where the delay starts and decide what to change first.',
  primary:'Discuss a problem',target:'/contact?service=other&amp;offer=consultation',secondary:cost('consulting','Consulting pricing'),
  body:panel('What kind of help <em>do you need?</em>','You can start with one decision, one process or one task the team needs to learn.',
    list(entry('Business and AI consulting','Talk through a decision like whether to change your sales software. Compare what your current tools can do with the cost and effort of switching.'),
      entry('Process review','Trace a job from inquiry to completion. You get a list of the steps causing delays or repeat work and which ones to fix first.'),
      entry('Team training','Practice a task like turning call notes into a follow-up email. Your team learns how to check the details before sending it and gets a guide and a follow-up session.'),
      entry('Ongoing partnership','Set priorities together and review the results as your team puts changes into practice.')))+
    strip('Workflow automation','Which steps <em>can run on their own?</em>','If your team copies an approved estimate into a work order, software can move the details across. Your team still decides when the job is ready.',
      [link('/services/automation','How automation works')],'automation')+
    ending('Bring one example <em>from this week.</em>','Start with a free 30-minute conversation. We’ll talk through what happened and what you want to change.',inquiry('consultation','other','Introductory consultation · Free 30-minute call'),'Ask a question')
})
function offerLink(id, label, style='line') {
  return link(`/contact?service=${choices[id].service}&amp;offer=${id}`,label,style)
}

const automation = page({
  label:'Workflow automation',service:'operations',title:'Workflow automation and integrations for small businesses',
  description:'See how a website inquiry can become a work order without typing the same details twice. Bring your existing tools to a free introductory call for a custom quote.',
  headline:'How many times do you <em>type that address?</em>',image:'sector3.webp',
  opening:'Your customer already filled out the form. We connect the tools you use so their details follow the job from the first request to the crew’s work order.',
  primary:'How it works',target:'#overview',secondary:offerLink('automation','Discuss my workflow'),
  body:panel('One request. <em>One set of details.</em>','Say a homeowner asks about outdoor lighting. Here’s how the request could move through your business.',
    list(entry('The office gets the request','The form sends the address, photos and preferred timing to the customer record. The person preparing the estimate gets a task.'),
      entry('Someone checks the details','If a photo is missing, the system can draft a request for it. Your team reviews the message before it goes out.'),
      entry('The crew gets the approved job','Once the customer accepts the estimate, the address and approved work carry over to the work order. The crew can see what was promised.')))+
    strip('Pricing by quote','What would it cost <em>for your team?</em>','On a free 30-minute call, show us where you copy information, what tools you use and what needs a person’s approval. We check compatibility and quote the work before you commit.',
      [offerLink('automation','Request an automation quote','btn'),book],'quote')
})

const down = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 4v16m-7-7 7 7 7-7"/></svg>'
const goals=[
  ['attract','Attract more customers','Your best work is hard to find online.','sector0.webp'],
  ['close','Close more sales','The estimate went out. Who’s following up?','sector2.webp'],
  ['simplify','Simplify operations','Your team keeps typing the same details twice.','sector3.webp']
]
const intro=`<section class="goalIntro" data-sc-act="flow"><div class="wrap">
  <span class="k teal">Services</span><h1>Where could you use <em>the most help?</em></h1>
  <div class="goalPaths">${goals.map(([id,label,problem,photo])=>`<a class="goalPath" href="#${id}">
    <img class="rise" src="/media/${photo}" alt="" fetchpriority="high">
    <span class="orb">${down}</span><span><strong>${label}</strong><span>${problem}</span></span></a>`).join('')}</div>
</div></section>`

function goalSection(i, title, body, example, cta) {
  const [id,label]=goals[i]
  return `<section id="${id}" class="goalBlock sales ${i===1?'ribbon':'paper'}" data-sc-act="flow">
    <div class="wrap split"><div class="goalHead"><span class="k">${label}</span><h2>${title}</h2>${example}</div>
    <div class="goalBody">${body}<div class="actions">${link('/contact?service='+id,cta,'btn')}</div></div></div>
  </section>`
}

function situation(id,headline,body,extra=''){
  return `<article id="${id}"><h3>${headline}</h3><p>${body}</p>${extra}</article>`
}
function proof(to,img,label) {
  return `<a href="${to}" class="goalProof"><span><img src="/media/${img}" class="rise" alt="" loading="lazy"></span>
    <span>${label} <span aria-hidden="true">↗</span></span></a>`
}

const attract=goalSection(0,'How do people <em>decide who to call?</em>',
  situation('web','Websites','A list of services gives customers little to compare besides price. We help local buyers find you, see what goes into the job and request an estimate.',link(urls.site,'What a good website does'))+
  situation('creative','Video production','Some things are easier to show. A homeowner may want to see how permanent lights look in daylight before agreeing to an installation. We turn questions like that into videos you can use in ads, on your site or with an estimate.',link(urls.creative,'Which kind of video fits?')),
  proof('/work/total-detailing','total-project.jpg','See the Total Detailing website project'),'Talk about reaching customers')
const close=goalSection(1,'Who follows up <em>after the estimate?</em>',
  situation('sales','Sales follow-up','A customer may be ready to buy and still have a question about timing. We set up reminders and messages based on what you quoted. When the customer replies, the reminders stop and a person takes over.',link('/services/follow-up','How follow-up works'))+
  situation('crm','Customer records (CRM)','When the person who sent the estimate is out, can someone else pick up the call? We organize requests, quotes and past conversations in one place so the team can see what you promised and who’s responsible.',link('/services/crm','How a CRM helps')),
  proof('/services/creative#six-words','house2.webp','Watch Six Words, a film about follow-up'),'Talk about sales follow-up')
const simplify=goalSection(2,'Where does your team <em>lose time?</em>',
  situation('operations','Workflow automation','If the office retypes an address and job notes on three forms, each copy is another chance for a mistake. We connect your tools so the details from an approved estimate carry over to the work order.',link('/services/automation','How automation works'))+
  situation('advice','Consulting and training','If estimates keep going out late, we trace one from the first request to the moment you sent it. Once we find the delay, we can help your team change the process or learn a faster way to do the work.',link(urls.consult,'Consulting and team training')),
  proof('/work/relevaint-os','sector1.webp','See how we organize our own work'),'Talk about your process')
const index={...base.services,pic:'/media/sector0.webp',
  title:'Services for small businesses | RelevAInt',
  description:'Attract more customers, close more sales or simplify operations. See how websites, video, sales follow-up and automation help your business.',
  html:`${before}<main id="main">${intro}<div id="capabilities">${attract}${close}<div id="custom">${simplify}</div></div>
    ${ending('Not sure where <em>to start?</em>','Bring one missed inquiry, one stalled estimate or one task you keep putting off. We’ll work through it with you on a free 30-minute call.','/contact','Tell us what happened')}</main>${after}`
}
// Carry the three homepage questions into the corresponding service explanations.
const solutions = {...base.solutions,html:base.solutions.html
  .replace('<a href="/contact?service=creative" class="btn" >Discuss this</a>',link(urls.site,'How our websites help','btn'))
  .replace('<a href="/contact?service=sales" class="btn" >Discuss this</a>',link('/services/follow-up','How sales follow-up works','btn'))
  .replace('<a href="/contact?service=operations" class="btn" >Discuss this</a>',link('/services/automation','How automation works','btn'))}
const contact = {...base.contact,html:base.contact.html
  .replace('aria-label="Clear example"','aria-label="Clear selection"')
  .replace('<script defer src="/contact.js">',`<script type="application/json" id="offers">${JSON.stringify(choices).replace(/</g,'\\u003c')}</script><script defer src="/contact.js">`)}


const pages = {
  ...base, solutions, services:index, pricing, contact,
  'services/websites':websites,
  'services/creative':creative,
  'services/animated-promo-explainer':promo,
  'services/cinematic-commercials':commercials,
  'services/monthly-content':monthly,
  'services/consulting':consulting,
  'services/automation':automation
}

// Render the same disclosure in every public header, including the three demos.
// The footer and old deep links keep their direct overview destination.
const menuItems = [
  ['/services','All services'],
  [urls.site,'Websites'],
  [urls.creative,'Video production'],
  [urls.consult,'Consulting &amp; training'],
  ['/services/automation','Automation'],
  ['/services/follow-up','Sales follow-up'],
  ['/services/crm','CRM &amp; sales systems']
]
function menuFor(route) {
  const current='/'+route
  const items=menuItems.map(([href,label])=>`<a href="${href}"${href===current?' aria-current="page"':''}>${label}</a>`).join('')
  return `<details class="svcNav"><summary class="${current.startsWith('/services')?'active':''}">Services<svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="m4 7 6 6 6-6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/></svg></summary>
    <div class="svcLinks">${items}</div></details>`
}
for(const [route,item] of Object.entries(pages)){

  const pricingLink = `<a href="/pricing"${route==='pricing'?' class="active" aria-current="page"':''}>Pricing</a>`
  const html=item.html
    .replace(/<a href="\/services"[^>]*>Services<\/a>/,()=>menuFor(route)+pricingLink)
    .replace(/(<nav aria-label="Footer">)([\s\S]*?)<a href="\/services"[^>]*>Services<\/a>/,(_,nav,first)=>nav+first+'<a href="/services">Services</a>'+pricingLink)
  pages[route]={...item,html}
}

export default pages
