let room='f-acc',member=null,dm=null,clubRun=0
const rules='Study only. No dating, harassment, spam, pirated material or sharing contact details. Violations may lead to suspension or a permanent ban after review.'
const nick=id=>'Scholar '+id.slice(0,6).toUpperCase()
const skillSet=['Learning','Practising','Confident'],goals=['Explain concepts','Solve questions','Revise together'],windows=['Morning','Afternoon','Evening','Night']
function choices(label,id,items,current){
 return '<label>'+label+'<select id="'+id+'">'+items.map(x=>'<option '+(x===current?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
}
function paperMenu(id,pick){
 return '<label>Paper<select id="'+id+'">'+levels.map(l=>'<optgroup label="'+l.label+'">'+l.subjects.map(s=>'<option value="'+s.id+'" '+(s.id===pick?'selected':'')+'>'+l.label+' · '+esc(s.name)+'</option>').join('')+'</optgroup>').join('')+'</select></label>'
}
function openRoom(id){room=id;go('rooms')}
async function social(op,args={}){
 const res=await fetch(SUPABASE_URL+'/rest/v1/rpc/ica_social',{method:'POST',headers:{apikey:SUPABASE_ANON_KEY,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify({op,args}),signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error(res.status===404?'Community setup is pending in Supabase.':res.status===401?'Sign in again to continue.':'Request declined. Check your connection, message and permissions. Wait a few seconds between posts.')
 const data=await res.json()
 if(data.banned)throw Error('Community access suspended. Contact the site owner for review.')
 return data
}
function clubError(e){if($('#clubStatus'))$('#clubStatus').textContent=e.message}
async function action(op,peer,extra={}){
 const gen=generation
 if(op==='report'){
 const reason=prompt('Report and block this student. Briefly describe the issue for the moderator, without sharing personal details.')
 if(!reason?.trim())return
 extra.reason=reason.trim()
 }
 if(['off','disconnect','block'].includes(op)&&!confirm('This will end the affected matches and invitations. Continue?'))return
 try{
 await social(op,{peer,...extra})
 if(gen!==generation)return
 dm=null
 if(op==='report')alert('Report saved for moderator review. This student is blocked.')
 go(page)
 }catch(e){if(gen===generation)clubError(e)}
}
function controls(id,post){
 return btn('Report & block',"action('report','"+id+"',{post:"+(post?"'"+post+"'":"null")+"})")+btn('Block',"action('block','"+id+"')")
}
function community(id){
 const gen=generation
 dm=null;member=null;clubRun++
 main.innerHTML='<h1>'+(id==='rooms'?'Subject groups':'Study partners')+'</h1><p>'+(id==='rooms'?'Ask a doubt or explain a solution in any of the 16 paper groups.':'Meet someone preparing for the same paper. Private chat opens after both students agree.')+'</p><div class="panel policy"><b>Community rules · 18+ pilot</b><br>'+rules+'</div><p role=status id=clubStatus></p><div id=club></div>'
 if(!session){
 $('#club').innerHTML='<div class="row between"><b>Guest preview · no messages sent</b>'+btn('Sign in to participate',"go('account')",'primary')+'</div><div id=space></div>'
 return renderSpace()
 }
 $('#clubStatus').textContent='Connecting…'
 social('me').then(x=>{
 if(generation!==gen)return
 $('#clubStatus').textContent=''
 if(x.join){
 $('#club').innerHTML='<div class=panel><h2>Join the study community</h2><p>Your alias and group posts are visible to members. Matching is optional. Profiles, invitations, messages and reports are stored in Supabase. Administrators can access messages for moderation. Chats are not end-to-end encrypted.</p><label class=check><input id=agreeRules type=checkbox>I am at least 18 and agree to the rules above.</label>'+btn('Join community',"if($('#agreeRules').checked)action('join',null,{adult:true});else $('#clubStatus').textContent='Please confirm the age requirement and rules.'",'primary')+'</div>'
 return
 }
 member=x
 $('#club').innerHTML='<div class="row between"><b>'+nick(x.id)+'</b>'+btn('Refresh',call('go',page))+'</div><div id=space></div><details class=panel><summary>Blocked students ('+x.blocked.length+')</summary>'+x.blocked.map(i=>btn('Unblock '+nick(i),"action('unblock','"+i+"')")).join('')+'</details>'
 renderSpace()
 }).catch(e=>{if(generation===gen)clubError(e)})
}
function renderSpace(){
 const space=$('#space')
 if(page==='partners')return partnerForm(space)
 space.innerHTML=paperMenu('paperChoice',room)+'<div id=messages></div>'
 $('#paperChoice').onchange=e=>{room=e.target.value;openChat()}
 openChat()
}
function openChat(peer=null){
 dm=peer
 const run=++clubRun,gen=generation
 const title=peer?'Private study chat · '+nick(peer):by(papers,room).name
 $('#messages').innerHTML='<section class=panel><h2>'+esc(title)+'</h2>'+(peer?'<div class=row>'+btn('Back to partners',"go('partners')")+controls(peer)+'</div>':'')+'<div id=thread role=log></div><form id=postBox><label>'+(member?'Message':'Private practice draft')+'<textarea id=bodyText required rows=3 maxlength=700 placeholder="Describe your question and what you have tried…"></textarea></label><div class="row between"><small>'+(member?'Last 60 messages · updates every 15 seconds':'Only you can see this draft in this browser.')+'</small><button class=primary>'+(member?'Send':'Save draft')+'</button></div><small id=postInfo role=status></small></form></section>'
 const form=$('#postBox'),field=$('#bodyText'),info=$('#postInfo'),log=$('#thread')
 if(!member){
 field.value=get('draft-'+room)||''
 form.onsubmit=e=>{e.preventDefault();if(save('draft-'+room,field.value))info.textContent='Saved on this device.'}
 return
 }
 const dest=peer?{peer}:{room}
 let request=0
 const active=()=>generation===gen&&clubRun===run
 async function update(){
 const seq=++request
 try{
 const data=await social('read',dest)
 if(!active()||seq!==request)return
 const near=log.scrollHeight-log.scrollTop-log.clientHeight<65
 const html=data.posts.map(p=>'<article class="'+(p.author===member.id?'mine':'')+'"><small>'+nick(p.author)+' · '+istStamp(p.sent)+'</small><div>'+esc(p.body)+'</div>'+(p.author!==member.id?'<div class=row>'+controls(p.author,p.id)+'</div>':'')+'</article>').join('')||'<p>Start the discussion with a study question.</p>'
 if(log.innerHTML!==html){log.innerHTML=html;if(near)log.scrollTop=log.scrollHeight}
 info.textContent=''
 }catch(e){if(active()){log.textContent='';info.textContent=e.message}}
 }
 update()
 const timer=setInterval(()=>{if(!active())clearInterval(timer);else if(!document.hidden)update()},15000)
 form.onsubmit=async e=>{
 e.preventDefault()
 const body=field.value.trim()
 if(!body||/https?:\/\/|www\.|@|[0-9]{10}/i.test(body)){info.textContent='Enter a study question without links or contact details.';return}
 field.disabled=true
 try{await social('send',{...dest,body});field.value='';await update();log.scrollTop=log.scrollHeight}catch(e){info.textContent=e.message}finally{field.disabled=false;field.focus()}
 }
}
function rankMatch(a,b){
 return (a.slot===b.slot?4:0)+(a.goal===b.goal?3:0)+(a.skill===b.skill?2:Math.abs(skillSet.indexOf(a.skill)-skillSet.indexOf(b.skill))===1?1:0)
}
function partnerForm(space){
 const x=member||{}
 space.innerHTML='<form class=panel id=matchForm><h2>Find a study partner</h2>'+paperMenu('matchPaper',x.paper||room)+'<div class=matchFields>'+choices('Your current level','skill',skillSet,x.skill)+choices('Study goal','goal',goals,x.goal)+choices('Availability · IST','slot',windows,x.slot)+'</div><p>Levels are self-assessed. Matches prioritise overlapping study hours, shared goals and similar experience.</p><div class=row><button class=primary>'+(member?x.paper?'Update profile':'List my profile':'Preview sample matches')+'</button>'+(x.paper?'<button type=button onclick="action(\'off\')">Stop matching</button>':'')+'</div></form><div id=matches></div><div id=messages></div>'
 $('#matchForm').onsubmit=e=>{
 e.preventDefault()
 const a={room:$('#matchPaper').value,skill:$('#skill').value,goal:$('#goal').value,slot:$('#slot').value}
 if(member){
 if(x.paper&&x.paper!==a.room&&!confirm('Changing paper ends existing invitations and matches. Continue?'))return
 return action('profile',null,a)
 }
 showPeople(a,[{id:'Sample A',skill:'Learning',slot:'Morning',goal:'Explain concepts'},{id:'Sample B',skill:'Practising',slot:'Evening',goal:'Solve questions'},{id:'Sample C',skill:'Confident',slot:'Night',goal:'Revise together'}])
 }
 if(x.paper)showPeople({...x,room:x.paper},x.people)
}
function showPeople(a,people){
 const order=p=>Number(!!p.incoming)*25+Number(!!p.outgoing)*12+rankMatch(a,p)
 $('#matches').innerHTML='<h2>'+(member?'Your paper':'Sample profiles only')+' · '+esc(by(papers,a.room).name)+'</h2>'+(people.length?grid([...people].sort((a,b)=>order(b)-order(a)).map(p=>{
 const both=p.outgoing&&p.incoming
 const invite=op=>"action('"+op+"','"+p.id+"')"
 return '<section class=panel><small>'+(both?'Matched':p.incoming?'Invitation received':p.outgoing?'Invitation sent':p.slot===a.slot?'Same study window':'Different study window')+'</small><h3>'+(member?nick(p.id):p.id)+'</h3><p>'+esc(p.skill)+' · '+esc(p.slot)+' IST<br>'+esc(p.goal)+'</p>'+(member?'<div class=row>'+(both?btn('Open chat',call('openChat',p.id)+";$('#messages').scrollIntoView()",'primary'):!p.outgoing?btn(p.incoming?'Accept':'Invite',invite('invite'),'primary'):'')+(p.incoming||p.outgoing?btn(both?'End match':p.incoming?'Decline':'Withdraw',invite('disconnect')):'')+controls(p.id)+'</div>':'')+'</section>'
 })):'<p>No other students have opted in for this paper yet.</p>')
}
