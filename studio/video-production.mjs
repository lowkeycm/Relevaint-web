// Only trusted, versioned first-party assets and labels are interpolated here.
const play = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3.8a1 1 0 0 1 1.52-.85l13 8.2a1 1 0 0 1 0 1.7l-13 8.2A1 1 0 0 1 6 20.2Z"/></svg>'
const img = name => '/media/video/'+name+'.webp'
const action = (to,title) => `<a class="line" href="${to}">${title}</a>`
const films = {
  story:['/media/vp-story.mp4','strategy','Video with purpose','1:06','/media/video/production.vtt'],
  animated:['/media/coach.mp4','concept','The One Car','0:30','/media/video/coach.vtt'],
  cinema:['/media/creative/comfort-solutions.mp4','comfort','RTV Comfort Solutions','0:41','/media/video/comfort.vtt'],
  ad:['/media/vp-cookies.mp4','cookies','Traci’s Cookies','0:26','/media/video/cookies.vtt','portrait'],
  proof:['/media/vp-coating.mp4','coat','Coating demo','0:08','/media/video/coating.vtt'],
  follow:['/media/six-words.mp4','quote','Six Words','1:00','/media/six-words.vtt','portrait'],
  cast:['/media/creative/rtv-studio.mp4','studio','Meet the RTV cast','2:02']
}
function watch(id,cls,inner){
 const [src,poster,title,time,cc,orientation] = films[id]
 return `<a class="${cls}" href="${src}" data-vp-film="${id}" data-vp-title="${title}" data-vp-poster="${img(poster)}"
  data-vp-cc="${cc||''}" data-vp-orientation="${orientation||'landscape'}" aria-label="Watch ${title}, ${time}" aria-haspopup="dialog">${inner}</a>`
}
const player = `<dialog class="vp-dialog" aria-labelledby="vp-title">
  <div><h2 id="vp-title">Watch film</h2><button type="button" aria-label="Close film" autofocus>Close <span aria-hidden="true">×</span></button></div>
  <video controls playsinline preload="none"></video>
  <p role="status"></p>
</dialog>`
function hero(){
 const frames = ['reel','water','gym','house','comfort','concept','ceramic','graphics']
 return `<section class="vp-hero" data-sc-act="flow">
  <div class="wrap vp-entrance">
   <div class="vp-words">
    <span class="k teal">Video production</span>
    <h1>What do customers need to see <em>before they buy?</em></h1>
    <p>Show how your product works, what makes it worth the price, or what it could do for them.</p>
    <div class="actions">${watch('story','btn',play+'Watch the film <span>1:06</span>')}${action('/pricing#video','Video pricing')}</div>
   </div>
   <div class="vp-console">
    <div class="vp-screen">
     ${watch('story','vp-master',`<video muted playsinline loop preload="none" poster="${img('reel')}" aria-hidden="true" tabindex="-1" data-vp-loop="/media/vp-reel.mp4"></video>
       <span class="vp-ring">${play}</span>`)}
     <button type="button" class="vp-motion" aria-label="Pause reel" hidden></button>
    </div>
    <div class="vp-track" aria-hidden="true"><div>${frames.map(f=>`<img alt="" src="${img(f)}">`).join('')}</div></div>
    <div class="vp-credit">Produced by RTV AI Studios</div>
   </div>
  </div>
 </section>`
}
function comparison(){
 const cut = (file, title, copy)=>`<article>
    <div class="vp-cut">
     <video playsinline muted preload="none" aria-label="${title}, silent lighting ad" poster="${img(file)}" src="/media/vp-${file}.mp4" controls></video>
     <button class="vp-ring" aria-label="Play ${title}">${play}</button>
     <i aria-hidden="true"></i>
    </div>
    <h3>${title}</h3><p>${copy}</p></article>`
 return `<section class="vp-edits paper" id="overview" data-sc-act="flow">
  <div class="wrap">
   <div class="vp-intro">
    <div><span class="k">Same house. Same lights.</span><h2>Which ad would <em>get the call?</em></h2></div>
    <button type="button" class="btn vp-compare">${play}<span>Play both ads</span><small>0:09</small></button>
   </div>
   <div class="vp-pair">
    ${cut('show','Show the work','A homeowner sees a beautiful installation. But would they use those lights after December?')}
    ${cut('sell','Answer the objection','Warm white tonight. Color for the holidays. One installation covers both, and the ad invites them to get a quote.')}
   </div>
   <p class="vp-error" role="status"></p>
  </div>
 </section>`
}
function formats(urls){
 const item=(film,heading,title,copy,href,cta)=>`<article>
   ${watch(film,'vp-preview',`<img alt="" loading="lazy" src="${img(films[film][1])}"><span class="vp-ring">${play}</span><span>${films[film][2]} · ${films[film][3]}</span>`)}
   <span class="k teal">${heading}</span><h3>${title}</h3><p>${copy}</p>${action(href,cta)}
 </article>`
 return `<section class="vp-formats" data-sc-act="flow" id="formats">
  <div class="wrap">
   <div class="vp-intro"><h2>Which video <em>fits your goal?</em></h2>${action('/pricing#video','Compare video prices')}</div>
   <div class="vp-pair">
    ${item('animated','Animated Promo/Explainer','Make an offer clear','Use moving text, photos and diagrams to introduce a product, compare options or show what’s included.',urls.promo,'Explore animated videos')}
    ${item('cinema','Cinematic Commercial','Make the problem feel real','Show a customer facing a familiar problem and how your service solves it. Here, a heat wave comes to life.',urls.film,'Explore commercials')}
   </div>
   <div class="vp-choice"><p>Need both? Combine cinematic scenes with animated details in a hybrid video.</p>${action('/contact?service=creative','Discuss a hybrid video')}</div>
  </div>
 </section>`
}
function goals(){
 const entries=[
  ['ad','Attract new customers','Social ads','A crane lifting a chocolate chip catches your eye. The final shot shows you how to order.','Watch the Traci’s Cookies ad'],
  ['proof','Build the Value','Service pages','Show your product or service in action. Let customers see how it solves their problem and what they gain by choosing you.','Watch an example'],
  ['follow','Help close a sale','Sales follow-up','A customer likes the quote. Can the crew install in time? See how answering that one question changes the conversation.','Watch Six Words']
 ]
 return `<section class="vp-goals paper" id="six-words" data-sc-act="flow">
  <div class="wrap">
   <div class="vp-chapters">
    <h2>Where could video <em>help you?</em></h2>
    ${entries.map(([id,title,use,copy,cta],i)=>`<article>
      <h3><button type="button" aria-controls="vp-use-${id}" aria-expanded="${i===0}" data-scene="${i}">
       ${title}<span aria-hidden="true"></span>
      </button></h3>
      <div id="vp-use-${id}" class="vp-answer">
       <p><strong>${use}.</strong> ${copy}</p>
       ${watch(id,'line',play+cta)}
      </div></article>`).join('')}
   </div>
   <div class="vp-scene">
    ${entries.map(([id,,,,cta],i)=>watch(id,'vp-scene-frame'+(i===0?' vp-current':''),`
      <img src="${img(films[id][1])}" alt="" loading="lazy">
      <span class="vp-ring">${play}</span><span class="vp-caption">${cta}</span>`)).join('')}
   </div>
  </div></section>`
}
function month(urls){
 const plan=[
   ['Commercial','A backyard dinner after dark'],
   ['Animated','How the lights look by day','How to switch colors'],
   ['Commercial','First lights of the holidays'],
   ['Animated','What installation involves','How to get an estimate']
 ]
 return `<section class="vp-month" data-sc-act="flow" id="month">
  <div class="wrap">
   <div class="vp-calendar-copy">
    <span class="k teal">Monthly Content Package</span>
    <h2>One installation.<br><em>A month of video.</em></h2>
    <p>Four animated videos and two commercials, up to 30 seconds each. RTV AI Studios plans and produces them. You handle posting and ad placement.</p>
    <div class="actions">${action('/pricing#monthly','Monthly pricing')}${action(urls.monthly,'Explore the monthly plan')}</div>
   </div>
   <ol class="vp-calendar" aria-label="Sample month for an outdoor lighting installer">
    ${plan.map(([format,...topics],i)=>`<li>
     <span>Week ${i+1}</span><div><small>${format==='Animated'?'2 animated videos':'1 commercial'}</small>${topics.map(t=>`<strong>${t}</strong>`).join('')}</div>
    </li>`).join('')}
   </ol>
  </div>
 </section>`
}
function cast(){
 return `<section class="vp-actors" id="cast" data-sc-act="flow">
  <div class="wrap">
   <div class="vp-stage">
    <div class="vp-players">
     <img class="vp-tasha" alt="Tasha Green" src="${img('tasha-green')}" loading="lazy">
     <img class="vp-yolo" alt="YOLO" src="${img('yolo-yung')}" loading="lazy">
     <img class="vp-truth" alt="Truth Washington" src="${img('truth-washington-faithful')}" loading="lazy">
    </div>
    ${watch('cast','book',play+'Meet the RTV cast')}
   </div>
   <div class="vp-options"><h2>Give your brand <em>a familiar face.</em></h2>
    <dl>
     <div><dt>RTV characters</dt><dd>Feature Truth, YOLO or another RTV regular in your commercial and save 10%.</dd></div>
     <div><dt>Brand Avatar</dt><dd>Give your business a recurring spokesperson with a distinct look and voice.</dd></div>
     <div><dt>Cinematic Universe</dt><dd>Bring customers back for the next episode with your own cast, setting and storyline.</dd></div>
    </dl>
    ${action('/pricing#series','Character and episode pricing')}
   </div>
  </div>
 </section>`
}
function steps(){
 return `<section class="vp-steps paper" data-sc-act="flow">
  <div class="wrap"><h2>How do you <em>get started?</em></h2>
   <ol>
    <li><span>01</span><h3>Tell us your goal</h3><p>What do you sell, and who do you want to reach? You can stay off camera.</p></li>
    <li><span>02</span><h3>Review the idea</h3><p>RTV AI Studios develops the concept, writes the script and plans the visuals for where the video will run.</p></li>
    <li><span>03</span><h3>Get your video</h3><p>Receive a finished edit with voiceover, music, sound and captions in your chosen format.</p></li>
   </ol>
  </div>
 </section>`
}

export function videoPage({before,after,urls,ending}){
 const contact=ending('What would you like <em>to sell more of?</em>','Let’s talk about your goals and the video that could help.','/contact?service=creative','Discuss a video',true)
 return {
  cls:'servicePage vp-page',service:'creative',title:'Video production, commercials and monthly content | RelevAInt',
  description:'Compare two edits of the same ad, watch animated promos and cinematic commercials, and see what a month of videos could look like for your business.',
  pic:img('strategy'),html:before+'<main id="main">'+hero()+comparison()+formats(urls)+goals()+month(urls)+cast()+steps()+contact+'</main>'+player+after+'<script defer src="/video-production.js"></script>'
 }
}
