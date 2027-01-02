const $=s=>document.querySelector(s), main=$('main'), body=document.body, icons=()=>window.lucide?.createIcons()
const icon=n=>'<i data-lucide="'+n+'"></i>', esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(txt,fn,cls='')=>'<button class="'+cls+'" onclick="'+fn+'">'+txt+'</button>'
const call=(name,id)=>name+"("+esc(JSON.stringify(String(id)))+")"
const groups=['book-open','calculator','graduation-cap'], papers=levels.flatMap(l=>l.subjects), by=(a,id)=>a.find(x=>x.id===id)
let session
try{session=JSON.parse(sessionStorage.getItem('ica-login'))}catch{}
if(!session?.user?.id||session.expires_at*1000<=Date.now())session=null
const prefix=session?'icaUser:'+session.user.id+':':'ica:'
const get=k=>{try{return localStorage.getItem(prefix+k)}catch{}}
function save(k,v){try{localStorage.setItem(prefix+k,v);return true}catch{alert('Browser storage unavailable. Changes will only last until reload.');return false}}
let plans=JSON.parse(get('plans')||'[]'),page='home',results=[],generation=0,last='home',current,term='',editing=null
// Keep schedules and note references from the original public desk.
if(plans.some(x=>!x.uid)){
 plans=plans.map(x=>x.uid?x:{...x,uid:crypto.randomUUID(),auto:false})
 save('plans',JSON.stringify(plans))
}
if(!get('index')&&get('noteIndex'))save('index',get('noteIndex'))
const tile=(id,i,t,s,c='')=>btn('<span class="symbol '+c+'">'+icon(i)+'</span><h3>'+esc(t)+'</h3><small>'+esc(s)+'</small>',call('go',id),'tile')
const grid=a=>'<div class=grid>'+a.join('')+'</div>'
const heading=(t,action='')=>'<div class="row between"><h2>'+t+'</h2>'+action+'</div>'
const levelTiles=grid(levels.map((l,i)=>tile(l.id,groups[i],l.label,l.subjects.length+' papers · '+faculty.filter(f=>f.level===l.id).length+' faculty listings','c'+i)))
function timetable(all){
 const rows=plans.slice().sort((a,b)=>a.start-b.start).filter(p=>all||Date.now()<p.start+14400000)
 if(!rows.length)return '<div class="panel empty"><h3>No upcoming lectures</h3><p>Paste a recorded YouTube lecture and choose a start time.</p>'+btn(icon('calendar-plus')+'Schedule a lecture','add()','accent')+'</div>'
 return rows.slice(0,all?undefined:3).map(p=>'<div class=panel><strong>'+esc(p.title)+(p.list?' · Video '+esc(p.pos):'')+'</strong><small>'+(p.auto?'Auto-start requested':'Manual start')+'</small><small>'+istStamp(p.start)+'</small><div class=row>'+(p.start>Date.now()?btn('Watch now',call('restart',p.uid)):btn('Join recording',call('join',p.uid),'primary')+btn('From start',call('restart',p.uid)))+btn('Edit',call('edit',p.uid))+btn('Remove',call('removePlan',p.uid))+(p.series?btn('Remove series',call('removeSeries',p.series)):'')+'</div></div>').join('')
}
function go(id){
 endLock()
 $('#account').textContent=session?'Account':'Sign in'
 generation++;page=id;body.classList.remove('locked','focus');if(innerWidth<=850)body.classList.remove('toggle')
 scrollTo(0,0)
 if(id!=='lookup')$('#query').value=''
 const f=by(faculty,id),p=by(papers,f?.subjectId||id),l=levels.find(x=>x.id===id||x.subjects.includes(p))
 const nav=(k,i,t)=>btn(icon(i)+t,call('go',k),k===(l?.id||id)?'active':'')
 $('aside').innerHTML='<small>Workspace</small>'+nav('home','layout-dashboard','Study desk')+nav('library','book','Lecture feed')+nav('picks','users','My faculty')+nav('plans','calendar-days','My schedule')+nav('directory','users','Faculty directory')+'<small>CA courses</small>'+levels.map((x,j)=>nav(x.id,groups[j],x.label)).join('')+'<small>Study tools</small>'+nav('timer','timer','Focus timer')+nav('planner','calendar-check','Revision planner')+nav('safe','shield','Safe mode')+ '<small>Community</small>'+nav('rooms','message-circle','Subject groups')+nav('partners','users','Study partners')+'<small>Personal</small>'+nav('notes','notebook-pen','My notes')+nav('pro','sparkles','Explore Pro')+nav('privacy','shield-check','Privacy & terms')
 if(id==='picks')chooseTeachers()
 else if(id==='library')main.innerHTML='<h1>Lecture feed</h1>'
 else if(['rooms','partners'].includes(id))community(id)
 else if(id==='account')accountPage()
 else if(id==='safe')safePage()
 else if(id==='timer')timerPage()
 else if(id==='planner')planner()
 else if(id==='privacy')privacy()
 else if(id==='pro')offer()
 else if(id==='home')main.innerHTML='<section class=hero><div class=eyebrow>'+new Date().toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'})+'</div><h1>Your study desk</h1><p>Turn a YouTube playlist into daily classes. Pick a time and plan one video per day.</p>'+'<div class=row>'+btn(myChoices().length?'Edit my faculty':'Choose my faculty',"go('picks')",'accent')+btn(icon('calendar-plus')+'Schedule a playlist','add()','primary')+'</div>'+'</section>'+dashboard()+heading('Choose your CA level')+levelTiles+heading('Today and upcoming',btn('View schedule',"go('plans')",'accent'))+timetable(false)
 else if(id==='plans')main.innerHTML=heading('My schedule',btn('Add class','add()','primary'))+tools()+'<p>Saved in this browser. Join late to start at the elapsed time, or replay from the beginning. Watch any time, even before class. Press play if your browser pauses playback.</p>'+timetable(true)
 else if(id==='notes')main.innerHTML='<h1>My notes</h1><p>Private to this browser profile.</p>'+ (JSON.parse(get('index')||'[]').filter(x=>get(x.id)).map(x=>'<div class=panel><strong>'+esc(x.title)+'</strong><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(get(x.id))+'</p>'+btn('Open lecture',call('review',x.id))+'</div>').join('')||'Notes you write during lectures will appear here.')
 else if(f||id==='lookup'){
 main.innerHTML=(f?btn(esc(p.name),call('go',p.id)):'')+'<h1>'+esc(f?f.name:term)+'</h1>'+(f?'<p>'+esc(l.label+' · '+p.name)+' · @'+esc(f.ytHandle)+'</p>':heading('Matching faculty')+directory(faculty.filter(x=>[x.name,by(papers,x.subjectId).name].join(' ').toLowerCase().includes(term.toLowerCase()))))

 }else if(l)main.innerHTML=btn(esc(p?l.label:'Study desk'),call('go',p?l.id:'home'))+'<h1>'+esc(p?p.name:l.label)+'</h1>'+heading(p?'Choose faculty':'Choose a paper')+(p?btn('Discuss this paper',call('openRoom',p.id),'accent')+directory(faculty.filter(x=>x.subjectId===id)):grid(l.subjects.map(x=>tile(x.id,'book',x.name,x.code+' · '+x.desc))))
 else main.innerHTML='<h1>Faculty directory</h1><p>Channel handles are unverified. Some may have no imported videos.</p>'+directory(faculty)
 if(id==='library'||id==='home'||id==='lookup'||l||id==='directory'){
 const box=document.createElement('section');box.id='feed'
 if(id==='home')main.querySelector('.hero').after(box)
 else if(id==='directory'||id==='lookup')main.querySelector('h1').after(box)
 else main.append(box)
 showLibrary(f?{paper:papers.indexOf(p),level:levels.indexOf(l),channel:f.ytHandle,teacher:f.name.replace(/^CA /,'')}:p?{paper:papers.indexOf(p),level:levels.indexOf(l)}:l?{level:levels.indexOf(l)}:id==='lookup'?{text:term}:{})
 }
 icons()
}
function directory(a){return a.length?grid(a.map(f=>tile(f.id,'user-round',f.name,by(levels,f.level).label+' · '+by(papers,f.subjectId).name))):'<p>No matching faculty.</p>'}
$('#search').onsubmit=e=>{e.preventDefault();term=$('#query').value.trim();if(term)go('lookup')}
// Shared catalogue. Queries read only the public lecture cache.
const paperTopics=[
 'accounting|accounts|depreciation|journal entries|partnership accounts','business law|foundation.*law|law.*foundation','quantitative aptitude|business math|logical reasoning|statistics|foundation.*math','economics|national income',
 'adv(anced)?[ .]+account|inter[ |:-]+account|accounting standard','inter.*law|law.*inter|corporate law|companies act','inter.*(tax|gst| dt )|(tax|gst| dt ).*inter','costing|cost accounting|marginal cost|standard cost','inter.*audit|audit.*inter','financial management|strategic management|inter.*(fm|sm)([^a-z]|$)',
 'financial reporting|ind[ -]?as[ -]?[0-9]|(^|[^a-z])fr([^a-z]|$)','advanced financial management|(^|[^a-z])afm([^a-z]|$)|portfolio management|derivatives','final.*audit|audit.*final|advanced audit','(^|[^a-z])direct tax|(^|[^a-z])dt([^a-z]|$)|income tax|international taxation','(^|[^a-z])(idt|gst)([^a-z]|$)|indirect tax|customs|place of supply','integrated business|(^|[^a-z])ibs([^a-z]|$)'
]
const classWords='lecture|revision|marathon|one[ -]?shot|chapter|questions?|class [0-9]|practice|concept|solved|mcq|(^|[^a-z])(pyq|rtp|mtp|day[ -]*[0-9])'
const unwanted='#[ ]*(yt)?short|youtube ?short|new batch|announcement|giveaway|unboxing|vlog|enroll now|admission open|revision strategy|^tips|^how to tackle|struggling with'
const courseNames=['CA Foundation','CA Inter','CA Final']
const courseTerms=['foundation','ca[ -]?inter','ca[ -]?final']
function catalogueQuery(filters,offset){
 const q=new URLSearchParams({select:'id,title,channel,published_at',order:'published_at.desc,id.asc,channel.asc',limit:13,offset})
 q.append('title','not.imatch.'+unwanted)
 if(filters.selection)q.set('or',selectionFilter(filters.selection))
 if(filters.channel)q.set('channel','eq.'+filters.channel)
 if(filters.text)q.append('title','ilike.*'+filters.text.replace(/[%_*\\]/g,' ').trim().slice(0,120)+'*')
 for(const pattern of filters.rules||[])q.append('title','imatch.'+pattern)
 return q
}
function choicesFor({paper=-1,level=-1,channel='',text='',teacher=''}) {
 const topic=paperTopics[paper],course=courseTerms[level],list=[]
 const offer=(label,rules,other={})=>list.push({label,rules,...other})
 if(text){offer('Search results',[],{text});return list}
 if(channel){
 if(topic)offer('Paper matches from @'+channel,[topic],{channel})
 else offer('Uploads from @'+channel,[],{channel})
 return list
 }
 if(topic){
 if(course)offer('Paper matches across channels',[topic,course,classWords])
 offer('Related titles across channels and levels',[topic])
 }
 if(topic)return list
 if(course){offer('Latest '+courseNames[level]+' lectures',[course,classWords]);return list}
 offer('Latest CA lectures',[classWords])
 return list
}

function myChoices(){
 const ids=read('myFaculty',[])
 return Array.isArray(ids)?faculty.filter(f=>ids.includes(f.id)):[]
}
function chooseTeachers(){
 const saved=myChoices(),chosen=new Set(saved.map(f=>f.id))
 let level=by(levels,saved[0]?.level)||levels.at(-1)
 main.innerHTML='<span class=pill>Pro preview · free during beta</span><h1>My faculty</h1><p>Pick one or more teachers per paper. Skip papers you don’t study. Choices stay in this browser profile. Videos are matched by channel and title, so check the teacher on shared channels.</p><div class="row picktabs"></div><div class=picklist></div><div class="row picksave"><strong role=status></strong><button class=primary id=apply>Save my feed</button><button id=clearPicks>Clear choices</button><button id=cancelPick>Cancel</button></div>'
 const count=()=>{$('.picksave strong').textContent=chosen.size+' selected';$('#apply').textContent=chosen.size?'Save my feed':'Use all lectures'}
 function draw(){
 $('.picktabs').innerHTML=levels.map(l=>'<button aria-pressed="'+(l===level)+'">'+esc(l.label)+'</button>').join('')
 ;[...$('.picktabs').children].forEach((b,i)=>b.onclick=()=>{level=levels[i];draw()})
 $('.picklist').innerHTML=level.subjects.map(p=>'<fieldset><legend>'+esc(p.name)+'</legend><div>'+faculty.filter(f=>f.subjectId===p.id).map(f=>'<label><input type=checkbox value="'+esc(f.id)+'" '+(chosen.has(f.id)?'checked':'')+'>'+esc(f.name)+'</label>').join('')+'</div></fieldset>').join('')
 count()
 }
 $('.picklist').onchange=async e=>{
 const x=e.target;x.checked?chosen.add(x.value):chosen.delete(x.value);count()
 x.parentNode.querySelector('small')?.remove()
 if(!x.checked)return
 const f=by(faculty,x.value),tag=document.createElement('small')
 tag.textContent='Checking…';x.parentNode.append(tag)
 try{
 const query=catalogueQuery({channel:f.ytHandle,rules:[paperTopics[papers.findIndex(p=>p.id===f.subjectId)]]},0)
 query.set('select','id');query.set('limit',1)
 const res=await fetch(SUPABASE_URL+'/rest/v1/ica_lectures?'+query,{headers:{apikey:SUPABASE_ANON_KEY},signal:AbortSignal.timeout(10000)})
 if(!res.ok)throw Error()
 tag.textContent=(await res.json()).length?'Titles found':'No matches yet'
 }catch{tag.textContent='Availability unknown'}
 }
 $('#clearPicks').onclick=()=>{chosen.clear();draw()}
 $('#cancelPick').onclick=()=>go('home')
 $('#apply').onclick=()=>{if(put('myFaculty',[...chosen]))go('home')}
 draw()
}
function selectedGroups(picks){
 return papers.map((p,i)=>({paper:p,pattern:paperTopics[i],handles:picks.filter(f=>f.subjectId===p.id).map(f=>f.ytHandle)})).filter(g=>g.handles.length)
}
function selectionFilter(groups){
 return '('+groups.map(g=>'and(channel.in.('+g.handles.join(',')+'),title.imatch."'+g.pattern+'")').join(',')+')'
}
function showLibrary(options){
 const picks=myChoices(),personal=['home','library'].includes(page)&&picks.length>0
 let mine=personal,selected='',groups=[]

 const host=document.querySelector('#feed')
 if(!host)return
 host.innerHTML='<div class="libhead"><h2>YouTube lectures</h2><button type=button data-refresh>Refresh</button></div><div class=libtabs></div><div class=libmsg role=status></div><div class=libcards></div><div class=libfoot></div>'
 const find=s=>host.querySelector(s),tabs=find('.libtabs'),cards=find('.libcards'),msg=find('.libmsg'),foot=find('.libfoot')
 let run=0,controller,filters,offset,seen
 const buttonFor=(label,fn,cls='')=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=fn;return b}
 const previews=()=>typeof ready!=='function'||ready()
 function cardFor(v){
 const el=document.createElement('article')
 const title=buttonFor('',()=>play(v),'libopen')
 const img=previews()?'<img alt="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" src="https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg">':'<span class=libplaceholder>▶ &nbsp; YouTube lecture</span>'
 title.innerHTML=img+'<strong>'+esc(v.title)+'</strong>'
 title.title=v.title
 const picture=title.querySelector('img')
 if(picture)picture.onerror=()=>{
 if(!picture.dataset.retry){picture.dataset.retry='yes';picture.src='https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg';return}
 const fallback=document.createElement('span');fallback.className='libplaceholder';fallback.textContent='▶  Open lecture';picture.replaceWith(fallback)
 }
 const line=document.createElement('small')
 line.textContent='YouTube · @'+v.channel+' · '+new Date(v.published_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'})
 const buttons=document.createElement('div')
 buttons.className='libactions'
 buttons.append(buttonFor('Watch',()=>play(v),'primary'),buttonFor('Schedule',()=>add(v)))
 el.append(title,line,buttons);return el
 }
 function start(){
 controller?.abort();run++;filters=choicesFor(options.all?{channel:options.channel}:options);offset=0;seen=new Set()
 cards.replaceChildren();tabs.replaceChildren()
 if(['home','library'].includes(page)){
 find('h2').textContent=mine?'My lecture feed':'YouTube lectures'
 if(personal)tabs.append(buttonFor(mine?'Browse everyone':'Back to my feed',()=>{mine=!mine;start()}))
 if(page==='library')tabs.append(buttonFor(personal?'Edit my faculty':'Choose my faculty',()=>go('picks'),'accent'))
 }
 if(mine){
 groups=selectedGroups(picks).filter(g=>!selected||g.paper.id===selected)
 const paper=document.createElement('select');paper.setAttribute('aria-label','Filter my papers')
 paper.add(new Option('All my papers',''))
 for(const g of selectedGroups(picks))paper.add(new Option(by(levels,picks.find(x=>x.subjectId===g.paper.id).level).label+' · '+g.paper.name,g.paper.id))
 paper.value=selected;paper.onchange=()=>{selected=paper.value;start()};tabs.prepend(paper)
 filters=[{selection:groups,label:'Only your channels · '+[...new Set(picks.filter(f=>!selected||f.subjectId===selected).map(f=>f.name))].join(', ')+' · Matched by title. Shared channels may feature guest teachers.'}]
 }else if(!options.channel&&!options.text&&options.paper==null){
 ['All levels',...courseNames].forEach((label,i)=>{
 const b=buttonFor(label,()=>{options.level=i-1;start()})
 b.setAttribute('aria-pressed',String((options.level??-1)===i-1));tabs.append(b)
 })
 }
 if(options.channel){
 if(options.paper>=0){
 tabs.append(buttonFor('All channel uploads',()=>{options.all=true;start()}))
 tabs.append(buttonFor('View all faculty for this paper',()=>go(papers[options.paper].id)))
 }
 if(options.all)tabs.replaceChildren(buttonFor('Back to paper results',()=>{options.all=false;start()}))
 if(['CAAakashKandoi','CABhanwarBorana'].includes(options.channel)){
 const link=document.createElement('a');link.href='https://www.youtube.com/@'+options.channel+'/videos';link.target='_blank';link.rel='noopener';link.textContent='Channel on YouTube ↗';tabs.append(link)
 }
 }
 find('.thumbnote')?.remove()
 if(!previews()){
 const notice=document.createElement('div');notice.className='thumbnote'
 const caption=document.createElement('span');caption.textContent='Thumbnails are off until you allow images from YouTube.'
 notice.append(caption,buttonFor('Show thumbnails',()=>{pending=()=>{if(host.isConnected)start()};showNotice()},'primary'));tabs.after(notice)
 }
 load()
 }
 async function load(){
 const key=run
 foot.replaceChildren();msg.textContent='Finding lectures…'
 try{
 while(filters.length){
 const f=filters[0]
 controller=new AbortController()
 const controllerSafe=controller,timeout=setTimeout(()=>controllerSafe.abort(),14000)
 let rows
 try{
 const res=await fetch(SUPABASE_URL+'/rest/v1/ica_lectures?'+catalogueQuery(f,offset),{headers:{apikey:SUPABASE_ANON_KEY},signal:controllerSafe.signal})
 if(!res.ok)throw Error()
 rows=await res.json()
 if(!Array.isArray(rows))throw Error()
 }finally{clearTimeout(timeout)}
 if(key!==run||!host.isConnected)return
 const batch=rows.slice(0,12)
 offset+=batch.length
 for(const v of batch){
 if(!/^[\w-]{11}$/.test(v.id)||seen.has(v.id))continue
 if(mine&&!groups.some(g=>g.handles.includes(v.channel)&&new RegExp(g.pattern,'i').test(v.title)))continue
 if(options.channel&&v.channel!==options.channel)continue
 seen.add(v.id);cards.append(cardFor(v))
 }
 if(!seen.size&&rows.length<13&&filters.length>1){filters.shift();offset=0;continue}
 msg.textContent=seen.size?f.label:'No matching uploads. Try a different title or paste a YouTube link.'
 if(rows.length>12)foot.append(buttonFor('Load more lectures',load,'accent'))
 if(!seen.size){
 if(mine){msg.textContent='No cached titles match these choices yet. Your feed stays limited to your teachers. Try another paper or add a lecture link.';foot.append(buttonFor('Change teachers',()=>go('picks')))}
 else if(options.channel)msg.textContent=options.all?'No uploads from this channel are in our library yet. You can still add a video link.':'No cached titles match this paper for '+options.teacher+'. Check all channel uploads or add a video link.'
 else foot.append(buttonFor('Browse latest lectures',()=>go('library')))
 foot.append(buttonFor('Add lecture',()=>add()))
 }
 return
 }
 }catch{
 if(key!==run||!host.isConnected)return
 msg.textContent='Could not reach the lecture library. You can retry or add a YouTube link.'
 foot.append(buttonFor('Retry',load,'accent'),buttonFor('Add lecture',()=>add()))
 }
 }
 find('[data-refresh]').onclick=start;start()
}

function valid(id){return /^[a-zA-Z0-9_-]{11}$/.test(id)}
function videoId(value){
 try{const u=new URL(value),h=u.hostname.replace(/^(www|m|music)\./,''),[,a,b]=u.pathname.split('/')
 if(!/^https?:$/.test(u.protocol))return
 const id=h==='youtu.be'?a:['youtube.com','youtube-nocookie.com'].includes(h)?a==='watch'?u.searchParams.get('v'):['live','embed','shorts'].includes(a)?b:null:null
 if(valid(id))return id}catch{}
}
const findPlan=uid=>plans.find(x=>x.uid===uid)
function edit(uid){add(findPlan(uid),uid)}
function removePlan(uid){if(confirm('Remove this class?')){plans=plans.filter(x=>x.uid!==uid);save('plans',JSON.stringify(plans));go(page)}}
function join(uid){const v=findPlan(uid);if(Date.now()>=v.start)play(v,Math.floor((Date.now()-v.start)/1000))}
function restart(uid){play(findPlan(uid))}
function review(id){play(by(JSON.parse(get('index')),id))}
function focusMode(){const on=body.classList.toggle('focus');$('#mode').textContent=on?'Exit focus':'Focus mode';scrollTo(0,0)}
