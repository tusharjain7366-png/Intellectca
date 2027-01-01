const $=id=>document.getElementById(id)
$('india').innerHTML=indiaTime('rem',istIso(Date.now()+600000).slice(11,16));$('time').value=istIso(Date.now()+600000).slice(0,10)
async function show(){
 const x=await chrome.storage.local.get(null)
 $('status').textContent=x.end>Date.now()?'Blocking until '+istStamp(x.end):'Blocking off'
 $('when').textContent=x.time>Date.now()?'Opens '+istStamp(x.time):'No class reminder set.'
}
async function run(type){
 $('error').textContent=''
 const domains=$('custom').value.toLowerCase().split(/[\s,]+/).filter(Boolean)
 if(type==='start'&&domains.some(d=>!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(d)))return $('error').textContent='Enter domains only, without https:// or paths.'
 if($('ig').checked)domains.push('instagram.com')
 if($('yt').checked)domains.push('youtube.com','youtu.be')
 if($('safe').checked)domains.push('pornhub.com','xvideos.com','xnxx.com','xhamster.com','redtube.com','youporn.com','onlyfans.com','chaturbate.com')
 try{
 const result=await chrome.runtime.sendMessage({type,domains:[...new Set(domains)],minutes:Number($('duration').value),time:Date.parse($('time').value+'T'+istValue('rem')+'+05:30'),site:$('site').value})
 if(result.error)$('error').textContent=result.error
 await show()
 }catch{$('error').textContent='Could not change rules. Disable the extension in Chrome to release all blocks.'}
}
for(const type of ['start','stop','set','cancel'])$(type).onclick=()=>run(type)
show();setInterval(show,2000)
