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
const videos = [
  {id:'promo',name:'Animated Promo/Explainer',rates:[[30,250,1000],[60,450,1750]]},
  {id:'film',name:'Cinematic Commercial',rates:[[30,650,2250],[60,1000,3500]]},
  {id:'monthly',name:'Monthly Content Package',rate:1750}
]
const tabs = [['websites','Websites'],['video','Video production'],['consulting','Consulting'],['automations','Automations']]
const samples = [
  ['animated','Animated promos & explainers','Explain a service or show what’s included in an offer.','coach','concept','video/coach','The One Car'],
  ['commercials','Cinematic commercials','Show customers what changes when they hire you.','creative/comfort-solutions','comfort','video/comfort','RTV Comfort Solutions'],
  ['monthly','Monthly Content Package','Get four animated videos and two commercials each month, up to 30 seconds each.','vp-cookies','cookies','video/cookies','Traci’s Cookies']
]
function switcher(label,options){
  return `<fieldset class="pr-switch"><legend>${label}</legend>${options.map(([key,title],i)=>`<button type="button" data-value="${key}" aria-pressed="${!i}">${title}</button>`).join('')}</fieldset>`
}
export function priceGuide({inquiry,link,book}){
  function pick(key,id,topic,title,price,note,cta){
    return `<div class="pr-pick" data-rate="${key}"><strong>${price}</strong><small>${note}</small>
      <a class="pr-action" href="${inquiry(id,topic,title)}" aria-label="${cta} — ${title}">${cta} ↗</a></div>`
  }
  function website(t,i){
    const setup=money(t.setup)+' setup', amount=money(t.monthly)+'/mo', once=money(t.buy)
    const items=[`Up to ${t.pages} pages`,i?'Everything in '+sites[i-1].name:'Search-friendly titles and sitemap',...t.features]
    return `<article id="${t.id}" class="pr-card">${i===1?'<span class="pr-tag">Recommended</span>':''}
      <h3>${t.name}</h3><p>${t.goal}</p>
      <div aria-live="polite">
      ${pick('managed',t.id+'-managed','web',`${t.name} · ${setup} + ${amount} for 12 months`,amount,`${setup} · 12-month commitment<br>${money(t.setup+t.monthly*12)} in year one, including care`,'Get started')}
      ${pick('build',t.id+'-build','web',`${t.name} · ${once} one-time build`,once,'One-time build<br>Manage it yourself or add website care','Get started')}
      </div><ul>${items.map(item=>`<li>${item}</li>`).join('')}</ul></article>`
  }
  function video(v,i){
    const [id,name,why,file,poster,cc,title]=samples[i]
    const monthly=!!v.rate
    const rates=(v.rates||[[30,v.rate]]).flatMap(([length,...prices])=>prices.flatMap((base,j)=>
      (i?[false,true]:[false]).map(cast=>{
        const n=cast?Math.round(base*.9):base
        const suffix=cast?'-cast':'', qty=j?6:1
        if(monthly){
          const label=cast?'With RTV cast':'Standard production'
          return pick(cast?'cast':'standard','monthly'+suffix,'creative',`${v.name} · ${label} · ${money(n)}/mo · 3 months minimum`,money(n)+'/mo',`Three-month minimum · ${money(n*3)} total`,'Discuss my monthly plan')
        }
        const choice=`${v.name} · ${qty===1?'1 video':'6 videos'} · Up to ${length} sec${cast?' · RTV cast':''} · ${money(n)}`
        return pick([length,qty,...(i?[cast?'cast':'standard']:[])].join('-'),`${v.id}-${length}-${qty}${suffix}`,'creative',choice,money(n),j?'Total for six videos of the same length':'Total for one video','Plan my video'+(j?'s':''))
      }))).join('')
    return `<article class="pr-card" id="${id}">
      <video controls playsinline preload="none" aria-label="Example — ${title}" poster="/media/video/${poster}.webp" src="/media/${file}.mp4"><track kind="captions" srclang="en" label="English" src="/media/${cc}.vtt"></video>
      <h3>${name}</h3><p>${why}</p>
      <details><summary>View pricing</summary>
      ${monthly?'<p>Planning and production included. You handle posting and ads.</p>':switcher('Length per video',[[30,'Up to 30 sec'],[60,'Up to 60 sec']])+switcher('Quantity',[[1,'One video'],[6,'Six videos']])}
      ${i?switcher('Production',[['standard','Standard'],['cast','RTV cast −10%']])+`<p>Feature an existing RTV character ${monthly?'in both commercials to save 10% on the monthly package.':'in each commercial to save 10%.'}</p>`:''}
      <div aria-live="polite">${rates}</div></details>
      <div class="pr-start">From ${money(v.rate||v.rates[0][1])}${monthly?'/mo':''} · Standard</div>
    </article>`
  }
  const consultRates=[
    ['hourly','other','Consulting','$165/hour','Work through one sales, operations or AI decision.'],
    ['review','operations','Process review','$795','One workflow, with a prioritized list of fixes.'],
    ['workshop','operations','Team AI workshop','From $5,000','Preparation, hands-on training, a playbook and a follow-up session.'],
    ['partnership','partner','Ongoing partnership','By quote','Regular help with agreed priorities and a defined scope.'],
    ['automation','operations','Workflow automation and integrations','By quote','Send new orders to your team automatically and flag exceptions for approval.'],
    ['sales-setup','sales','Sales Process & Lead Management','By quote','Choose a sales review, CRM setup and training, or ongoing sales operations support.']
  ]
  function advice(key,heading,items){
    return `<section class="pr-panel" id="${key}"><h2>${heading}</h2>
      <div class="pr-grid pr-advice">${items.map(([id,service,name,rate,scope])=>{
        const title=(id==='hourly'?'Business and AI consulting':name)+' · '+rate
        return `<article class="pr-card" id="${id}"><h3>${name}</h3><p>${scope}</p>
        <strong>${rate}</strong>${link(inquiry(id,service,title),rate==='By quote'?'Request a quote ↗':'Discuss this option ↗','pr-action')}</article>`
      }).join('')}</div>
      <div class="pr-head"><p>Start with a free 30-minute conversation. You’ll know the scope and price before work starts.</p>${book.replace('Book a call','Book a free call')}</div></section>`
  }
  return `<div class="pr-shell"><div class="wrap">
    <h1>Service <em>pricing</em></h1>
    <nav class="pr-tabs" aria-label="Pricing by service">${tabs.map(([key,label])=>link('#'+key,label,'pr-tab')).join('')}</nav>
    <section class="pr-panel" id="websites">
      <div class="pr-head"><h2>Websites</h2>${switcher('Payment options',[['managed','Managed monthly'],['build','One-time purchase']])}</div>
      <div class="pr-grid">${sites.map(website).join('')}</div>
      <details id="compare"><summary>Compare all website features</summary>
      <table><thead><tr><th>Included</th><th>Starter</th><th>Local Search</th><th>Quote Request</th></tr></thead>
      <tbody>${sites.flatMap((t,i)=>t.features.map(f=>`<tr><th scope="row">${f}</th>${sites.map((_,j)=>`<td>${j>=i?'✓':'—'}</td>`).join('')}</tr>`)).join('')}</tbody></table>
      <p>All sites include search-friendly titles and a sitemap. Local Search and Quote Request include Google Search Console and Analytics. Instant estimates, booking systems and online stores require a separate quote.</p>
      ${link('/services/websites#options','Which website fits my business?')}</details>
      <details id="care"><summary>What’s included in website care?</summary>
      <p>Hosting, monthly form tests and up to 30 minutes of text or photo changes each month. Care comes with managed plans or costs $149/month after a one-time build.</p>
      <p>Managed Local Search and Quote Request plans include monthly traffic and inquiry reports. Managed Quote Request also includes one page or form improvement each month.</p>
      ${link(inquiry('website-care','care','Website care · $149/month'),'Ask about website care')}</details>
      ${link('/contact?service=web','Ask about a new or existing website')}
    </section>
    <section class="pr-panel" id="video"><h2>Video production</h2>
      <p>Every video includes a script, visuals, voiceover, music, editing, captions and one finished format. Produced by RTV AI Studios.</p>
      <div class="pr-grid">${videos.map(video).join('')}</div>
      ${link('/contact?service=creative','Ask about a longer or custom video')}</section>
    ${advice('consulting','Consulting &amp; training',consultRates.slice(0,4))}
    ${advice('automations','Automations',consultRates.slice(4))}
    <p class="pr-usd">All prices in US dollars.</p>
  </div></div>`
}
