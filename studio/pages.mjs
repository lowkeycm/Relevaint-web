import {tuneImages} from './media-policy.mjs'
// Compile the sales routes alongside the launch pages. Only trusted site content enters the HTML.
import {priceGuide,sites} from './price-guide.mjs'
import {websiteGuide,formatGuide,specialtyGuide} from './buyer-guides.mjs'
import {automationPage,consultingPage} from './operations.mjs'
import {salesProcessPage} from './sales-follow-up.mjs'
import {serviceFilm} from './service-film.mjs'
import {videoPage} from './video-production.mjs'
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
  sales:'/services/sales-process-lead-management',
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
// Compiled pages and the original launch templates share one closing scene.
const glassOpening = `<section class="closing glassScene" data-sc-act="flow"><div class="wrap"><div>
  <span class="glassMark" aria-hidden="true">${signature}</span>`
const ending = (title,copy,href,label) => `${glassOpening}
  <h2>${title}</h2><p>${copy}</p>${actions(link(href,label,'btn'),book)}
</div></div></section>`
function page({title,description,service='creative',label,headline,opening,image,alt='',film,primary,target,secondary,body}) {
  const pic = '/media/'+image
  const artwork = `<img class="rise" src="${pic}" alt="${alt}" fetchpriority="high">`
  const lead = film ? film.trigger('leadPic website-film',artwork) : `<div class="leadPic">${artwork}</div>`
  const hero = `<section class="editorial" data-sc-act="flow"><div class="wrap">
    <div><span class="k teal">${label}</span><h1>${headline}</h1><p>${opening}</p>
    ${actions(link(target,primary,'btn'),secondary || book)}</div>
    ${lead}
  </div></section>`
  return {cls:'servicePage',service,title:title+' | RelevAInt',description,pic,
    html:`${before}<main id="main">${hero}${body}</main>${film?.dialog || ''}${after}`}
}


const pricing={
  cls:'pricePage',service:'',pic:'/media/sector0.webp',title:'Website, video, consulting and automation pricing | RelevAInt',
  description:'Compare one-time and managed websites, video packages, consulting, training and automation. Find out which services require a custom quote.',
  html:`${before}<main id="main">${priceGuide({inquiry,link,book})}</main>${after}<script defer src="/pricing.js"></script>`
}
const cost=(section,label)=>`<a class="line" id="pricing" href="/pricing#${section}">${label}</a>`

const websites = page({
  film:serviceFilm({
    id:'website-film', file:'websites', title:'Website design and development',
    label:'How a website turns searches into calls', seconds:80
  }),
  service:'web',label:'Website design and development',title:'Website design for small businesses',
  description:'See how a website can help local customers find you, compare your work and request an estimate. Compare three website packages for your business.',
  headline:'Your site looks great. <em>Where are the calls?</em>',image:'painting-billboard.webp',
  alt:'A beautifully lit billboard advertising exterior painting in an empty desert.',
  opening:'A website nobody visits is a billboard in the desert. Getting found is the first step. Once people arrive, they need a reason to choose you and an easy way to reach you.',
  primary:'Compare packages',target:'#options',secondary:cost('websites','See website pricing'),
  body:websiteGuide(sites)+
    ending('Already have <em>a website?</em>','Let’s talk about your goals and how to improve your site.','/contact?service=web','Send a message')
})

const heroFilm = `<section class="cinema" id="one-car" data-sc-act="flow"><div class="wrap premiere promoSample">
  <div><span class="k teal">Heritage Coach · Campaign concept</span><h2>The One <em>Car.</em></h2>
    <p>How do you introduce a specialty vehicle in half a minute? See how the words, images and timing carry one idea from the opening frame to the close.</p>
    ${actions('<button class="btn" data-watch>Watch the film</button>',link('/work/heritage-coach','See the project'))}
  </div><div class="reel wideReel"><video controls playsinline preload="none" poster="/media/coach.webp" aria-label="The One Car, a Heritage Coach campaign concept" src="/media/coach.mp4"></video></div>
</div></section>`

const creative = videoPage({before,after,urls,ending})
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
  description:'See how a skit, spokesperson or product story can show customers what your business does.',
  headline:'How would a customer <em>use what you sell?</em>',image:'house3.webp',
  opening:'An outdoor lighting company can show guests arriving at a house with a dark walkway, then show the same path with lighting. Customers see what would change at their own home.',
  primary:'Watch Six Words',target:'#six-words',secondary:cost('commercials','Commercial pricing'),
  body:formatGuide('commercial')+
    sixWords+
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

function offerLink(id, label, style='line') {
  return link(`/contact?service=${choices[id].service}&amp;offer=${id}`,label,style)
}
const consulting=consultingPage({before,after,ending,inquiry,offerLink})
const automation=automationPage({before,after,ending})
const salesSetup='/contact?service=sales&amp;offer=sales-setup'
const salesProcess = salesProcessPage({before,after,ending,salesSetup})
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
  ['close','Close more sales','People reach out. Who follows up?','sector2.webp'],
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
  situation('web','Websites','Help local buyers find your services, see what your price covers and request an estimate from their phone.',link(urls.site+'#options','Compare websites'))+
  situation('creative','Video production','Let people see a result before they buy. One short video can answer a question you hear on every sales call.',link(urls.creative+'#formats','Choose a video format')),
  proof('/work/total-detailing','total-project.jpg','See the Total Detailing project'),'Discuss attracting customers')
const close=goalSection(1,'Turn more inquiries <em>into sales.</em>',
  situation('sales','Sales Process &amp; Lead Management','When a customer calls back, can anyone pick up the conversation? Give your team one place to see what the customer needs, who’s responsible and when to follow up.',
    link(urls.sales+'#customer-journey','Follow a customer')+`<div id="crm">${link(urls.sales+'#calculator','Try the sales calculator')}</div>`),
  proof('/services/cinematic-commercials#six-words','house2.webp','Watch Six Words, a film about follow-up'),'Discuss my sales process')
const simplify=goalSection(2,'Spend less time <em>doing work twice.</em>',
  situation('operations','Workflow automation','Enter the details once. Let your tools update records and schedules, and flag the decisions your team needs to make.',link('/services/automation#overview','Try a workflow'))+
  situation('advice','Consulting and training','Decide whether to change software, fix a slow process or help your team use AI on everyday work.',link(urls.consult+'#overview','Find the right help')),
  proof('/work/relevaint-os#walkthrough','sector1.webp','See how a project stays organized'),'Discuss your workflow')
const index={...base.services,pic:'/media/sector0.webp',
  title:'Services for small businesses | RelevAInt',
  description:'Attract more customers, close more sales or simplify operations. Explore websites, video, lead management and automation for your business.',
  html:`${before}<main id="main">${intro}<div id="capabilities">${attract}${close}<div id="custom">${simplify}</div></div>
    ${ending('Not sure where <em>to start?</em>','Bring one missed inquiry, stalled estimate or repetitive task to a free 30-minute call.','/contact','Tell us what happened')}</main>${after}`
}
// Carry the three homepage questions into the corresponding service explanations.
const solutions = {...base.solutions,html:base.solutions.html
  .replace('<a href="/contact?service=creative" class="btn" >Discuss this</a>',link(urls.site,'See how websites help','btn'))
  .replace('<a href="/contact?service=sales" class="btn" >Discuss this</a>',link(urls.sales,'Explore sales process &amp; lead management','btn'))
  .replace('<a href="/contact?service=operations" class="btn" >Discuss this</a>',link('/services/automation#overview','How automation works','btn'))}
const contact = {...base.contact,html:base.contact.html
  .replace('aria-label="Clear example"','aria-label="Clear selection"')
  .replace('<script defer src="/contact.js">',`<script type="application/json" id="offers">${JSON.stringify(choices).replace(/</g,'\\u003c')}</script><script defer src="/contact.js">`)}


const founderFilm = serviceFilm({
  id:'founder-film', file:'half-my-job', title:'Half My Job',
  label:'Meet Clay Mallory, founder of RelevAInt', seconds:47
})
const about = {...base.about,html:base.about.html
  .replace(/<div class="portrait">(<img [^>]+><div>.*?<\/div>)<\/div>/,
    (_,portrait)=>founderFilm.trigger('portrait founder-film',portrait))
  .replace('</main>', '</main>'+founderFilm.dialog)}

const overview = serviceFilm({
  id:'overview-film', file:'overview', seconds:240,
  title:'How RelevAInt helps', label:'How RelevAInt helps your business'
})
const home = {
  ...base[''],
  html:base[''].html
    .replace(/(<div class="actions">)([^<]*<a href="\/services".*?<\/a><a href="\/work".*?<\/a>)<\/div><\/div>\s*<a href="\/experience" class="movieLink">(<span class="play">.*?<\/span>).*?<\/a>/,
      (_, actions, links, play) => actions +
        `<a class="movieLink" href="/media/overview.mp4" aria-label="Watch how RelevAInt helps, 4 minutes" aria-haspopup="dialog" aria-controls="overview-film" data-service-film>
          ${play}<span>Watch how RelevAInt helps</span><small>4:00</small>
        </a><div class="overview-links">${links.replace('class="btn"', 'class="line"')}</div></div></div>`)
    .replace('</main>', '</main>' + overview.dialog.replace('</dialog>',
      '<div class="overview-action"><button type="button" data-book>Book a free 30-minute call <span aria-hidden="true">→</span></button></div></dialog>'))
}

const pages = {
  ...base, '':home, about, solutions, services:index, pricing, contact,
  'services/websites':websites,
  'services/creative':creative,
  'services/animated-promo-explainer':promo,
  'services/cinematic-commercials':commercials,
  'services/monthly-content':monthly,
  'services/consulting':consulting,
  'services/automation':automation,
  'services/sales-process-lead-management':salesProcess,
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
  [urls.sales,'Sales Process &amp; Lead Management']
]
function menuFor(route) {
  const current='/'+route
  const items=menuItems.map(([href,label])=>`<a href="${href}"${href===current?' aria-current="page"':''}>${label}</a>`).join('')
  return `<details class="svcNav"><summary class="${current.startsWith('/services')?'active':''}">Services<svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="m4 7 6 6 6-6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/></svg></summary>
    <div class="svcLinks">${items}</div></details>`
}
for(const [route,item] of Object.entries(pages)){

  const pricingLink = `<a href="/pricing"${route==='pricing'?' class="active" aria-current="page"':''}>Pricing</a>`
  // Link actions to the part of the destination that fulfills their promise.
  const html=item.html
    .replace('<section class="closing" data-sc-act="flow"><div class="wrap"><div>'+signature,glassOpening)
    .replace('<section class="paper proof"', '<section id="walkthrough" class="paper proof"')
    .replace('<div><h3>An ongoing partnership', '<div id="partnership"><h3>An ongoing partnership')
    .replace('href="/how-we-work" class="line" >Compare ways', 'href="/how-we-work#scope" class="line" >Compare ways')
    .replace('href="/contact?service=partner" class="line" >Explore ongoing support', 'href="/how-we-work#partnership" class="line" >Explore ongoing support')
    .replace('href="/work/relevaint-os" class="line" >Explore our internal','href="/work/relevaint-os#walkthrough" class="line" >Explore our internal')
    .replace('<details ><summary>03 &nbsp; Approval','<details id="approval"><summary>03 &nbsp; Approval')
    .replaceAll('href="/experience/projects?film=six-words"', 'href="/experience/projects?film=six-words#try"')
    .replace('href="/experience/projects" class="line" >Try a project estimate','href="/experience/projects#try" class="line" >Try a project estimate')
    .replace(/<a href="\/services"[^>]*>Services<\/a>/,()=>menuFor(route)+pricingLink)
    .replace(/(<nav aria-label="Footer">)([\s\S]*?)<a href="\/services"[^>]*>Services<\/a>/,(_,nav,first)=>nav+first+'<a href="/services">Services</a>'+pricingLink)
  pages[route]={...item,html:tuneImages(html)}
}

export default pages
