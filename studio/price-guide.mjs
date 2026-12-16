// All listed fees, minimums and priced inquiry links are rendered here.
const money = amount => '$' + amount.toLocaleString('en-US')
export const sites = [
  {id:'presence',name:'Starter Website',pages:5,buy:1995,setup:499,monthly:199,
    audience:'For businesses that rely on referrals.',
    goal:'Turn referrals into calls.',
    features:['Mobile-friendly design, photos and reviews','Tap-to-call buttons and a contact form'],
    benefit:'Show your services, photos and reviews. Visitors can call from their phones or send an inquiry to your inbox.'},
  {id:'visibility',name:'Local Search Website',pages:10,buy:3995,setup:1000,monthly:299,
    audience:'For local businesses that want more calls from Google.',
    goal:'Help nearby customers find you.',
    features:['Pages for your services and locations','Track which pages bring in leads','Send leads to one compatible CRM'],
    benefit:'Everything in the Starter Website, plus service and location pages, Google Search Console and Analytics. Receive leads by email or in one compatible CRM.'},
  {id:'intake',name:'Quote Request Website',pages:20,buy:7500,setup:3500,monthly:599,
    audience:'For teams that price each job individually.',
    goal:'Get the details you need to quote.',
    features:['Collect job details, timing and budget','Route leads by service or area'],
    benefit:'Everything in the Local Search Website, plus a guided quote request form. Job details, timing and budget go to the right person by service or area.'}
]
const priceLink = (url, label, price, note, accessible) =>
  `<a class="pricePick" href="${url}" aria-label="Ask about ${accessible}">
    <span>${label}<small>${note}</small></span><strong>${price}</strong><span aria-hidden="true">↗</span>
  </a>`
const videos = [
  {id:'promo',name:'Animated Promo/Explainer',rates:[[30,250,1000],[60,450,1750]]},
  {id:'film',name:'Cinematic Commercial',rates:[[30,650,2250],[60,1000,3500]]},
  {id:'monthly',name:'Monthly Content Package',rate:1750}
]
const [animated,commercial,subscription] = videos
const cast = n=>Math.round(n*0.9)
const castNote = 'Use an existing RTV character like Truth or YOLO to save 10%. For a package, feature the cast in every commercial or episode. Cast prices already include the savings.'
const episode={id:'episode',name:'Cinematic Universe episode',rates:[[90,1800,4000]]}

export function priceGuide({inquiry,link,book}){
  function websiteTier(t) {
    const once = money(t.buy)
    const amount = money(t.monthly)+'/mo'
    const setup = money(t.setup)+' setup'
    const total = money(t.setup+12*t.monthly)
    const handoff = `${t.name} · ${once} one-time build`
    const managed = `${t.name} · ${setup} + ${amount} for 12 months`
    return `<article id="${t.id}" class="scope"><h3>${t.name}</h3><span>Up to ${t.pages} pages</span><p><strong>${t.goal}</strong> ${t.benefit}</p><div class="picks">${priceLink(inquiry(t.id+'-build','web',handoff),'One-time build',once,'You manage it after launch',handoff)}
      ${priceLink(inquiry(t.id+'-managed','web',managed),'Managed plan · 12 months',amount,`${setup}<br>${total} in year one`,managed)}</div></article>`
  }
  function rateTable(video,rtv=false) {
    const count = video.id==='episode'?4:6
    const label = rtv?'With RTV cast':video.id==='promo'?'Motion graphics':'Standard production'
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
  function planOption(rtv) {
    const monthly = rtv ? cast(subscription.rate) : subscription.rate
    const label=rtv?'With RTV cast':'Standard production'
    const price=money(monthly)+'/mo'
    const total=money(monthly*3)
    const title=`Monthly Content Package · ${label} · ${price} · 3 months minimum`
    return priceLink(inquiry(rtv?'monthly-cast':'monthly','creative',title),label,price,`${total} minimum over 3 months`,title)
  }

  const consultRates=[
    ['hourly','other','Consulting','$165/hour','Work through one sales, operations or AI decision.'],
    ['review','operations','Process review','$795','One workflow, with a prioritized list of fixes.'],
    ['workshop','operations','Team AI workshop','From $5,000','Preparation, hands-on training, a playbook and a follow-up session.'],
    ['partnership','partner','Ongoing partnership','By quote','Regular help with agreed priorities and a defined scope.'],
    ['automation','operations','Workflow automation and integrations','By quote','Connect the tools you use and keep the approvals you need.'],
    ['sales-setup','sales','Sales Process & Lead Management','By quote','Choose a sales review, CRM setup and training, or ongoing sales operations support.']
  ]
  const consultation=consultRates.map(([id,service,name,rate,scope])=>{
    const title=(id==='hourly'?'Business and AI consulting':name)+' · '+rate
    return priceLink(inquiry(id,service,title),name,rate,scope,title)
  }).join('')
  const shortcuts=[
    ['websites','Websites'],['video','Video production'],['monthly','Monthly video'],['consulting','Consulting &amp; automation']
  ].map(([id,name])=>link('#'+id,name,'priceJump')).join('')
  return `<div class="guideTop" data-sc-act="flow"><div class="wrap">
      <h1>Service <em>pricing</em></h1>
      <p>Choose a service to compare options. Select a price to ask about it. All prices are in US dollars.</p>
      <div class="priceShortcuts">${shortcuts}</div>
    </div></div>
    <section class="paper sales priceGroup" id="websites"><div class="wrap">
      <div class="guideHeading"><h2>Websites</h2>${link('/services/websites#options','Which website fits my business?')}</div>
      <p>Choose a website, then decide who’ll look after it. Pay once and manage it yourself, or have us handle hosting and care with a <strong>12-month commitment</strong>.</p>
      <div class="scopeGrid">${sites.map(websiteTier).join('')}</div>
      <p class="siteBase">Every site works on phones and includes a contact form, search-friendly page titles and a sitemap to help search engines find your pages.</p>
      <div id="care" class="aftercare">
        <div><h3>After a one-time build</h3><p>You can arrange hosting and updates yourself or add care for <strong>$149/month</strong>. Care includes hosting, monthly form testing and up to 30 minutes of text or photo edits each month.</p>
        ${link(inquiry('website-care','care','Website care · $149/month'),'Ask about website care')}</div>
        <div><h3>With a managed plan</h3><p>The same website care is included in your monthly payment. The Local Search and Quote Request websites include monthly traffic and inquiry reports. The Quote Request Website also includes one page or form improvement each month.</p></div>
      </div>
      <p class="guideNote">The quote request form collects the details you need to price the job. Instant estimates, booking systems and online stores require a separate quote.</p>
      ${link('/contact?service=web','Ask about a new or existing website')}
    </div></section>
    <section class="paper sales priceGroup" id="video"><div class="wrap">
      <h2>Video production</h2>
      <p>RTV AI Studios produces your videos. Each includes a script, visuals, voiceover, music, sound, editing, captions and one finished format. Six-video sets use the same length for all six.</p>
      <div class="pricePair">
        <div id="animated"><h3>Animated Promo/Explainer</h3>${rateTable(animated)}
          <p>Promos and explainers use the same rates. Ask us about longer videos or a mix of motion graphics and cinematic scenes.</p></div>
        <div id="commercials"><h3>Cinematic commercials</h3>${rateTable(commercial)}${rateTable(commercial,true)}</div>
      </div>
      <p class="guideNote">${castNote}</p>
      <div class="pricePair rateSection" id="monthly">
        <div><h3>Monthly Content Package</h3><p>Four animated promos or explainers and two cinematic commercials each month, up to 30 seconds each. Planning and production included. You handle posting and ad placement.</p></div>
        <div><div class="picks">${planOption(false)}${planOption(true)}</div>
          <p><strong>Three-month minimum.</strong> Use RTV characters in both commercials to save 10% on the entire monthly package.</p></div>
      </div>
      <div class="pricePair rateSection" id="series">
        <div><h3>Cinematic Universe</h3><p>Episodes run 90 seconds or longer. Choose one episode or four. For the cast rate, include an RTV character in each episode.</p>
          <p>Custom character setup is a one-time fee, separate from production.</p>
          <div class="picks">${priceLink(inquiry('avatar','creative','Brand Avatar · $1,500 setup'),'Brand Avatar','$1,500','One character with a distinct look and voice.','Brand Avatar setup for $1,500')}
            ${priceLink(inquiry('universe','creative','Brand Universe · $3,500 setup'),'Brand Universe','$3,500','An original cast and their world.','Brand Universe setup for $3,500')}</div>
        </div><div>${rateTable(episode)}${rateTable(episode,true)}</div>
      </div>
    </div></section>
    <section class="paper sales priceGroup" id="consulting"><div class="wrap pricePair">
      <div><h2>Consulting <em>&amp; automation</em></h2><p>Start with a free 30-minute conversation. You’ll know the scope and price before custom work starts.</p>
        <div class="actions">${book.replace('class="book"','class="btn"').replace('Book a call','Book a free call')}</div></div>
      <div class="picks">${consultation}</div>
    </div></section>`
}
