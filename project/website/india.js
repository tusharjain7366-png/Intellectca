const istIso=t=>new Date(+t+19800000).toISOString()
function istStamp(t){
 const d=new Date(t)
 return d.toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'})+' · '+d.toLocaleTimeString('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true})+' IST'
}
function indiaTime(id,time){
 const [h,m]=time.split(':').map(Number)
 const select=(suffix,options,v)=>'<select aria-label="'+suffix+'" id="'+id+suffix+'">'+options.map(x=>'<option '+(v===x?'selected':'')+'>'+x+'</option>').join('')+'</select>'
 return '<div class=ist>'+select('Hour',Array.from({length:12},(_,i)=>i+1),h%12||12)+':'+select('Minute',Array.from({length:60},(_,i)=>String(i).padStart(2,'0')),String(m).padStart(2,'0'))+select('Period',['AM','PM'],h>=12?'PM':'AM')+' IST</div>'
}
function istValue(id){
 const get=k=>document.getElementById(id+k).value
 return String(+get('Hour')%12+(get('Period')==='PM'?12:0)).padStart(2,'0')+':'+get('Minute')
}
