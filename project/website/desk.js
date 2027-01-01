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
 $('aside').innerHTML='<small>Workspace</small>'+nav('home','layout-dashboard','Study desk')+nav('plans','calendar-days','My schedule')+nav('directory','users','Faculty directory')+'<small>CA courses</small>'+levels.map((x,j)=>nav(x.id,groups[j],x.label)).join('')+'<small>Study tools</small>'+nav('timer','timer','Focus timer')+nav('planner','calendar-check','Revision planner')+nav('safe','shield','Safe mode')+ '<small>Community</small>'+nav('rooms','message-circle','Subject groups')+nav('partners','users','Study partners')+'<small>Personal</small>'+nav('notes','notebook-pen','My notes')+nav('pro','sparkles','Explore Pro')+nav('privacy','shield-check','Privacy & terms')
 if(['rooms','partners'].includes(id))community(id)
 else if(id==='account')accountPage()
 else if(id==='safe')safePage()
 else if(id==='timer')timerPage()
 else if(id==='planner')planner()
 else if(id==='privacy')privacy()
 else if(id==='pro')offer()
 else if(id==='home')main.innerHTML='<section class=hero><div class=eyebrow>'+new Date().toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'})+'</div><h1>Your study desk</h1><p>Turn a YouTube playlist into daily classes. Pick a time and plan one video per day.</p>'+btn(icon('calendar-plus')+'Schedule a playlist','add()','primary')+'</section>'+dashboard()+heading('Choose your CA level')+levelTiles+heading('Today and upcoming',btn('View schedule',"go('plans')",'accent'))+timetable(false)
 else if(id==='plans')main.innerHTML=heading('My schedule',btn('Add class','add()','primary'))+tools()+'<p>Saved in this browser. Join late to start at the elapsed time, or replay from the beginning. Watch any time, even before class. Press play if your browser pauses playback.</p>'+timetable(true)
 else if(id==='notes')main.innerHTML='<h1>My notes</h1><p>Private to this browser profile.</p>'+ (JSON.parse(get('index')||'[]').filter(x=>get(x.id)).map(x=>'<div class=panel><strong>'+esc(x.title)+'</strong><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(get(x.id))+'</p>'+btn('Open lecture',call('review',x.id))+'</div>').join('')||'Notes you write during lectures will appear here.')
 else if(f||id==='lookup'){
 main.innerHTML=(f?btn(esc(p.name),call('go',p.id)):'')+'<h1>'+esc(f?f.name:term)+'</h1>'+(f?'<p>YouTube uploads · @'+esc(f.ytHandle)+' · Unverified channel. Check the creator and syllabus before studying.</p>':heading('Matching faculty')+directory(faculty.filter(x=>[x.name,by(papers,x.subjectId).name].join(' ').toLowerCase().includes(term.toLowerCase()))))+heading('Lectures',btn(icon('refresh-cw')+'Refresh',call('go',id)))+'<section id=feed></section>'
 results=[];if(ready())loadFeed();else $('#feed').innerHTML=notice()
 }else if(l)main.innerHTML=btn(esc(p?l.label:'Study desk'),call('go',p?l.id:'home'))+'<h1>'+esc(p?p.name:l.label)+'</h1>'+heading(p?'Choose faculty':'Choose a paper')+(p?btn('Discuss this paper',call('openRoom',p.id),'accent')+directory(faculty.filter(x=>x.subjectId===id)):grid(l.subjects.map(x=>tile(x.id,'book',x.name,x.code+' · '+x.desc))))
 else main.innerHTML='<h1>Faculty directory</h1><p>Channel handles are unverified. Some may have no imported videos.</p>'+directory(faculty)
 icons()
}
function directory(a){return a.length?grid(a.map(f=>tile(f.id,'user-round',f.name,by(levels,f.level).label+' · '+by(papers,f.subjectId).name))):'<p>No matching faculty.</p>'}
$('#search').onsubmit=e=>{e.preventDefault();term=$('#query').value.trim();if(term)go('lookup')}
async function loadFeed(){
 const g=generation,feed=$('#feed'), f=by(faculty,page), offset=results.length
 const q=new URLSearchParams({select:'id,title,published_at,channel',order:'published_at.desc,id.asc,channel.asc',limit:25,offset})
 if(f)q.set('channel','eq.'+f.ytHandle)
 else q.set('title','ilike.*'+term.replace(/[%_*\\]/g,' ')+'*')
 const renderFeed=tail=>{
 feed.innerHTML=grid(results.map((v,i)=>'<div class=panel><button class=thumb onclick="play(results['+i+'])"><img loading=lazy alt="" src="https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg"><strong>'+esc(v.title)+'</strong></button><small>YouTube · @'+esc(v.channel)+' · '+new Date(v.published_at).toLocaleDateString('en-IN')+'</small><div class=row>'+btn('Watch','play(results['+i+'])','primary')+btn('Schedule','add(results['+i+'])')+'</div></div>'))+tail
 }
 renderFeed('Loading lectures…')
 try{
 const r=await fetch(SUPABASE_URL+'/rest/v1/ica_lectures?'+q,{headers:{apikey:SUPABASE_ANON_KEY},signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error()
 const rows=await r.json()
 if(g!==generation)return
 results.push(...rows.slice(0,24).filter(x=>valid(x.id)))
 renderFeed(rows.length>24?btn('Load more','loadFeed()'):results.length?'':'<p>No matching uploads yet. You can add a YouTube link.</p>')
 }catch{if(g===generation)renderFeed('<p>The lecture catalogue is unavailable. Try again later or use a YouTube link.</p>'+btn('Add lecture','add()','primary'))}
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
