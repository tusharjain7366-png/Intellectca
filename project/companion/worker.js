const store=chrome.storage.local,dnr=chrome.declarativeNetRequest
const sites={preview:'https://intellectca-study-tj.berrygerbil2048.chatgpt.site/#classes',live:'https://intellectca.vercel.app/#classes'}
async function block(end=0,domains=[]){
 const active=end>Date.now()&&domains.length>0
 if(active)await chrome.alarms.create('end',{when:end})
 await dnr.updateSessionRules({removeRuleIds:[1],addRules:active?[{id:1,priority:1,action:{type:'block'},condition:{excludedInitiatorDomains:["youtube-nocookie.com"],requestDomains:domains,resourceTypes:['main_frame']}}]:[]})
 if(active)await store.set({end,domains})
 else{await store.remove(['end','domains']);await chrome.alarms.clear('end')}
}
async function restore(){
 const x=await store.get(null)
 await block(x.end,x.domains)
 if(x.time>Date.now())await chrome.alarms.create('class',{when:x.time})
 else await store.remove(['time','site'])
}
chrome.runtime.onStartup.addListener(restore)
chrome.runtime.onInstalled.addListener(restore)
chrome.alarms.onAlarm.addListener(async a=>{
 const x=await store.get(null)
 if(a.name==='end'&&!(x.end>Date.now()))await block()
 if(a.name==='class'&&x.time&&x.time<=Date.now()){
 await store.remove(['time','site'])
 if(Date.now()-x.time<300000&&sites[x.site])await chrome.tabs.create({url:sites[x.site]})
 }
})
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(s.id!==chrome.runtime.id)return false
 async function action(){
 if(m.type==='start'){
 if(!m.domains?.length||!Number.isInteger(m.minutes)||m.minutes<1||m.minutes>120)throw Error('Choose at least one site and a duration.')
 await block(Date.now()+60000*m.minutes,m.domains)
 }else if(m.type==='stop')await block()
 else if(m.type==='set'){
 if(!(m.time>Date.now())||!sites[m.site])throw Error('Choose a future time.')
 await store.set({time:m.time,site:m.site});await chrome.alarms.create('class',{when:m.time})
 }else if(m.type==='cancel'){await chrome.alarms.clear('class');await store.remove(['site','time'])}
 }
 action().then(()=>reply({ok:true})).catch(e=>reply({error:e.message}))
 return true
})
