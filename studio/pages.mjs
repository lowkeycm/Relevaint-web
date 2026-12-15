// Compile the sales routes alongside the launch pages. Only trusted site content enters the HTML.
import {priceGuide} from './price-guide.mjs'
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
const websites = page({
  service:'web',label:'Website design and development',title:'Websites for service businesses',
  description:'Help customers find your services, compare options and request a quote. Learn what service pages, local pages and lead capture forms do for your business.',
  headline:'What does a website do <em>for your business?</em>',image:'detail.jpg',
  opening:'A website helps new customers find you and gives referrals a place to check your work. It can answer the questions your staff hears every day and take requests for estimates after you’ve closed.',
  primary:'Discuss my website',target:'/contact?service=web',secondary:cost('websites','Website pricing'),
  body:panel('How do people <em>find and choose you?</em>',
    'A referral may already know your name. Someone searching for a specific service may have never heard of you. They need different information.',
    list(
      entry('Homepage','Tell visitors what you do, who you serve and how to reach you. A customer who heard your name from a friend can quickly check that you handle their type of job.'),
      entry('Service pages','Give each main service its own page. Someone searching for roof repair can land on a page that explains what you fix, what affects cost and how to request an inspection. You can also send that page to a prospect instead of writing the same explanation again.'),
      entry('Location pages','Show which services you offer in a particular town, with examples of nearby work. Local customers can check that you cover their area, and your staff spends less time answering calls about jobs outside it.'),
      entry('Project photos and reviews','Pair a finished project with a short explanation of what the customer needed and what you did. A buyer comparing bids can see what’s included in yours.')
    ),'pages')+
    strip('Lead capture pages','What happens <em>after the ad?</em>',
      'A homeowner clicks an ad for a roof inspection. A lead capture page explains what the inspection covers and lets them request one right there. They don’t have to search your site for the offer, and you get a name, contact details and a specific request.',
      [link('/contact?service=web','Discuss a landing page')],'lead-capture')+
    panel('How does your website <em>help your team?</em>',
      'A useful inquiry gives your team enough information to respond while the customer is still interested.',
      list(
        entry('Quote requests','Ask for the few details that change the answer. For a detailing shop, the cost of paint protection film depends on the vehicle and which panels the driver wants covered. With those details in hand, the shop can discuss coverage and cost on the first call.'),
        entry('Lead routing','Send the request to the right inbox or customer record based on the service or location. Someone can follow up without waiting for you to forward it.'),
        entry('Search and inquiry tracking','See which searches bring people to your site and which pages lead to inquiries. If a popular page generates few requests, you know where to check the offer or the form.'),
        entry('Website care','A broken form can look like a slow week. Regular tests check that requests still come through. Updates keep your photos and service information current.')
      ),'care',link('/work/total-detailing','See the Total Detailing website project'))+
    ending('Which questions do <em>customers keep asking?</em>','Tell us what you sell and how people contact you today. We’ll help you decide which pages and forms would be useful.','/contact?service=web','Discuss my website')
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

const attract=goalSection(0,'How do new customers <em>find you?</em>',
  situation('web','Websites','When someone hears your name, they often look you up before calling. Your website shows what you do, where you work and examples of jobs like theirs. They can request an estimate even when the office is closed.',link(urls.site,'How a website helps'))+
  situation('service-pages','Service pages','Someone searching for roof repair wants to know whether you fix leaks, what affects the cost and how to get an inspection. A page about repairs gives them those answers in one place. You can send that same page to anyone who calls with questions.')+
  situation('locations','Location pages','Show the work you do in each town you serve, with photos of nearby projects. Local customers can confirm you cover their address before either of you spends time on a call.')+
  situation('creative','Video production','When customers struggle to tell two packages apart, a short video can show what the extra work covers. Use it on your website, in an ad or alongside an estimate.',link(urls.creative,'What each video format does')),
  proof('/work/total-detailing','detail.jpg','See the Total Detailing project'),'Discuss attracting customers')
const close=goalSection(1,'How do you turn an inquiry <em>into a sale?</em>',
  situation('lead-capture','Lead capture pages','When someone clicks an ad for a roof inspection, take them straight to a page that explains what’s included and lets them request one. You get their name, contact information and the service they want.',link(urls.site+'#lead-capture','How to collect a request'))+
  situation('intake','Quote request forms','Ask for the details you need to price the job, like the property address, photos and timing. Your first call can focus on the work instead of chasing missing information.')+
  situation('sales','Sales follow-up','After an estimate goes out, a reminder tells the right person when to check back. Your team can see who replied, who needs a call and which estimates are still open.',link('/services/follow-up','How follow-up works'))+
  situation('crm','Customer records (CRM)','Keep the request, quote and last conversation together. Whoever answers the next call can pick up where a teammate left off.',link('/services/crm','How a CRM helps')),
  proof('/services/creative#six-words','house2.webp','Watch Six Words, a film about follow-up'),'Discuss sales follow-up')
const simplify=goalSection(2,'Where does your team <em>lose time?</em>',
  situation('operations','Workflow automation','If the office retypes the same address and job notes on three forms, each copy is another chance for a mistake. We connect your tools so the approved details carry over to the work order.',link('/services/automation','How automation works'))+
  situation('advice','Consulting and training','If quotes go out late, we follow a recent request through your business to find out why. Your team can then practice a specific fix, like using AI to draft a scope of work from field notes and checking it before sending.',link(urls.consult,'Consulting and team training'))+
  situation('care','Website care','If your contact form breaks, it can look like a slow week. Regular tests can catch a problem before more inquiries go missing. Updates keep the services and photos people see current.'),
  proof('/work/relevaint-os','sector1.webp','See how we organize our own work'),'Discuss a process')
const index={...base.services,pic:'/media/sector0.webp',
  title:'Services for small businesses | RelevAInt',
  description:'Attract more customers, close more sales or simplify operations. See how websites, video, sales follow-up and automation help your business.',
  html:`${before}<main id="main">${intro}<div id="capabilities">${attract}${close}<div id="custom">${simplify}</div></div>
    ${ending('Not sure where <em>to start?</em>','Bring one missed inquiry, one stalled estimate or one task you keep putting off. We’ll work through it with you on a free 30-minute call.','/contact','Tell us what happened')}</main>${after}`
}
const contact = {...base.contact,html:base.contact.html
  .replace('aria-label="Clear example"','aria-label="Clear selection"')
  .replace('<script defer src="/contact.js">',`<script type="application/json" id="offers">${JSON.stringify(choices).replace(/</g,'\\u003c')}</script><script defer src="/contact.js">`)}


const pages = {
  ...base, services:index, pricing, contact,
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
