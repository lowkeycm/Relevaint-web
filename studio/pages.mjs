// Compile the sales routes alongside the launch pages. Only trusted site content enters the HTML.
import base from './content.json' with { type: 'json' }


const shell = base['services/websites'].html
const [before, rest] = shell.split('<main id="main">')
const after = rest.split('</main>')[1]
const book = shell.match(/<button class="book" data-book>.*?<\/button>/s)[0]
const plus = base.services.html.match(/<summary>[^<]*(<svg.*?<\/svg>)/s)[1]
const sixWords = base['services/creative'].html.match(/<section class="cinema".*?<\/section>/s)[0]
const money = amount => '$' + amount.toLocaleString('en-US')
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
  if (Object.hasOwn(choices,id)) throw Error('Duplicate offer '+id)
  choices[id] = { service, title }
  return `/contact?service=${service}&amp;offer=${id}`
}
function panel(title, copy, body, id='pricing', extra='') {
  return `<section class="paper sales" id="${id}" data-sc-act="flow"><div class="wrap split">
    <div><h2>${title}</h2><p>${copy}</p>${extra}</div><div>${body}</div>
  </div></section>`
}
const strip = (label, title, body, links, id='example') => `<section class="ribbon sales" id="${id}" data-sc-act="flow"><div class="wrap split">
  <div><span class="k teal">${label}</span><h2>${title}</h2></div>
  <div><p>${body}</p>${actions(...links)}</div></div></section>`
const fold = (label, body) => `<details><summary>${label}${plus}</summary>${body}</details>`
const entry = (title,desc,cta='')=>`<div><h3>${title}</h3><p>${desc}</p>${cta}</div>`
const list = (...items)=>`<div class="rowlist">${items.join('')}</div>`
const ending = (title,copy,href,label) => `<section class="closing" data-sc-act="flow"><div class="wrap"><div>
  <img class="signature" src="/media/mark.webp" alt="" loading="lazy">
  <h2>${title}</h2><p>${copy}</p>${actions(link(href,label,'btn'),book)}
</div></div></section>`
function page({title,description,service='creative',label,headline,opening,image,primary,secondary,body}) {
  const pic = '/media/'+image
  const hero = `<section class="editorial" data-sc-act="flow"><div class="wrap">
    <div><span class="k teal">${label}</span><h1>${headline}</h1><p>${opening}</p>
    ${actions(link('#pricing',primary,'btn'),secondary || book)}</div>
    <div class="leadPic"><img class="rise" src="${pic}" alt="" fetchpriority="high"></div>
  </div></section>`
  return {cls:'servicePage',service,title:title+' | RelevAInt',description,pic,
    html:`${before}<main id="main">${hero}${body}</main>${after}`}
}

const sites = [
  {id:'presence',name:'Online Presence',pages:5,buy:1995,setup:499,monthly:199,
    benefit:'Give referrals a reason to call. Show your services, photos and reviews, with tap-to-call links and an inquiry form that goes to your inbox.'},
  {id:'visibility',name:'Local Visibility',pages:10,buy:3995,setup:1000,monthly:299,
    benefit:'Help nearby customers find the right service. Add pages for the work you do and the towns you serve, Google Search Console and Analytics. Send inquiries to your inbox or one compatible CRM.'},
  {id:'intake',name:'Project Intake',pages:20,buy:7500,setup:3500,monthly:599,
    benefit:'Get the details you need to quote. Includes Local Visibility plus a guided form for budget, timing and job details. Route requests by service or area. Your team sets the price.'}
]
const care = 'Hosting, monthly form testing and up to 30 minutes of text or photo updates each month.'
const priceLink = (url, label, price, note, accessible) =>
  `<a class="pricePick" href="${url}" aria-label="Ask about ${accessible}">
    <span>${label}<small>${note}</small></span><strong>${price}</strong><span aria-hidden="true">↗</span>
  </a>`
function websiteTier(t) {
  const once = money(t.buy)
  const amount = money(t.monthly)+'/mo'
  const setup = money(t.setup)+' setup'
  const total = money(t.setup+12*t.monthly)
  const handoff = `${t.name} · ${once} one-time build`
  const managed = `${t.name} · ${setup} + ${amount} for 12 months`
  return entry(t.name,`<strong>Up to ${t.pages} pages.</strong> ${t.benefit}`,
    `<div class="picks">${priceLink(inquiry(t.id+'-build','web',handoff),'One-time build',once,'Build and handoff',handoff)}
    ${priceLink(inquiry(t.id+'-managed','web',managed),'Managed plan',amount,`${setup} · ${total} in year one`,managed)}</div>`)
}
const websites = page({
  service:'web',label:'Website design and development',title:'Website design and development for service businesses',
  description:'Compare three website packages, from a $1,995 one-time build or $499 setup plus $199 a month for 12 months. Explore real work and optional website care.',
  headline:'Turn a referral into <em>an inquiry.</em>',image:'detail.jpg',
  opening:'Someone just saw your work on a neighbor’s car. Can they find the right service, see what it covers and ask for a price before they get home?',
  primary:'Compare website prices',secondary:link('/work/total-detailing','See Total Detailing'),
  body: panel('What should your <em>website do?</em>',
    'Every site includes mobile-friendly design, search-friendly page titles, a sitemap and a contact form. Both payment options cover the same website.',
    list(...sites.map(websiteTier)), 'pricing',
    `<p>Pay once and take the handoff, or choose a managed plan with care included. Managed plans require a <strong>12-month commitment.</strong></p>
     ${link('#care','Compare care after launch')}`)+
    strip('Interactive examples','Try the <em>customer side.</em>',
      'Book a paint protection service or explore a lighting estimate. These demos show custom features. We scope booking systems, online stores and pricing calculators separately.',
      [link('/experience/appointments','Try booking a service'),link('/experience/projects','Try the estimator')])+
    panel('Who looks after <em>the site?</em>','We confirm the page list, content and launch date with you before work starts. You review the design, then we test the mobile experience and inquiry delivery together.',
      fold('One-time build and optional care',`<p>Arrange your own hosting after handoff or add care for <strong>$149/month.</strong> ${care}</p>${link(inquiry('website-care','care','Website care · $149/month'),'Ask about website care')}`)+
      fold('Care included in managed plans',`<p>${care} Local Visibility and Project Intake also include a monthly traffic and inquiry report. Project Intake adds one page or form improvement each month.</p>`)+
      fold('Can the site give an instant quote?',`<p>Project Intake gathers the details for your team to price a job. For an instant estimate, we review your pricing rules, test them against past quotes and quote the tool separately.</p>${link('/contact?service=web','Discuss a quoting tool')}`),'care',
      link('/work/heritage-coach','Explore the Heritage Coach project'))+
    ending('Show us where buyers <em>get stuck.</em>','Share your current site or tell us what you’re launching. We’ll help you choose the smallest build that covers it.','/contact?service=web','Discuss my website')
})



const videos = [
  {id:'promo',name:'Animated Promo/Explainer',tagline:'Explain a service, introduce a product or announce an offer with motion graphics.',rates:[[30,250,1000],[60,450,1750]]},
  {id:'film',name:'Cinematic Commercial',tagline:'Put a real buying decision on screen with a skit, a spokesperson or a product story.',rates:[[30,650,2250],[60,1000,3500]]},
  {id:'monthly',name:'Monthly Content Package',tagline:'Four animated videos and two commercials each month, planned together. Three-month minimum.',rate:1750}
]
const [animated,commercial,subscription] = videos
const cast = n=>Math.round(n*0.9)
const studio = 'RTV AI Studios produces every video at the same price you’d pay the studio directly.'
const production = 'We agree on a script and delivery date with you, then handle visuals, voiceover, music, sound, editing and captions. You get one ready-to-post format per video.'
const castNote = 'Use an existing RTV character like Truth or YOLO to save 10%. For a package, feature the cast in every commercial or episode. Cast prices already include the savings.'
function videoIndex(skip) {
  return list(...videos.filter(v=>v.id!==skip).map(v=>{
    const price = v.rate ? `${money(v.rate)}/month or ${money(cast(v.rate))} with RTV cast` :
      `From ${money(v.rates[0][1])}${v===commercial?' or '+money(cast(v.rates[0][1]))+' with RTV cast':''}`
    return entry(v.name,v.tagline,link(urls[v.id],price))
  }))
}
const options = skip => panel('More ways to <em>tell the story.</em>',studio,videoIndex(skip),'formats',link('/work/rtv-ai-studios','Meet RTV AI Studios'))
function rateTable(video,rtv=false) {
  const count = video.id==='episode'?4:6
  const label = rtv?'With RTV cast':video.id==='promo'?'Animated Promo/Explainer':'Standard production'
  const rows = video.rates.map(([length,one,pack])=>{
    const duration = length===90?'90+ sec':`Up to ${length} sec`
    const cells=[one,pack].map((basePrice,i)=>{
      const rate = money(rtv?cast(basePrice):basePrice)
      const qty = i ? count : 1
      const choice = `${video.name} · ${qty===1?'1 video':qty+' videos'} · ${duration}${rtv?' · RTV cast':''} · ${rate}`
      const to = inquiry(`${video.id}-${length}-${qty}${rtv?'-cast':''}`,'creative',choice)
      return `<td><a href="${to}" aria-label="Ask about ${choice}">${rate}</a></td>`
    }).join('')
    return `<tr><th scope="row">${duration}</th>${cells}</tr>`
  }).join('')
  return `<table class="rates"><caption>${label}</caption>
    <thead><tr><th scope="col">Length</th><th scope="col">One video</th><th scope="col">${count===6?'Six':'Four'} videos</th></tr></thead>
    <tbody>${rows}</tbody></table>`
}
const episode={id:'episode',name:'Cinematic Universe episode',rates:[[90,1800,4000]]}
const universe = panel('Give your brand <em>a recurring cast.</em>',
  'Bring familiar faces back in a series. Each Cinematic Universe episode runs 90 seconds or more. Choose an episode or plan a four-part story.',
  fold('Cinematic Universe episodes',rateTable(episode)+rateTable(episode,true)+`<p>${castNote}</p>`)+
  fold('Brand Avatar · $1,500',`<p>One-time setup for a custom character with a distinct look and voice. Video production is separate.</p>${link(inquiry('avatar','creative','Brand Avatar · $1,500 setup'),'Discuss a Brand Avatar')}`)+
  fold('Brand Universe · $3,500',`<p>One-time setup for an original cast of characters and the world they share. Episode production is separate.</p>${link(inquiry('universe','creative','Brand Universe · $3,500 setup'),'Discuss a Brand Universe')}`),'series')
const heroFilm = `<section class="cinema" id="one-car" data-sc-act="flow"><div class="wrap premiere promoSample">
  <div><span class="k teal">Heritage Coach · Campaign concept</span><h2>The One <em>Car.</em></h2>
    <p>How do you introduce a specialty vehicle in half a minute? See how the words, images and timing carry one idea from the opening frame to the close.</p>
    ${actions('<button class="btn" data-watch>Watch the film</button>',link('/work/heritage-coach','See the project'))}
  </div><div class="reel wideReel"><video controls playsinline preload="none" poster="/media/coach.webp" aria-label="The One Car, a Heritage Coach campaign concept" src="/media/coach.mp4"></video></div>
</div></section>`
const creative = page({
  label:'Video and ad creative',title:'Video production, commercials and monthly content',
  description:'Compare animated explainers, cinematic commercials and monthly video packages. Watch work from RelevAInt and see RTV AI Studios pricing.',
  headline:'Make the value <em>visible.</em>',opening:'A homeowner may never ask what permanent lighting costs until they see how their own roofline could look after dark. That’s where the story starts.',
  image:'house2.webp',primary:'Compare video options',secondary:link('#six-words','Watch Six Words'),
  body:panel('What do you want people to <em>remember?</em>',studio,videoIndex(),'pricing',link('/work/rtv-ai-studios','See RTV AI Studios'))+
    sixWords+universe+
    ending('What are you <em>selling?</em>','Tell us who you want to reach and what they should do after watching. We’ll recommend a format and length.','/contact?service=creative','Discuss a video')
})
const promo = page({
  label:animated.name,title:'Animated promo and explainer videos from $250',
  description:'Show how your service works or promote an offer with a 30- or 60-second animated video. See an example and pricing for one video or six.',
  headline:'Answer the question <em>before they call.</em>',image:'coach.webp',
  opening:'“What’s included?” is a great place to start. We combine your photos, animated text and graphics to show people exactly what they’ll get. From $250.',
  primary:'See video prices',secondary:link('#one-car','Watch an example'),
  body:panel('One clear idea. <em>One short video.</em>','A promo and an explainer cost the same. Choose one video or six at the same length. Select a price to start an inquiry.',
    rateTable(animated)+`<p>${production}</p>`+link('/contact?service=creative','Ask about a longer or hybrid video'))+
    heroFilm+options('promo')+
    ending('Which question comes up <em>every week?</em>','Send it along with your answer and a link to what you sell. We’ll shape it into a short video.',inquiry('animated','creative',animated.name),'Plan my animated video')
})
const commercials = page({
  label:'Cinematic Commercials',title:'Cinematic commercials and character-driven video ads',
  description:'Watch Six Words and compare 30- and 60-second commercial pricing. From $650 or $585 with the RTV cast. Explore custom characters and episodic video.',
  headline:'Show the moment <em>it matters.</em>',image:'house3.webp',
  opening:'The lights come on just as the first guests arrive. A homeowner watching the ad can picture their own driveway. We build a commercial around that moment. From $650, or $585 with the RTV cast.',
  primary:'Compare prices',secondary:link('#six-words','Watch Six Words'),
  body:panel('Pick a length <em>and a cast.</em>','A skit, a spokesperson or a product story costs the same. Choose one commercial or six at the same length. Select a price to start an inquiry.',
    rateTable(commercial)+rateTable(commercial,true)+`<p>${castNote}</p>`+link('#series','Explore characters and episodes'))+
    sixWords+universe+
    strip('Production','From script to <em>final cut.</em>',production,[link(urls.monthly,'See monthly content'),link(urls.creative,'Compare video options')],'production')+
    ending('What should people <em>picture?</em>',studio+' Tell us what you sell, who it’s for and where the ad will run.',inquiry('commercial','creative',commercial.name),'Plan my commercial')
})
function planOption(rtv) {
  const monthly = rtv ? cast(subscription.rate) : subscription.rate
  const label=rtv?'With RTV cast':'Standard production'
  const price=money(monthly)+'/mo'
  const total=money(monthly*3)
  const title=`Monthly Content Package · ${label} · ${price} · 3 months minimum`
  return priceLink(inquiry(rtv?'monthly-cast':'monthly','creative',title),label,price,`${total} minimum over 3 months`,title)
}
const monthly = page({
  label:subscription.name,title:'Monthly video production package for businesses',
  description:'Six videos a month, each up to 30 seconds. Four animated promos or explainers and two commercials for $1,750/month or $1,575 with RTV cast. Three-month minimum.',
  headline:'Six videos. <em>One monthly plan.</em>',image:'studio.webp',
  opening:'Give customers a reason to notice you, answer their questions and show them what to do next. We plan and produce six ready-to-post videos each month.',
  primary:'See the monthly plan',secondary:link('#example','See a sample month'),
  body:panel('What you get <em>each month.</em>','Monthly planning, four animated promos or explainers and two cinematic commercials. Each video runs up to 30 seconds.',
    `<div class="picks">${planOption(false)}${planOption(true)}</div>
     <p><strong>Three-month minimum.</strong> Feature RTV characters in both commercials to save 10% on the entire monthly package.</p><p>We produce and deliver the videos. You handle posting and ad placement.</p>`)+
    strip('Sample month · Outdoor lighting','One installation. <em>Six stories.</em>',
      '<strong>Four animated videos</strong> show how the lights look in daylight, how to change colors, what installation involves and how to request an estimate.</p><p><strong>Two commercials</strong> show the same home lit for a backyard dinner and the first night of the holidays.',
      [link(urls.promo+'#one-car','Watch an animated example'),link(urls.film+'#six-words','Watch a commercial')])+
    options('monthly')+
    ending('What’s coming up <em>next month?</em>','Bring an upcoming offer or the service you’d like to sell more often. We’ll map out the first six videos together.',inquiry('monthly-plan','creative',subscription.name),'Discuss my monthly plan')
})



const consulting = page({
  label:'Business and AI consulting',title:'Business and AI consulting, training and automation',service:'operations',
  description:'Start with a free 30-minute call. Compare hourly consulting, a $795 process review and hands-on AI workshops. Automation projects are quoted individually.',
  headline:'Where does the work <em>slow down?</em>',image:'clay.webp',
  opening:'Maybe a quote takes three days because someone has to check four systems. Walk me through the last one on a free 30-minute call. We’ll figure out what’s worth fixing first.',
  primary:'See consulting options',secondary:book.replace('Book a call','Book a free call'),
  body:panel('Start with <em>one decision.</em>','Bring a sales question, a process that keeps stalling or a task your team wants to try with AI.',
    list(
      entry('Consulting · $165/hour','Work through a sales, operations or AI decision together and leave with a clear next step.',link(inquiry('hourly','other','Business and AI consulting · $165/hour'),'Discuss a decision')),
      entry('Process review · $795','We trace one workflow from start to finish. You get a short list of bottlenecks and fixes in priority order.',link(inquiry('review','operations','Process review · $795'),'Review a process')),
      entry('Team AI workshop','<strong>From $5,000.</strong> We prepare examples from your business, lead hands-on training and deliver a reusable playbook and a follow-up session.',link(inquiry('workshop','operations','Team AI workshop · From $5,000'),'Plan a workshop')),
      entry('Ongoing partnership','For regular help, agree on a business goal and choose hourly consulting or a proposal tailored to the work.',link(inquiry('partnership','partner','Ongoing partnership · By quote'),'Discuss a partnership'))
    ),'pricing',link('#automation','Explore automation'))+
    strip('Workflow automation · By quote','Still copying <em>the same details?</em>','A website inquiry can update your CRM, assign a follow-up and prepare a reply for review. Show us the tools you use and where a person should step in. We’ll quote the work after that conversation.',
      [link(inquiry('automation','operations','Workflow automation and integrations · By quote'),'Discuss an automation','btn'),link('/services/follow-up','Explore follow-up')],'automation')+
    ending('Bring one example <em>from this week.</em>','Start with a free 30-minute conversation. We’ll talk through what happened and what a better outcome would look like.',inquiry('consultation','other','Introductory consultation · Free 30-minute call'),'Ask a question')
})

// Keep existing service bookmarks, capabilities, project links, calendar and footer.
const guide = panel('What do you <em>need next?</em>','Compare the work, see examples and choose a starting point. You can ask about a specific price or talk it through on a free 30-minute call.',
  `<div class="guideLinks">${[
    [urls.site,'Website design','Three builds · One-time or managed'],
    [urls.promo,animated.name,'From $250'],
    [urls.film,'Cinematic Commercials','From $650 · $585 with RTV cast'],
    [urls.monthly,subscription.name,'Six videos per month'],
    [urls.consult,'Business and AI consulting','Hourly, process review or workshop'],
    [urls.consult+'#automation','Workflow automation','By quote']
  ].map(([href,name,note])=>`<a href="${href}"><span>${name}<small>${note}</small></span><span aria-hidden="true">↗</span></a>`).join('')}</div>`,'pricing',
  link(urls.creative,'Compare all video services'))
const index = {...base.services,
  title:'Services and pricing | RelevAInt',
  description:'Compare website builds, monthly website care, video production and consulting. Explore examples and discuss automation, sales systems and follow-up.',
  html:base.services.html
    .replace('href="#capabilities" class="btn" >Browse services','href="#pricing" class="btn" >See services and prices')
    .replace('<section class="paper" id="capabilities"',guide+'<section class="paper" id="capabilities"')
    .replace('Choose a <em>starting point.</em>','Explore the <em>details.</em>')
    .replace('Keep an eye on what matters after launch. We agree on what to monitor, when to report it and how much time to reserve for changes.','Care is included with managed websites or available for $149/month after a one-time build.')
    .replace('Hosting, form and checkout checks, inquiry reports and a defined improvement allowance.',care)
    .replace('href="/how-we-work" class="line" >Compare engagements','href="/services/websites#care" class="line" >Compare care options')
}
const contact = {...base.contact,html:base.contact.html
  .replace('aria-label="Clear example"','aria-label="Clear selection"')
  .replace('<script defer src="/contact.js">',`<script type="application/json" id="offers">${JSON.stringify(choices).replace(/</g,'\\u003c')}</script><script defer src="/contact.js">`)}


export default {
  ...base, services:index, contact,
  'services/websites':websites,
  'services/creative':creative,
  'services/animated-promo-explainer':promo,
  'services/cinematic-commercials':commercials,
  'services/monthly-content':monthly,
  'services/consulting':consulting
}
