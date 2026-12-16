// Compile the sales routes alongside the launch pages. Only trusted site content enters the HTML.
import {priceGuide,sites} from './price-guide.mjs'
import {websiteGuide,videoGuide,consultingGuide,automationGuide,followGuide,crmGuide,formatGuide,specialtyGuide} from './buyer-guides.mjs'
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
const strip = (label, title, body, links, id='example') => `<section class="ribbon sales" id="${id}" data-sc-act="flow"><div class="wrap split">
  <div><span class="k teal">${label}</span><h2>${title}</h2></div>
  <div><p>${body}</p>${actions(...links)}</div></div></section>`
const signature = '<img class="signature" src="/media/mark.webp" alt="" loading="lazy">'
const ending = (title,copy,href,label,scene=false) => `<section class="closing${scene?' glassScene':''}" data-sc-act="flow"><div class="wrap"><div>
  ${scene?`<span class="glassMark" aria-hidden="true">${signature}</span>`:signature}
  <h2>${title}</h2><p>${copy}</p>${actions(link(href,label,'btn'),book)}
</div></div></section>`
function page({title,description,service='creative',label,headline,opening,image,alt='',primary,target,secondary,body}) {
  const pic = '/media/'+image
  const hero = `<section class="editorial" data-sc-act="flow"><div class="wrap">
    <div><span class="k teal">${label}</span><h1>${headline}</h1><p>${opening}</p>
    ${actions(link(target,primary,'btn'),secondary || book)}</div>
    <div class="leadPic"><img class="rise" src="${pic}" alt="${alt}" fetchpriority="high"></div>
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

const websites = page({
  service:'web',label:'Website design and development',title:'Website design for small businesses',
  description:'See how a website can help local customers find you, compare your work and request an estimate. Compare three website packages for your business.',
  headline:'Your site looks great. <em>Where are the calls?</em>',image:'painting-billboard.webp',
  alt:'A beautifully lit billboard advertising exterior painting in an empty desert.',
  opening:'A website nobody visits is a billboard in the desert. Getting found is the first step. Once people arrive, they need a reason to choose you and an easy way to reach you.',
  primary:'Compare packages',target:'#options',secondary:cost('websites','See website pricing'),
  body:websiteGuide(sites)+
    ending('Already have <em>a website?</em>','Let’s talk about your goals and how to improve your site.','/contact?service=web','Send a message',true)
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
  description:'Choose animated explainers, cinematic commercials or monthly video based on what buyers need to see. Produced by RTV AI Studios.',
  headline:'Let customers see <em>what they’re buying.</em>',image:'house2.webp',
  opening:'“Will those lights be visible in daylight?” A close-up of the roofline followed by the house at night answers that in seconds.',
  primary:'Choose a video',target:'#overview',secondary:cost('video','Video pricing'),
  body:videoGuide({urls,sixWords,series})+
    ending('What do your buyers <em>ask to see?</em>','Tell us what you sell and where you plan to use the video.','/contact?service=creative','Discuss a video')
})
const promo = page({
  label:'Animated Promo/Explainer',title:'Animated promo and explainer videos',
  description:'Use photos, animation and narration to answer customer questions, compare services or promote an offer.',
  headline:'What’s included <em>in the service?</em>',image:'coach.webp',
  opening:'An animated video pairs your photos with moving text, diagrams and narration. A buyer can see what’s included, how it works and which option fits their needs.',
  primary:'Watch an example',target:'#one-car',secondary:cost('animated','Animated video pricing'),
  body:formatGuide('promo')+
    heroFilm+
    ending('Which question comes up <em>every week?</em>','Send it along with your answer and a link to what you sell. See how it could work as a short video.',inquiry('animated','creative','Animated Promo/Explainer'),'Plan my animated video')
})
const commercials = page({
  label:'Cinematic commercials',title:'Cinematic commercials and character-driven video ads',
  description:'See how a skit, spokesperson or product story can show customers what your business does. Explore original characters and ongoing series.',
  headline:'How would a customer <em>use what you sell?</em>',image:'house3.webp',
  opening:'An outdoor lighting company can show guests arriving at a house with a dark walkway, then show the same path with lighting. Customers see what would change at their own home.',
  primary:'Watch Six Words',target:'#six-words',secondary:cost('commercials','Commercial pricing'),
  body:formatGuide('commercial')+
    sixWords+series+
    ending('Where will the <em>ad run?</em>','Tell us what you sell, who you want to reach and what you’d like viewers to do.',inquiry('commercial','creative','Cinematic Commercial'),'Plan my commercial')
})
const monthly = page({
  label:'Monthly Content Package',title:'Monthly video production for businesses',
  description:'Plan four animated videos and two commercials each month around the questions customers ask and the services you want to promote.',
  headline:'What will you <em>post next month?</em>',image:'studio.webp',
  opening:'Four animated videos answer customer questions. Two commercials show the service in use. You get a month of material to share with buyers.',
  primary:'See a sample month',target:'#overview',secondary:cost('monthly','Monthly pricing'),
  body:formatGuide('monthly')+
    strip('From the studio','See the <em>two formats.</em>','Compare an animated vehicle introduction with a short film about a lost sale.',
      [link(urls.promo+'#one-car','Watch an animated example'),link(urls.film+'#six-words','Watch a commercial')],'formats')+
    ending('What’s coming up <em>next month?</em>','Bring an upcoming offer or the service you’d like to sell more often. Plan your first six videos around it.',inquiry('monthly-plan','creative','Monthly Content Package'),'Discuss my monthly plan')
})

const consulting = page({
  label:'Business and AI consulting',title:'Business consulting and team AI training',service:'operations',
  description:'Choose the right help for a business decision, a slow process or hands-on team training.',
  headline:'Where is your team <em>losing time?</em>',image:'clay.webp',
  opening:'A late quote could mean missing information, a slow approval or a training gap. Start with one recent job to find the delay before you spend money on software.',
  primary:'Compare options',target:'#overview',secondary:cost('consulting','Consulting pricing'),
  body:consultingGuide()+ending('Bring one example <em>from this week.</em>','Use a free 30-minute call to walk through what happened and decide where to start.',inquiry('consultation','other','Introductory consultation · Free 30-minute call'),'Ask a question')
})
function offerLink(id, label, style='line') {
  return link(`/contact?service=${choices[id].service}&amp;offer=${id}`,label,style)
}
const automation = page({
  label:'Workflow automation',service:'operations',title:'Workflow automation and integrations for small businesses',
  description:'Follow an estimate from a customer request to a work order. See what can happen automatically and where your team stays in control.',
  headline:'How many times do you <em>type that address?</em>',image:'sector3.webp',
  opening:'Your customer already filled out the form. The address and job details can follow the work from the first request to the crew’s schedule.',
  primary:'Follow the job',target:'#overview',secondary:offerLink('automation','Request a quote'),
  body:automationGuide()+ending('Which task keeps <em>coming back?</em>','Share the tools you use and where the work repeats. Your quote depends on which systems need to connect and who approves each step.','/contact?service=operations&amp;offer=automation','Request an automation quote')
})
const salesSetup='/contact?service=sales&amp;offer=sales-setup'
const followUp = page({
  label:'Sales follow-up',service:'sales',title:'Sales follow-up for outstanding estimates',
  description:'Keep estimates from going quiet with useful reminders, a clear owner for every quote and a handoff when a customer replies.',
  headline:'The estimate went out. <em>Then what?</em>',image:'house3.webp',
  opening:'A customer may be ready to buy and still have one unanswered question. A timely follow-up gives them an easy way to ask it.',
  primary:'See a conversation',target:'#overview',secondary:link(salesSetup,'Request a quote'),
  body:followGuide()+strip('Client work','What happens <em>after a driver asks for a price?</em>','At Total Detailing, the request stays with the vehicle details so the team can follow up on the right service.',[link('/work/total-detailing','See the Total Detailing project')],'client')+
    ending('Which estimates are <em>still open?</em>','Bring a typical quote and how you follow up today. Pricing depends on your sales tools and the reminders you need.',salesSetup,'Discuss follow-up')
})
const crm = page({
  label:'Customer records (CRM)',service:'sales',title:'CRM setup and sales operations',
  description:'Keep requests, estimates and next steps together so any teammate can pick up the conversation.',
  headline:'One customer. <em>One place to look.</em>',image:'heritage.webp',
  opening:'“I talked to someone last week.” Can your team find the quote, the conversation and the call you promised while the customer is still on the line?',
  primary:'See a customer record',target:'#overview',secondary:link(salesSetup,'Request a quote'),
  body:crmGuide()+ending('Where do you keep <em>customer details?</em>','Start with a recent sale and the tools you already have. Your quote covers the records, assignments and reminders your team needs.',salesSetup,'Discuss my sales process')
})
const connected = page({
  label:'Connected sales systems',service:'system',title:'Connect ads, orders and customer follow-up',
  description:'Connect what customers see in an ad to the choices they make at checkout and the messages they receive afterward.',
  headline:'Keep the customer’s <em>choices intact.</em>',image:'gym1.webp',
  opening:'A shopper picks a home gym package. If checkout makes them choose everything again, you risk losing the order.',
  primary:'Follow an order',target:'#overview',secondary:link('/experience/ecommerce','Try the store'),
  body:specialtyGuide(true)+ending('Where do buyers <em>start over?</em>','Bring one ad and the page it leads to.','/contact?service=system','Talk through a purchase')
})
const custom = page({
  label:'Custom software and AI',service:'custom',title:'Custom software for business operations',
  description:'What needs to be checked before a custom quoting tool can support your team.',
  headline:'Can anyone else <em>price this job?</em>',image:'sector3.webp',
  opening:'If only one person knows every pricing exception, quotes pile up when they’re out. A shared tool can apply the routine rules and flag exceptions for approval.',
  primary:'See what to check',target:'#overview',secondary:link('/contact?service=custom','Discuss a process'),
  body:specialtyGuide(false)+ending('Start with <em>the exception.</em>','Tell us about a job your current tools can’t handle. Scope, access and ongoing maintenance need to be agreed before development.','/contact?service=custom','Discuss a process')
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

const attract=goalSection(0,'Give buyers a reason <em>to choose you.</em>',
  situation('web','Websites','Help local buyers find your services, see what your price covers and request an estimate from their phone.',link(urls.site,'Compare websites'))+
  situation('creative','Video production','Let people see a result before they buy. One short video can answer a question you hear on every sales call.',link(urls.creative,'Choose a video format')),
  proof('/work/total-detailing','total-project.jpg','See the Total Detailing project'),'Discuss attracting customers')
const close=goalSection(1,'Keep a good lead <em>from going quiet.</em>',
  situation('sales','Sales follow-up','Give every open quote a next step. When the buyer replies, reminders stop and a person takes over.',link('/services/follow-up','See a follow-up conversation'))+
  situation('crm','Customer records (CRM)','See the last quote, what you promised and who’s calling back, even when a teammate is out.',link('/services/crm','See a customer record')),
  proof('/services/creative#six-words','house2.webp','Watch Six Words, a film about follow-up'),'Discuss sales follow-up')
const simplify=goalSection(2,'Spend less time <em>doing work twice.</em>',
  situation('operations','Workflow automation','Carry the address and job details from a customer request to the crew’s work order without retyping them.',link('/services/automation','Follow a job from start to finish'))+
  situation('advice','Consulting and training','Find out why work gets stuck, decide what to fix first and give your team practice using AI on everyday tasks.',link(urls.consult,'Compare consulting options')),
  proof('/work/relevaint-os','sector1.webp','See how a project stays organized'),'Discuss your workflow')
const index={...base.services,pic:'/media/sector0.webp',
  title:'Services for small businesses | RelevAInt',
  description:'Attract more customers, close more sales or simplify operations. See how websites, video, sales follow-up and automation help your business.',
  html:`${before}<main id="main">${intro}<div id="capabilities">${attract}${close}<div id="custom">${simplify}</div></div>
    ${ending('Not sure where <em>to start?</em>','Bring one missed inquiry, stalled estimate or repetitive task to a free 30-minute call.','/contact','Tell us what happened')}</main>${after}`
}
// Carry the three homepage questions into the corresponding service explanations.
const solutions = {...base.solutions,html:base.solutions.html
  .replace('<a href="/contact?service=creative" class="btn" >Discuss this</a>',link(urls.site,'See how websites help','btn'))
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
  'services/automation':automation,
  'services/follow-up':followUp,
  'services/crm':crm,
  'services/connected-system':connected,
  'services/custom-software':custom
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
