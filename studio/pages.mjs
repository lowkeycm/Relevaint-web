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
  if (Object.hasOwn(choices,id) && (choices[id].service!==service || choices[id].title!==title)) throw Error('Conflicting offer '+id)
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
    benefit:'Show your services, photos and reviews, with tap-to-call links and an inquiry form that goes to your inbox.'},
  {id:'visibility',name:'Local Visibility',pages:10,buy:3995,setup:1000,monthly:299,
    benefit:'Add pages for the work you do and the towns you serve, Google Search Console and Analytics. Send inquiries to your inbox or one compatible CRM.'},
  {id:'intake',name:'Project Intake',pages:20,buy:7500,setup:3500,monthly:599,
    benefit:'Includes Local Visibility plus a guided form for budget, timing and job details. Route requests by service or area. Your team sets the price.'}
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
  const need={presence:'Help referrals choose you.',visibility:'Reach nearby customers.',intake:'Get the details you need for a quote.'}
  return entry(need[t.id],`${t.benefit} <strong>${t.name} · Up to ${t.pages} pages.</strong>`,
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
    const purpose = {promo:'People ask the same question before they buy.',film:'Customers need to see it in action.',monthly:'You’re always scrambling for something to post.'}
    const detail = {promo:'Show what’s included or how a product works with animated graphics and narration.',film:'Put your product in a familiar situation so the viewer can picture using it.',monthly:'We plan and produce four animated promos or explainers and two commercials a month. Each runs up to 30 seconds. Three-month minimum.'}
    return entry(purpose[v.id],detail[v.id],`<p class="budget"><strong>${v.name}</strong> · ${price}</p>`+link(urls[v.id],v.rate?'See a sample month':'Watch an example and compare prices'))
  }))
}
const options = skip => panel('More ways to <em>tell the story.</em>',studio,videoIndex(skip),'formats',link('/work/rtv-ai-studios','Meet RTV AI Studios'))
function rateTable(video,rtv=false,example=null) {
  const count = video.id==='episode'?4:6
  const label = rtv?'With RTV cast':video.id==='promo'?'Animated Promo/Explainer':example?'Cinematic Commercial':'Standard production'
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
  return `<table class="rates"><caption>${example?link(example,label+' ↗','rateExample'):label}</caption>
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
      entry('Which option makes sense for your business?','Talk through a sales, operations or AI decision and leave with a clear next step. <strong>Consulting is $165/hour.</strong>',link(inquiry('hourly','other','Business and AI consulting · $165/hour'),'Discuss a decision')),
      entry('Where does the work stall?','We trace one workflow from start to finish. You get a short list of bottlenecks and fixes in priority order. <strong>A process review is $795.</strong>',link(inquiry('review','operations','Process review · $795'),'Review a process')),
      entry('How can the team use AI in its daily work?','We prepare examples from your business, lead hands-on training and provide a reusable playbook and a follow-up session. <strong>Team AI workshops start at $5,000.</strong>',link(inquiry('workshop','operations','Team AI workshop · From $5,000'),'Plan a workshop')),
      entry('Ongoing partnership','For regular help, agree on a business goal and choose hourly consulting or a proposal tailored to the work.',link(inquiry('partnership','partner','Ongoing partnership · By quote'),'Discuss a partnership'))
    ),'pricing',link('#automation','Explore automation'))+
    strip('Workflow automation','Still copying <em>the same details?</em>','A website inquiry can update your CRM, assign a follow-up and prepare a reply for review. Show us the tools you use and where a person should step in. We’ll quote the work after that conversation.',
      [link(inquiry('automation','operations','Workflow automation and integrations · By quote'),'Discuss an automation','btn'),link('/services/automation','See a workflow example')],'automation')+
    ending('Bring one example <em>from this week.</em>','Start with a free 30-minute conversation. We’ll talk through what happened and what a better outcome would look like.',inquiry('consultation','other','Introductory consultation · Free 30-minute call'),'Ask a question')
})


function offerLink(id, label, style='line') {
  return link(`/contact?service=${choices[id].service}&amp;offer=${id}`,label,style)
}

const automation = page({
  label:'Workflow automation',service:'operations',title:'Workflow automation and integrations for small businesses',
  description:'See how a website inquiry can become a work order without typing the same details twice. Bring your existing tools to a free introductory call for a custom quote.',
  headline:'How many times do you <em>type that address?</em>',image:'sector3.webp',
  opening:'Your customer already filled out the form. We connect the tools you use so their details follow the job from the first request to the crew’s work order.',
  primary:'See how it works',secondary:offerLink('automation','Discuss my workflow'),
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
function situation(id,headline,body,price,extra=''){
  return `<article id="${id}"><h3>${headline}</h3><p>${body}</p><p class="budget">${price}</p>${extra}</article>`
}
function proof(to,img,label) {
  return `<a href="${to}" class="goalProof"><span><img src="/media/${img}" class="rise" alt="" loading="lazy"></span>
    <span>${label} <span aria-hidden="true">↗</span></span></a>`
}
const webOptions = fold('Compare all three website plans',
  `<p>Each site includes mobile design, page titles, a sitemap and a contact form. Choose a one-time handoff or a managed plan with hosting and care for 12 months. Select a price to ask about that plan.</p>`+
  sites.map(t=>`<div class="miniPlan"><h4>${t.name} · Up to ${t.pages} pages</h4>
    <p>${t.benefit}</p>
    ${offerLink(t.id+'-build',money(t.buy)+' one time','rateJump')}
    ${offerLink(t.id+'-managed',`${money(t.setup)} setup + ${money(t.monthly)}/month for 12 months`,'rateJump')}
    <small>${money(t.setup+t.monthly*12)} total in year one on the managed plan</small></div>`).join('')+
  `<p id="care">With a one-time build you arrange hosting or add care for $149/month. Care includes hosting, monthly form testing and up to 30 minutes of text or photo updates each month.</p>`+
  link(urls.site,'Website examples and care details'))
const videoOptions=fold('Compare video prices',
  `<p>Choose an animated promo or explainer for a quick answer to a common question. Choose a commercial for a story with actors. Select a price to ask about a video or a set.</p>`+
  rateTable(animated,false,urls.promo)+rateTable(commercial,false,urls.film)+rateTable(commercial,true)+
  `<p>Feature an existing RTV character in each commercial for the cast rate. The 10% savings are included.</p>
   <p><strong>Need something to post every week?</strong> Get four animated videos and two commercials each month, up to 30 seconds each. Three-month minimum.</p>
   ${planOption(false)}${planOption(true)}
   <p>Use RTV characters in both commercials for the reduced monthly rate.</p>`+
  link(urls.monthly,'See a sample month'))

const attract=goalSection(0,'Give the right customer <em>a reason to call.</em>',
  situation('web','People look you up but still aren’t sure you’re a fit.',
    'We put your services, photos and reviews together so a customer can see a job like theirs and ask for an estimate. Need to reach nearby buyers? Add pages for the towns you serve.',
    `<strong>Websites start at ${money(sites[0].buy)}</strong> once or ${money(sites[0].setup)} setup + ${money(sites[0].monthly)}/month for 12 months. Service and location pages are included with Local Visibility and Project Intake.`,
    webOptions)+
  situation('creative','Customers only see the difference in person.',
    'If people ask why one option costs more, show them. A short video can put two finishes side by side or walk through what’s included in your premium service.',
    `<strong>Animated promos and explainers</strong> from ${money(animated.rates[0][1])}. Commercials from ${money(commercial.rates[0][1])}, or ${money(cast(commercial.rates[0][1]))} with the RTV cast.`,
    videoOptions),
  proof('/work/total-detailing','detail.jpg','See how Total Detailing shows its work'),'Talk about attracting customers')

const close=goalSection(1,'Keep the sale moving <em>after the first call.</em>',
  situation('intake','You need three calls just to price a job.',
    'A guided form collects the scope, budget and timing up front. The request goes to the right person by service or area. Your team sets the price.',
    `<strong>Project Intake website</strong> · ${money(sites[2].buy)} once or ${money(sites[2].setup)} setup + ${money(sites[2].monthly)}/month for 12 months.`)+
  situation('sales','Estimates sit in someone’s inbox.',
    'We set up your sales system so every open estimate has an owner, a follow-up date and the conversation so far. When the customer replies, reminders stop and your team takes over.',
    '<strong>CRM setup and follow-up</strong> · Quoted after we review your sales process.'),
  proof('/services/creative#six-words','house2.webp','Watch a lighting estimate play out'),'Talk about my sales process')

const simplify=goalSection(2,'Give your team <em>time back.</em>',
  situation('operations','A customer fills out a form. Then you fill it out again.',
    'We connect your website, customer records and work orders so the details travel with the job. Your team checks exceptions instead of copying every line.',
    '<strong>Workflow automation</strong> · We quote the work after checking which tools you use.',
    link('/services/automation','See a work order example'))+
  situation('advice','You know a task takes too long. Where do you start?',
    'Walk through one recent job with us. We’ll help you decide which step to simplify first and where AI could help. For a full process review, you get the fixes in priority order.',
    '<strong>Consulting</strong> · $165/hour. A review of one process is $795.',
    fold('What if the whole team needs help?',`<p>We use examples from your business to teach your team how to do the work. A hands-on AI workshop includes preparation, a reusable playbook and a follow-up session.</p>
      <p><strong>Team workshops start at $5,000.</strong> Ongoing consulting is quoted separately.</p>${link(urls.consult,'See consulting options')}`)),
  proof('/work/relevaint-os','sector1.webp','See how we organize our own work'),'Talk through a task')

const index={...base.services,pic:'/media/sector0.webp',
  title:'Services and pricing | RelevAInt',
  description:'Attract more customers, close more sales or simplify operations. See how websites, video, sales follow-up and automation help, with prices and examples.',
  html:`${before}<main id="main">${intro}<div id="capabilities"><div id="pricing">${attract}${close}<div id="custom">${simplify}</div></div></div>
    ${ending('Not sure where <em>to start?</em>','Bring one missed inquiry, one stalled estimate or one task you keep putting off. We’ll work through it with you on a free 30-minute call.','/contact','Tell us what happened')}</main>${after}`
}
const contact = {...base.contact,html:base.contact.html
  .replace('aria-label="Clear example"','aria-label="Clear selection"')
  .replace('<script defer src="/contact.js">',`<script type="application/json" id="offers">${JSON.stringify(choices).replace(/</g,'\\u003c')}</script><script defer src="/contact.js">`)}


const pages = {
  ...base, services:index, contact,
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
  const html=item.html.replace(/<a href="\/services"[^>]*>Services<\/a>/,()=>menuFor(route))
  pages[route]={...item,html}
}

export default pages
