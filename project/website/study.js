const put=(k,v)=>save(k,JSON.stringify(v))
const read=(k,d)=>{try{return JSON.parse(get(k))??d}catch{return d}}
let pending,allowed=false
const ready=()=>allowed||Number(get('youtubeUntil'))>Date.now()
const disclosure=`<p>IntellectCA uses YouTube API Services. Catalogue searches and channel filters go to our Supabase database. Google receives network and device information when thumbnails or players load. Playback may include YouTube ads and recommendations.</p>
<p>By enabling YouTube you agree to the <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube Terms of Service</a> and our privacy terms. Read the <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google Privacy Policy</a>.</p>`
function notice(){return '<div class=panel><h2>Enable YouTube thumbnails and playback?</h2>'+disclosure+'<label class=check><input type=checkbox id=rememberYT>Remember for 30 days in this browser profile</label><div class=row>'+btn('Agree and enable YouTube','agree()','primary')+btn('Privacy & terms','openPrivacy()')+btn('Continue without images','skip()')+'</div></div>'}
window.addEventListener('storage',e=>{if(e.key===prefix+'youtubeUntil'&&!e.newValue){allowed=false;pending=null;location.reload()}})
function showNotice(){$('#notice').innerHTML=notice();$('#notice').showModal()}
function skip(){$('#notice').close();pending=null}
function withdraw(){save('youtubeUntil','');allowed=false;pending=null;go('home')}
function openPrivacy(){$('#notice').close();pending=null;go('privacy')}
function agree(){
 allowed=!$('#rememberYT')?.checked||!save('youtubeUntil',String(Date.now()+30*86400000))
 if($('#notice').open){$('#notice').close();const next=pending;pending=null;next()}
 else go(page)
}
function privacy(){
 main.innerHTML=`<h1>Privacy & terms</h1><p>IntellectCA · Adult beta · 2 January 2027</p>
 <section class=panel><h2>How this preview works</h2>
 <p>This independent study aid is for adult testers aged 18 or older. It has no affiliation with ICAI, YouTube or the listed teachers. Check current syllabus coverage and channel identity yourself. Creators retain rights to their content. No exam result is guaranteed.</p>
 <p>This preview has no checkout, paid subscription, auto-renewal, advertising of our own or tracking pixels. The proposed Pro price is illustrative. You can use the planner and timer without enabling YouTube.</p>
 <h2>Your data</h2>
 <p>Optional adult community features store aliases, profiles, messages, invitations, blocks and reports in Supabase. Group posts are visible to members. Administrators can review messages. Never post sensitive data. Clearing browser data does not erase community records.</p><p>Signing in sends your email and one-time code to Supabase Auth. Your login session lasts in this tab until expiry or sign-out. Clearing study data does not delete your Supabase account. Schedules, video IDs, notes, tasks and timer history stay in this browser profile until you remove them or clear site data. Other people using this profile can access them. Avoid entering sensitive information. Device backups and calendar exports are under your control. Hosting providers may process access logs and IP addresses.</p>
 ${disclosure}
 <p>Your choice lasts until reload unless you remember it for 30 days. You can withdraw it here at any time. Faculty choices and an optional salted PIN verifier stay in this browser. The PIN limits edits only. Public video IDs and durations are cached separately from your choices. Filtering sends paper and channel selections to Supabase. Withdrawing stops future YouTube loads here. It cannot undo data already processed by Google. We do not request Google account access. Use <a href="https://security.google.com/settings/security/permissions" target="_blank" rel="noopener">Google account permissions</a> to review app access. You can also read <a href="https://supabase.com/privacy" target="_blank" rel="noopener">Supabase privacy terms</a>.</p>
 <p>For privacy, copyright or channel corrections, use the <a href="https://github.com/tusharjain7366-png/Intellectca/issues" target=_blank rel=noopener>public project tracker</a> for non-sensitive feedback only. Do not post personal information. Private support is pending.</p>
 <div class=row>${btn('Withdraw YouTube consent','withdraw()')}${btn('Clear study data','erase()')}</div></section>`
}
function erase(){
 if(!confirm('Permanently clear this profile’s IntellectCA notes, plans, timer history and preferences in this browser?'))return
 for(const k of Object.keys(localStorage))if(k.startsWith(prefix))localStorage.removeItem(k)
 location.reload()
}
function dateKey(d=new Date()){return istIso(d).slice(0,10)}
function shift(day,n){const d=new Date(day+'T12:00+05:30');d.setUTCDate(d.getUTCDate()+n);return dateKey(d)}
const today=()=>dateKey(),pretty=d=>new Date(d+'T12:00+05:30').toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'})
let historyLog=read('sessions',[]), tasks=read('tasks',[]), prefs=read('prefs',{exam:shift(today(),45),week:2,end:4})
let clock=read('clock',null)
function dashboard(){
 const minutes=historyLog.filter(s=>s.date===today()).reduce((a,s)=>a+s.minutes,0)
 const due=tasks.filter(t=>!t.done&&t.day<=today()).length
 const stat=(id,i,t,s)=>btn(icon(i)+'<span><strong>'+t+'</strong><small>'+s+'</small></span>',call('go',id))
 return '<div class=stats>'+stat('timer','timer',clock?'Resume timer':minutes+' min',clock?'Focus session':'Focus today')+stat('planner','calendar-check',due?due+' due':'Plan revision','Exam planner')+stat('pro','sparkles','Try Pro','Free preview')+'</div>'
}
function timerPage(){
 main.innerHTML='<h1>Focus timer</h1><p>Set one study goal. You can use the timer with a book or practice paper.</p><div class=split><div class="panel center">'+
 (clock?'<h2>'+esc(clock.topic)+'</h2><div class=ring><div id=digits></div></div><p id=reason></p><div class="row center">'+btn('Pause','pauseResume()','primary')+btn('Discard','discard()')+'</div>':
 `<form id=begin><label>Study goal<input id=goal maxlength=90 required placeholder="Solve 10 GST questions"></label><label>Minutes<input type=number required min=1 max=180 id=mins value=25></label><label><input type=checkbox id=strict checked style="width:auto"> Pause when this tab is hidden</label><button class=primary style="margin:auto">Start focus session</button></form>`)+
 '<small style="margin-top:20px">This timer cannot block other apps or websites. It does not measure YouTube views.</small></div><div class=panel><h2>Completed sessions</h2>'+
 (historyLog.slice(0,15).map(s=>'<div class=day>'+esc(s.topic)+'<small>'+pretty(s.date)+' · '+s.minutes+' min · '+s.breaks+' interruptions</small></div>').join('')||'<p>Finish your first session to see it here.</p>')+'</div></div>'
 if(!clock)$('#begin').onsubmit=e=>{
 e.preventDefault()
 const minutes=Number($('#mins').value)
 clock={minutes,topic:$('#goal').value.trim()||'Study',strict:$('#strict').checked,breaks:0,end:Date.now()+minutes*60000}
 put('clock',clock);timerPage()
 }
 tick()
}
function discard(){if(confirm('Discard this timer?')){clock=null;put('clock',null);timerPage()}}
function pauseResume(hidden=false){
 if(!clock)return
 if(clock.end){
 if(clock.end<=Date.now()){tick();return}
 clock.left=clock.end-Date.now();clock.end=null;clock.hidden=hidden;clock.breaks++
 }else clock.end=Date.now()+clock.left
 put('clock',clock);tick()
}
function tick(){
 if(!clock)return
 const left=clock.end?clock.end-Date.now():clock.left
 if(left<=0){
 historyLog.unshift({topic:clock.topic,minutes:clock.minutes,breaks:clock.breaks,date:dateKey(new Date(clock.end))})
 clock=null;put('clock',null);put('sessions',historyLog)
 if(page==='timer')timerPage()
 if(page==='home')$('.stats').outerHTML=dashboard(),icons()
 return
 }
 if(page!=='timer')return
 const seconds=Math.ceil(left/1000)
 $('#digits').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 $('.ring').style.setProperty('--done',(100-left/(clock.minutes*600))+'%')
 $('#reason').textContent=clock.end?'Focus session in progress':clock.hidden?'Paused when you switched tabs. Ready to return?':'Session paused'
 $('.center .primary').textContent=clock.end?'Pause':'Resume'
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&clock?.strict&&clock.end)pauseResume(true)})
setInterval(tick,1000)
function offer(){
 main.innerHTML=`<h1>Choose how you study</h1><p>Beta · All tools are open to try. No card, payment or renewal.</p>
 <div class=split><div class=panel><h2>Free</h2><span class=price>₹0</span><ul><li>Free embedded YouTube lectures</li><li>Recurring classes and lecture lock</li><li>Local notes and focus timer</li></ul>${btn('Browse courses',"go('home')")}</div>
 <div class="panel featured"><span class=pill>Pro · Proposed price</span><h2>Exam planner</h2><span class=price>₹99</span> / month
 <ul><li>Build a plan around articleship hours</li><li>Reschedule missed study blocks</li><li>Review topics after 1, 3, 7 and 15 days</li><li>Export calendar reminders</li></ul>
 ${btn('Try the planner for free',"go('planner')",'primary')}</div></div><p><button class=accent onclick="go('picks')">Try My faculty</button>Pro is for study planning. Watching YouTube is always free. YouTube ads, branding and player controls remain.</p>`
}
function allocate(items,p){
 const used={}
 let missed=0
 for(const t of items.filter(t=>t.done))used[t.day]=(used[t.day]||0)+1
 const pending=items.filter(t=>!t.done).sort((a,b)=>a.due.localeCompare(b.due))
 for(const t of pending){
 let day=t.due>today()?t.due:today()
 while(day<p.exam){
 const weekend=[0,6].includes(new Date(day+'T12:00+05:30').getUTCDay())
 if((used[day]||0)<(weekend?p.end:p.week))break
 day=shift(day,1)
 }
 if(day>=p.exam){missed++;t.day=''}else{used[day]=(used[day]||0)+1;t.day=day}
 }
 return missed
}
function planner(){
 const count=tasks.filter(t=>t.done).length
 const unplaced=tasks.filter(t=>!t.day).length
 main.innerHTML=`<h1>Revision planner</h1><p>Plan 30-minute blocks around work. Each topic gets a first study block and optional reviews.</p>
 <div class=split><form class=panel id=build><span class=pill>Pro preview · no charge</span>
 <label>Exam date<input type=date id=exam required min="${shift(today(),1)}" max="${shift(today(),730)}" value="${prefs.exam}"></label>
 <label>Weekday blocks per day<input type=number id=week min=0 max=24 required value="${prefs.week}"></label>
 <label>Weekend blocks per day<input type=number id=end min=0 max=24 required value="${prefs.end}"></label>
 <p>Daily reminder time</p>${indiaTime('at',prefs.at||'09:00')}
 <label>Paper<select id=paper>${papers.map((s,i)=>'<option value="'+i+'">'+esc(by(levels,faculty.find(f=>f.subjectId===s.id).level).label+' · '+s.name)+'</option>').join('')}</select></label>
 <label>New topics, one per line<textarea maxlength=1500 rows=3 id=topics placeholder="Bank reconciliation&#10;Depreciation"></textarea></label>
 <label><input type=checkbox id=reviews checked style="width:auto"> Add reviews after 1, 3, 7 and 15 days</label>
 <button class=primary>Build or rebalance plan</button><small role=status id=feedback></small></form>
 <div class=panel><h2>${count} of ${tasks.length} blocks done</h2><progress style="width:100%;accent-color:#6554de" value="${count}" max="${tasks.length||1}"></progress>
 ${unplaced?'<p>'+unplaced+' blocks do not fit. Increase availability or reduce topics.</p>':''}
 ${tasks.length?'<div class=row>'+btn('Export calendar','calendar()','accent')+btn('Clear plan','clearPlan()')+'</div><small>Import the calendar file for reminders. Rebalancing moves overdue work to available days.</small>':'<p>Add a topic to see your first study day and due dates.</p>'}
 <div id=blocks></div></div></div>`
 const order=tasks.map((t,i)=>({...t,i})).sort((a,b)=>Number(a.done)-Number(b.done)||(a.day||'z').localeCompare(b.day||'z'))
 $('#blocks').innerHTML=order.map(t=>`<div class=day><small>${t.day?pretty(t.day):'Needs space'} · ${t.gap?'Review +'+t.gap+'d':'Study'} · ${t.done?'Done':t.day&&t.day<today()?'Overdue':'30 min'}</small><strong>${esc(t.topic)}</strong><small>${esc(t.paper)}</small>
 ${t.day?btn(t.done?'Undo':'Mark done','complete('+t.i+')'):''}</div>`).join('')
 $('#build').onsubmit=e=>{
 e.preventDefault()
 const topics=$('#topics').value.split('\n').map(t=>t.trim()).filter(Boolean)
 const p={at:istValue('at'),exam:$('#exam').value,week:+$('#week').value,end:+$('#end').value}
 const [hours,minutes]=p.at.split(':').map(Number)
 if(hours*60+minutes+30*Math.max(p.week,p.end)>1440){$('#feedback').textContent='Choose an earlier start or fewer daily blocks so the last block ends by midnight.';return}
 if(!p.week&&!p.end||!topics.length&&!tasks.length){$('#feedback').textContent='Enter at least one topic and allow study time.';return}
 const paper=papers[+$('#paper').value].name
 const gaps=$('#reviews').checked?[0,1,3,7,15]:[0]
 for(const topic of topics)if(!tasks.some(t=>t.topic===topic&&t.paper===paper)){
 const group=crypto.randomUUID()
 for(const gap of gaps)tasks.push({topic,paper,group,gap,due:shift(today(),gap),done:false})
 }
 prefs=p;rebuild()
 }
}
function rebuild(){
 const first=tasks.filter(t=>!t.gap)
 allocate(first,prefs)
 for(const t of tasks)if(t.gap&&!t.done){
 const base=first.find(x=>x.group===t.group)
 t.due=shift(base?.day||prefs.exam,t.gap)
 }
 // Reserve initial study days, then place reviews around them.
 const reviews=tasks.filter(t=>t.gap)
 allocate([...first.filter(t=>t.day).map(t=>({...t,done:true})),...reviews],prefs)
 put('prefs',prefs);put('tasks',tasks);planner()
}
function complete(i){
 const t=tasks[i];t.done=!t.done
 if(t.done){t.was=t.day;t.day=today()}else t.day=t.was||today()
 rebuild()
}
function clearPlan(){if(confirm('Remove all revision blocks?')){tasks=[];put('tasks',tasks);planner()}}
function calendar(){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//IntellectCA//Study planner//EN']
 const stamp=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const used={}
 const clean=s=>s.replaceAll('\\','\\\\').replaceAll(',','\\,').replaceAll(';','\\;').replace(/[\r\n]/g,' ')
 for(const t of tasks.filter(t=>!t.done&&t.day)){
 const n=used[t.day]||0;used[t.day]=n+1
 const start=new Date(Date.parse(t.day+'T'+(prefs.at||'09:00')+'+05:30')+n*1800000)
 lines.push('BEGIN:VEVENT','UID:'+t.group+'-'+t.gap+'@intellectca','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),'DTEND:'+stamp(new Date(+start+1800000)),'SUMMARY:'+clean((t.gap?'Review ':'Study ')+t.topic+' - '+t.paper),'BEGIN:VALARM','TRIGGER:-PT10M','ACTION:DISPLAY','DESCRIPTION:Study block','END:VALARM','END:VEVENT')
 }
 if(lines.length===3)return alert('No scheduled blocks to export.')
 lines.push('END:VCALENDAR')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar'}))
 a.download='IntellectCA.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function deepLink(){go(({'#faculty':'picks','#classes':'plans','#groups':'rooms','#partners':'partners','#kandoi':'ak-l','#accounts':'ak-i','#signin':'account','#focus':'safe','#planner':'planner','#lectures':'library'})[location.hash]||'home')}
window.addEventListener('hashchange',deepLink)
deepLink()
