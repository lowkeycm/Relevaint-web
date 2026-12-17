import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import pages from '../studio/pages.mjs'
const html = path => pages['services/'+path].html
const pickJSON = pages.contact.html.match(/id="offers">([^<]+)<\/script>/)[1]
const offers = JSON.parse(pickJSON)
test('Every public package opens the matching form topic and links to the matching pricing section',()=>{
  const seen=new Set()
  for (const {html:markup} of Object.values(pages)) {
    for (const [,service,id] of markup.matchAll(/href="\/contact\?service=(\w+)&amp;offer=([\w-]+)"/g)){
      assert.equal(offers[id]?.service,service,id)
      assert.ok(offers[id].title.length < 240)
      seen.add(id)
    }
  }
  assert.deepEqual([...seen].sort(),Object.keys(offers).sort())
  for(const slug of ['websites','creative','animated-promo-explainer','cinematic-commercials','monthly-content','consulting']){
    assert.ok((pages.services.html+html('creative')).includes('href="/services/'+slug+'"'),slug)
    assert.ok(html(slug).includes('href="/pricing#'),slug)
  }
})
test('Website commitments, one-time builds and optional care match the menu',()=>{
  const web=pages.pricing.html
  for(const rate of ['$1,995','$3,995','$7,500','$149/month','$2,887','$4,588','$10,688','12-month commitment']){
    assert.ok(web.includes(rate),rate)
  }
  for(const [id,rate] of [['presence','$499 setup + $199/mo'],['visibility','$1,000 setup + $299/mo'],['intake','$3,500 setup + $599/mo']]){
    assert.ok(offers[id+'-managed'].title.includes(rate+' for 12 months'))
  }
})
test('Copy and selected amounts agree for singles, sets, cast discounts and monthly minimums',()=>{
  for (const [id,n,one,pack,castOne,castPack] of [
    ['promo-30',6,'$250','$1,000'],['promo-60',6,'$450','$1,750'],
    ['film-30',6,'$650','$2,250','$585','$2,025'],['film-60',6,'$1,000','$3,500','$900','$3,150'],
  ]){
    for(const [key,amount] of [['1',one],[String(n),pack],['1-cast',castOne],[n+'-cast',castPack]]){
      if(amount)assert.ok(offers[id+'-'+key].title.endsWith(' · '+amount))
      else assert.equal(offers[id+'-'+key],undefined)
    }
  }
  for (const rate of ['$1,750/mo','$1,575/mo','$5,250','$4,725','Three-month minimum'])assert.ok(pages.pricing.html.includes(rate))
})
test('The inquiry carries the selected offer, ignores invalid ids and clears a stale selection',async()=>{
  const source=readFileSync('public/contact.js','utf8')
  async function render(id,service,action){
    const nodes = {}
    const $=k=>k==='#demoOut'?null:nodes[k]??={value:'',textContent:'',focus(){},scrollIntoView(){},querySelector(){return {}}}
    $('#offers').textContent=pickJSON
    let sent
    const context={$,text:(k,v)=>{$(k).textContent=v},service,params:new URLSearchParams({offer:id}),story:'',project:'',projects:{},topics:{},detail:'',omitExample:false,sourceTag:'',ref:'',
      contextTitle:()=>context.detail,crypto:{randomUUID:()=> 'local'},AbortSignal,
      fetch:async(_,req)=>{sent=JSON.parse(req.body);return {ok:true,json:async()=>({test:true})}}}
    runInNewContext(source,context)
    if(action==='clear')$('#clear').onclick()
    if(action==='change'){$('#what').value='other';$('#what').onchange()}
    await $('#inquiry').onsubmit({preventDefault(){}})
    assert.equal($('#selection').hidden,!sent.brief.context)
    return sent.brief.context
  }
  for (const [key,{service,title}] of Object.entries(offers))assert.equal(await render(key,service),title)
  for (const key of ['__proto__','toString','unknown'])assert.equal(await render(key,'web'),'')
  assert.equal(await render('monthly','web'),'')
  for(const action of ['clear','change'])assert.equal(await render('monthly','creative',action),'')
})

test('Every header exposes direct service links and keeps the footer overview',()=>{
  for(const [key,page] of Object.entries(pages)){
    const header=page.html.match(/<header>[\s\S]*?<\/header>/)[0]
    const links=header.match(/<details class="svcNav">([\s\S]+?)<\/details>/)
    assert.ok(links, key)
    assert.ok(header.includes('href="/pricing"'),key)
    assert.match(page.html,/<footer>[\s\S]*href="\/pricing"/)
    for(const path of ['','/websites','/creative','/consulting','/automation','/sales-process-lead-management']){
      assert.ok(links[1].includes(`href="/services${path}"`),key+path)
    }
    assert.match(page.html,/<footer>[\s\S]*href="\/services"/)
  }
})

test('Service pages explain business uses and keep prices on Pricing',()=>{
  const main=pages.services.html.split('<main id="main">')[1].split('</main>')[0]
  for(const [id,label] of [['attract','Attract more customers'],['close','Close more sales'],['simplify','Simplify operations']]){
    assert.ok(main.includes(`href="#${id}"`))
    const area=main.split(`<section id="${id}"`)[1].split('</section>')[0]
    assert.ok(area.includes(label))
    assert.ok(area.includes(`href="/contact?service=${id}"`))
  }
  const services=[...main.matchAll(/<article [^>]*><h3>([^<]+)<\/h3>/g)].map(m=>m[1])
  assert.deepEqual(services,['Websites','Video production','Sales Process &amp; Lead Management','Workflow automation','Consulting and training'])
  for(const [key,page] of Object.entries(pages)){
    if(key==='services'||key.startsWith('services/'))assert.doesNotMatch(page.html,/\$\d|class="rates"|class="pricePick"/,key)
    for(const [,section] of page.html.matchAll(/href="\/pricing#([\w-]+)"/g)){
      assert.ok(pages.pricing.html.includes(`id="${section}"`))
    }
  }
  for(const [id,offer] of Object.entries(offers)){
    if(offer.title.includes('$'))assert.ok(pages.pricing.html.includes(`offer=${id}"`),id)
  }
  assert.match(html('automation'),/offer=automation"/)
})

test('The main site connects a business problem to a service, a scope and the right price',()=>{
  const body=markup=>markup.split('<main id="main">')[1].split('</main>')[0]
  const overview=body(pages.services.html),solutions=body(pages.solutions.html)
  for(const [goal,slug] of [['attract','websites'],['close','sales-process-lead-management'],['simplify','automation']]){
    assert.ok(body(pages[''].html).includes('href="/solutions#'+goal+'"'))
    assert.ok(solutions.split(`id="${goal}"`)[1].split('</section>')[0].includes('href="/services/'+slug+(goal==='simplify'?'#overview':'')+'"'))
    assert.ok(overview.includes('href="/services/'+slug+'#'+({websites:'options',automation:'overview','sales-process-lead-management':'customer-journey'})[slug]+'"'))
  }
  const web=body(html('websites'))
  const prices=body(pages.pricing.html).split('id="websites"')[1].split('</section>')[0]
  assert.ok(web.includes('href="/work/total-detailing"'))
  assert.ok(web.indexOf('id="options"')>web.indexOf('href="/work/total-detailing"'))
  assert.ok(web.split('id="options"')[1].includes('href="/pricing#websites"'))
  assert.ok(prices.includes('href="/services/websites#options"'))
  assert.ok(prices.includes('href="/contact?service=web"'))
  for (const [id,label] of [['presence','Starter Website'],['visibility','Local Search Website'],['intake','Quote Request Website']]){
    const scope=prices.split('<h3>'+label+'</h3>')[1].split('</article>')[0]
    assert.ok(web.includes(label))
    for(const payment of ['build','managed']){
      assert.ok(scope.includes(`href="/contact?service=web&amp;offer=${id}-${payment}"`))
      assert.ok(offers[id+'-'+payment].title.startsWith(label+' · '))
    }
  }
})

test('Each website recommendation leads to both purchase options for that plan',()=>{
  const guide=html('websites')
  for(const id of ['presence','visibility','intake']){
    assert.ok(guide.includes(`href="/pricing#${id}"`))
    const plan=pages.pricing.html.split(`<article id="${id}"`)[1].split('</article>')[0]
    for(const choice of ['managed','build'])assert.ok(plan.includes(`offer=${id}-${choice}"`))
  }
  assert.ok(guide.includes('href="/work/total-detailing"'))
  assert.ok(guide.includes('href="#options"'))
})

test('Website examples make capability gaps and the first eligible packages explicit',()=>{
  const goals=html('websites').split('id="lead-capture"')[1].split('</section>')[0]
  assert.ok(goals.includes('href="#options"'))
  assert.ok(goals.includes('<th scope="col">Your goal</th>'))
  const groups=[...goals.matchAll(/<tbody>([\s\S]*?)<\/tbody>/g)].map(match=>match[1])
  const expected=[
    ['presence',['Look professional','Show what the price covers','Let visitors call in one tap']],
    ['visibility',['Get found by service and town','Send leads to your CRM']],
    ['intake',['Get detailed quote requests','Route leads to the right person']]
  ]
  assert.equal(groups.length,expected.length)
  for(const [i,group] of groups.entries()){
    const [id,labels]=expected[i]
    assert.ok(group.includes(`rowspan="${labels.length}"`))
    assert.ok(group.includes(`href="/pricing#${id}"`))
    const rows=group.split('<tr>').slice(1)
    assert.equal(rows.length,labels.length)
    for(const [j,row] of rows.entries()){
      assert.ok(row.includes(labels[j]))
      const statuses=[...row.matchAll(/aria-label="(Yes|No)"/g)].map(m=>m[1])
      assert.deepEqual(statuses,[i===0&&j===0?'Yes':'No','Yes'],labels[j])
    }
  }
})


test('Website packages show the right features on both screen layouts',()=>{
  const guide=html('websites')
  const desktop=guide.split('<table class="packageTable"')[1].split('</table>')[0]
  const mobile=guide.split('class="packageList"')[1].split('</section>')[0]
  const cards=mobile.split('<article>').slice(1)
  assert.equal(cards.length,3)
  for (const [i,id] of ['presence','visibility','intake'].entries()) {
    assert.ok(cards[i].includes(`href="/pricing#${id}"`))
    assert.ok(desktop.includes(`href="/pricing#${id}"`))
  }
  for(const [feature,first] of [['contact form',0],['services and locations',1],['compatible CRM',1],['timing and budget',2],['Route leads',2]]){
    const row=desktop.split('<tr>').find(r=>r.includes(feature))
    const marks=[...row.matchAll(/aria-label="(Included|Not included)"/g)].map(m=>m[1]==='Included')
    assert.deepEqual(marks,[0,1,2].map(i=>i>=first),feature)
    assert.ok(cards[first].includes(feature))
  }
})
test('One sales service covers CRM, follow-up and all three levels of support',()=>{
  const slug='sales-process-lead-management'
  const page=pages['services/'+slug]
  assert.ok(page.html.includes('/contact?service=sales&amp;offer=sales-setup'))
  assert.equal(offers['sales-setup'].title,'Sales Process & Lead Management · By quote')
  assert.equal(page.service,'sales')
  for(const legacy of ['crm','follow-up']){
    assert.equal(pages['services/'+legacy],undefined)
    for(const item of Object.values(pages)) assert.ok(!item.html.includes('href="/services/'+legacy+'"'))
  }
  const content=page.html.split('<main id="main">')[1].split('</main>')[0]
  for(const option of ['Sales Process Assessment','Sales System Implementation','Fractional Sales Operations']){
    assert.ok(content.includes('<h3>'+option+'</h3>'))
  }
  const hero=content.split('class="sf-stage"')[0]
  const closing=content.split('class="closing')[1]
  assert.doesNotMatch([page.title,page.description,hero,closing].join(' '),/open quote|after an estimate|outstanding estimates|your quotes|recent estimate/i)
  for(const ext of ['mp4','vtt'])assert.ok(page.html.includes('/media/six-words.'+ext))
  assert.ok(html('creative').includes('id="six-words"'))
  assert.ok(hero.includes('href="#customer-journey"'))
  assert.ok(hero.includes('href="#calculator"'))
  assert.ok(closing.includes('offer=sales-setup'))
})

test('Each customer journey pairs all four buying stages with an owner and a task',()=>{
  const content=html('sales-process-lead-management')
  const labels=[...content.matchAll(/data-sf-choice="\d+"><span>\d+<\/span>([^<]+)/g)].map(match=>match[1])
  assert.equal(labels.length,3)
  assert.match(labels[0],/distracted/i)
  assert.match(labels[1],/question/i)
  assert.match(labels[2],/time/i)
  assert.equal((content.match(/data-sf-stage=/g)||[]).length,4)
  for(let i=0;i<labels.length;i++){
    for(let j=0;j<4;j++){
      const block=content.split(`id="sf-story-${i}-${j}"`)[1].split('<div class="sf-case"')[0]
      assert.ok(block.includes('class="sf-buyer"'))
      assert.ok(block.includes('class="sf-reply"'))
      assert.match(block,/class="sf-task">[\s\S]*Owner <b>[^<]+<\/b>[\s\S]*<p>[^<]+<\/p>/)
    }
  }
  for(const outcome of ['Class booked','Question answered','Follow-up scheduled','Call Nina on April 1','Order placed','Tour requested']) assert.ok(content.includes(outcome))
})

test('Only business video packages appear on RelevAInt and every configuration has a matching offer',()=>{
  for(const [route,page] of Object.entries(pages)){
    assert.doesNotMatch(page.html,/cinematic universe|brand universe|episode-90|pricing#series/i,route)
  }
  const prices=pages.pricing.html
  for(const name of ['websites','video','consulting','automations']){
    assert.ok(prices.includes('href="#'+name+'"'))
    assert.ok(prices.includes('class="pr-panel" id="'+name+'"'))
  }
  for(const [name,count] of [['animated',4],['commercials',8],['monthly',2]]){
    const card=prices.split('id="'+name+'"')[1].split('</article>')[0]
    const keys=[...card.matchAll(/data-rate="([^"]+)"/g)].map(m=>m[1])
    assert.equal(new Set(keys).size,count)
    assert.equal((card.match(/offer=/g)||[]).length,count)
  }
})
test('Specific actions link to the relevant sections',()=>{
  for(const [page,destinations] of [
    ['', ['/how-we-work#scope','/experience/projects?film=six-words#try']],
    ['services',['/services/creative#formats','/services/consulting#overview','/services/cinematic-commercials#six-words']],
    ['solutions',['/how-we-work#partnership','/experience/projects#try']],
    ['services/automation',['/work/relevaint-os#approval']]
  ]){
    for(const dest of destinations)assert.ok(pages[page].html.includes('href="'+dest+'"'),dest)
  }
})
