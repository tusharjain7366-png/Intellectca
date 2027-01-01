const listID=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{10,100}$/.test(s)
function playlist(s){
 try{const u=new URL(s),h=u.hostname.replace(/^(www|m|music)\./,''),id=u.searchParams.get('list')
 if(['youtube.com','youtu.be'].includes(h)&&/^https?:$/.test(u.protocol)&&listID(id))return id}catch{}
}
function urlFor(v){
 return v.list?'https://www.youtube.com/playlist?list='+v.list:'https://youtu.be/'+v.id
}
function options(){
 $('#listBox').hidden=!playlist($('#link').value)
 $('#countLabel').hidden=$('#cadence').value==='once'
}
$('#link').oninput=options
$('#cadence').onchange=options
function add(v,uid=null){
 if(page==='player'){if(!confirm('Leave playback to schedule a class?'))return;go('plans')}
 editing=uid;$('#editor').reset()
 $('#warning').textContent=''
 $('#link').value=v?urlFor(v):''
 $('#titleInput').value=v?.title||''
 $('#position').value=v?.pos||1
 $('#series').hidden=!!uid
 $('#auto').checked=!!v?.auto
 const stamp=istIso(v?.start||Date.now()+600000);$('#when').value=stamp.slice(0,10);$('#classTime').innerHTML=indiaTime('class',stamp.slice(11,16))
 options();$('dialog').showModal()
}
function slots(start,mode,count){
 const d=new Date(start),out=[]
 while(out.length<count){
 if(mode!=='work'||![0,6].includes(new Date(+d+19800000).getUTCDay()))out.push(+d)
 d.setUTCDate(d.getUTCDate()+(mode==='week'?7:1))
 }
 return out
}
$('#editor').onsubmit=e=>{
 e.preventDefault()
 const url=$('#link').value.trim(),list=playlist(url),pos=list?Number($('#position').value):1
 const id=list?'pl_'+list+'_'+pos:videoId(url)
 const title=$('#titleInput').value.trim()||(list?'YouTube playlist':'YouTube lecture')
 const warn=s=>$('#warning').textContent=s
 if(!id||!Number.isInteger(pos)||pos<1||pos>5000)return warn('Use a YouTube video or public playlist URL and a valid position.')
 const item={id,list,pos,title}
 if(e.submitter?.name==='watch'){$('dialog').close();play(item);return}
 const start=Date.parse($('#when').value+'T'+istValue('class')+'+05:30'),mode=$('#cadence').value
 if(!(start>Date.now()))return warn('Choose a future date and time.')
 const series=editing?findPlan(editing)?.series:crypto.randomUUID()
 const auto=$('#auto').checked
 const count=mode==='once'?1:Number($('#count').value)
 if(!Number.isInteger(count)||count<1||count>90)return warn('Choose between 1 and 90 classes.')
 const other=plans.filter(x=>x.uid!==editing)
 const newRows=slots(start,mode,count).map((time,i)=>({...item,start:time,auto,uid:crypto.randomUUID(),series:editing||count>1?series:null,...(list?{id:'pl_'+list+'_'+(pos+i),pos:pos+i}:{})}))
 if(newRows.some(row=>other.some(x=>x.start===row.start)))return warn('One of these times already has a class. Pick another time.')
 plans=other.concat(newRows);put('plans',plans);$('dialog').close();go('plans')
 if(auto&&!ready()){pending=()=>go('plans');showNotice()}
}
function removeSeries(id){if(confirm('Remove every class in this series?')){plans=plans.filter(x=>x.series!==id);put('plans',plans);go(page)}}
function tools(){
 return '<div class="panel"><h3>Prepare for class</h3><p>Keep this tab visible and your laptop awake. Auto-start skips busy players and waits for YouTube permission. A sleeping device may miss the start.</p><div class=row>'+btn(ready()?'YouTube enabled':'Enable YouTube for this visit',ready()?"go('privacy')":'enableYT()','accent')+btn('Keep screen awake','awake(this)')+btn('Calendar reminders','classCalendar()')+'</div><small id=awakeInfo></small></div>'
}
function enableYT(){pending=()=>go('plans');showNotice()}
let wake
async function awake(b){
 if(wake&&!wake.released){await wake.release();return}
 try{
 wake=await navigator.wakeLock.request('screen')
 b.textContent='Release screen wake lock'
 wake.onrelease=()=>{b.textContent='Keep screen awake';if($('#awakeInfo'))$('#awakeInfo').textContent='Screen wake lock released.'}
 $('#awakeInfo').textContent='Active while this screen is visible. Closing the laptop can still put it to sleep.'
 }catch{$('#awakeInfo').textContent='Wake lock unavailable. Check your device sleep settings.'}
}
function classCalendar(){
 const stamp=d=>new Date(d).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const rows=plans.filter(x=>x.start>Date.now())
 if(!rows.length)return alert('Schedule a future class first.')
 const events=rows.flatMap(x=>['BEGIN:VEVENT','UID:'+x.uid+'@intellectca','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(x.start),'DTEND:'+stamp(x.start+3600000),'SUMMARY:IntellectCA class'+(x.list?' - Video '+x.pos:''),'URL:'+location.origin+location.pathname+'#classes','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Class in ten minutes','TRIGGER:-PT10M','END:VALARM','END:VEVENT'])
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//IntellectCA//Classes//EN',...events,'END:VCALENDAR',''].join('\r\n')],{type:'text/calendar'}));a.download='Classes.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
let lockEnd=0,held=0,kind='',ticker
function endLock(){
 lockEnd=0;held=0;clearInterval(ticker);body.classList.remove('locked')
 if($('#lockbar'))$('#lockbar').hidden=true
 if($('#normal'))$('#normal').hidden=false
}
function lock(){
 lockEnd=Date.now()+Number($('#length').value)*60000
 $('#normal').hidden=true;$('#lockbar').hidden=false
 body.classList.add('locked');scrollTo(0,0)
 ticker=setInterval(updateLock,80);updateLock()
}
function updateLock(){
 const s=Math.ceil((lockEnd-Date.now())/1000)
 if(s<=0||held&&performance.now()-held>=3000){endLock();return}
 $('#remaining').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
 $('#hold').style.setProperty('--hold',(held?(performance.now()-held)/30:0)+'%')
}
function startHold(type){if(lockEnd&&!held){held=performance.now();kind=type}}
function stopHold(){held=0}
window.addEventListener('blur',stopHold)
document.addEventListener('keydown',e=>{
 if(!lockEnd)return
 if(e.ctrlKey&&e.shiftKey&&e.code==='KeyQ'){e.preventDefault();if(!e.repeat)startHold('key')}
})
document.addEventListener('keyup',e=>{if(kind==='key'&&(!e.ctrlKey||!e.shiftKey||e.code==='KeyQ'))stopHold()})
function play(v,sec=0){
 if(!v||!(v.list?listID(v.list)&&Number.isInteger(v.pos)&&v.pos>0:valid(v.id)))return
 if(!ready()){pending=()=>play(v,sec);showNotice();return}
 endLock()
 if(page!=='player')last=page
 page='player';generation++;body.classList.remove('toggle','focus');scrollTo(0,0)
 const src=v.list?'videoseries?list='+v.list+'&index='+(v.pos-1):v.id+'?start='+Math.max(0,Math.floor(sec))
 main.innerHTML=`<div id=normal class=row><button onclick="go(last)">Back</button><button id=mode onclick="focusMode()">Focus mode</button>
 <select aria-label="Lock duration" id=length>${[1,15,25,45,60,90,120,180].map(n=>'<option '+(n===45?'selected':'')+' value="'+n+'">'+n+' min</option>').join('')}</select><button onclick="lock()" class=primary>Lecture lock</button></div>
 <div class=row hidden id=lockbar><b id=remaining></b><button id=hold>Hold 3s to exit</button><span id=lockHelp>Hold Ctrl + Shift + Q on the page</span><button id=emergency onclick="endLock()">Exit now</button></div>
 <iframe id=player title="YouTube player" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen src="https://www.youtube-nocookie.com/embed/${src}&playsinline=1&autoplay=${v.list&&v.pos>1?'0&enablejsapi=1&origin='+encodeURIComponent(location.origin):'1'}" ></iframe>
 <div class=extra><h2>${esc(v.title)}</h2><p>${v.list?'Playlist item '+v.pos+' · Check the position in YouTube’s playlist menu. Playback starts at the beginning of the item. ':''}If paused, press Play. Lecture lock holds this page still and leaves YouTube controls available.</p>
 <div class=row><button onclick="add(current)" class=primary>Schedule</button><button onclick="play(current)">Restart</button><a class=accent href="${urlFor(v)}" target=_blank rel=noopener>Open on YouTube</a></div><label>Study notes · this browser<textarea rows=5></textarea></label></div>`
 if(v.list&&v.pos>1){
 const frame=$('#player')
 const bind=()=>{
 if(!frame.isConnected||!window.YT?.Player)return
 new YT.Player(frame,{events:{onReady:e=>{
 if(!frame.isConnected)return
 const item={listType:'playlist',list:v.list,index:v.pos-1,startSeconds:0}
 if(document.hidden)e.target.cuePlaylist(item)
 else e.target.loadPlaylist(item)
 }}})
 }
 if(window.YT?.Player)bind()
 else{
 window.onYouTubeIframeAPIReady=bind
 if(!$('#ytApi')){
 const script=document.createElement('script')
 script.id='ytApi';script.src='https://www.youtube.com/iframe_api';document.head.append(script)
 }
 }
 }
 const hold=$('#hold')
 hold.onpointerdown=e=>{hold.setPointerCapture(e.pointerId);startHold('pointer')}
 hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=stopHold
 current=v
 const box=$('textarea');box.value=get(v.id)||''
 box.oninput=()=>{save(v.id,box.value);put('index',[{id:v.id,list:v.list,pos:v.pos,title:'Lecture notes · '+new Date().toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'})},...read('index',[]).filter(x=>x.id!==v.id)])}
}
let previous=Date.now()-(location.hash==='#classes'?300000:0)
function checkTime(){
 const now=Date.now()
 const due=plans.filter(x=>x.start>previous&&x.start<=now).sort((a,b)=>b.start-a.start)[0]
 if(document.hidden)return
 previous=now
 if(!due)return
 if(page==="player"||$("dialog[open]")||page==='account'||page==='timer'&&clock)return
 if(page==='plans'||page==='home')go(page)
 if(due.auto&&ready()&&now-due.start<300000&&['home','plans'].includes(page))play(due)
}
document.addEventListener('visibilitychange',checkTime)
setInterval(checkTime,1000)
function accountPage(){
 if(session){
 main.innerHTML='<h1>Student account</h1><section class=panel><h2>'+esc(session.user.email)+'</h2><p>Your plans and notes are stored in this browser under your profile. They do not sync across devices. Anyone who can inspect this browser’s data may access them.</p><button class=primary onclick="logout()">Sign out</button></section>'
 return
 }
 main.innerHTML=`<h1>Student sign-in</h1><p>Continue as a guest or verify your email for a separate profile on this device.</p>
 <form id=signin class=panel><h2>Email sign-in</h2><p>Adult preview. A first sign-in creates an account with Supabase. Plans stay in this browser. Signing in opens a separate workspace from your guest plan.</p>
 <label>Email<input type=email id=email required autocomplete=email></label>
 <label id=tokenBox hidden>Code from your email<input id=token autocomplete=one-time-code inputmode=numeric pattern="[0-9]{6,10}"></label>
 <label class=check><input type=checkbox id=adult required>I am 18 or older and agree to the preview privacy terms.</label>
 <div class=row><button type=button onclick="go('privacy')">Privacy & terms</button><button id=submit class=primary>Send code</button></div>
 <p id=message role=status></p><button type=button onclick="go('home')">Continue as guest</button></form>`
 const form=$('#signin'),email=$('#email'),status=$('#message'),submit=$('#submit'),box=$('#tokenBox'),code=$('#token')
 form.onsubmit=async e=>{
 e.preventDefault()
 const request=box.hidden
 submit.disabled=true;status.textContent='Please wait…'
 try{
 const data=request?{email:email.value.trim(),create_user:true}:{email:email.value.trim(),type:'email',token:code.value.trim()}
 const r=await fetch(SUPABASE_URL+'/auth/v1/'+(request?'otp':'verify'),{method:'POST',headers:{apikey:SUPABASE_ANON_KEY,'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(18000)})
 if(!r.ok){status.textContent=r.status===429?'Too many requests. Wait before retrying.':request?'Could not send a code. Check the address and project email settings.':'Code invalid or expired. Request a new one.';return}
 if(request){
 box.hidden=false;email.readOnly=true;code.required=true;submit.textContent='Verify and sign in';status.textContent='Enter the code sent by Supabase. If only a link arrives, the owner needs to enable the email code template.'
 form.insertAdjacentHTML('beforeend','<button type=button onclick="accountPage()">Change email or retry</button>');code.focus()
 }else{
 const x=await r.json()
 if(!x.access_token||!x.user?.id)throw Error()
 sessionStorage.setItem('ica-login',JSON.stringify({access_token:x.access_token,user:{id:x.user.id,email:x.user.email},expires_at:x.expires_at||Math.floor(Date.now()/1000)+x.expires_in}))
 location.reload()
 }
 }catch{status.textContent='Unable to complete sign-in. Check connectivity and browser storage.'}
 finally{submit.disabled=false}
 }
}
async function logout(){
 sessionStorage.removeItem('ica-login')
 try{await fetch(SUPABASE_URL+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:SUPABASE_ANON_KEY,Authorization:'Bearer '+session.access_token},signal:AbortSignal.timeout(4500)})}catch{}
 location.reload()
}
if(session)setInterval(()=>{if(session.expires_at*1000<Date.now()&&page!=='player'&&!$('dialog[open]')){sessionStorage.removeItem('ica-login');location.reload()}},10000)
function safePage(){
 main.innerHTML=`<h1>Safe mode</h1><p>Choose the level of support you need.</p><div class=split>
 <div class=panel><h2>Study on this page</h2><p>Open a video and choose a lock duration. Hold the exit button for three seconds, or hold Ctrl + Shift + Q while this page has focus. If your browser reserves the shortcut, use the button. Exit now is always available.</p>
 <button class=primary onclick="add()">Schedule a class</button><p>For book study, pause your timer whenever you switch away from the tab.</p><button class=accent onclick="go('timer')">Set a focus timer</button></div>
 <div class=panel><h2>Chrome companion</h2><p>Optional desktop extension for timed blocking of new Instagram, YouTube and selected adult-site visits. You choose the domains, duration and optional class opening time. It cannot filter every adult page, close existing tabs or block installed apps.</p>
 <p>For wider filtering use <a href="https://www.google.com/safesearch" target=_blank rel=noopener>Google SafeSearch</a> for search results and device-level content controls for apps.</p>
 <p><a href="https://github.com/tusharjain7366-png/Intellectca/tree/progress/ist-community-20270101/project/companion" target=_blank rel=noopener>Chrome extension source and setup</a></p><small>The companion is a separate developer preview. No extension installation is required for lectures.</small></div></div>`
}
