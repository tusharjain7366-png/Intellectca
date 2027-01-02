// Vercel function. Cache public catalogue GETs only. All billing paths fail closed.
const base='https://yeshziuhucvaeupyugdg.supabase.co'
const asset=base+'/storage/v1/object/public/ica-video-lengths-v1/catalogue.json'
const prices={monthly:9900,quarterly:24900,half:44900,annual:79900}
const call=(url,opts={})=>fetch(url,{...opts,redirect:'error',signal:AbortSignal.timeout(8500)})
module.exports=async function handler(req,res){
 const fail=(code,message)=>res.status(code).json({message})
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 try{
  if(req.method==='GET'){
   const r=await call(asset)
   if(!r.ok)return fail(503,'Lecture update in progress.')
   const data=await r.json()
   if(data.version!==1||!Array.isArray(data.rows)||!(data.updated>Date.now()-28*86400000))return fail(503,'Catalogue refresh pending.')
   res.setHeader('Cache-Control','public, max-age=900')
   res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=3600, stale-while-revalidate=7200')
   return res.status(200).json(data)
  }
  if(req.method!=='POST')return fail(405,'Unsupported method')
  const {RAZORPAY_KEY_ID:key,RAZORPAY_KEY_SECRET:secret,SUPABASE_PUBLISHABLE_KEY:pub,TEST_USER_ID:tester}=process.env
  // This build cannot charge anyone or grant a subscription.
  if(!key?.startsWith('rzp_test_')||!secret||!pub?.startsWith('sb_publishable_')||!tester)return fail(503,'Checkout is disabled. No payment taken.')
  const token=req.headers.authorization
  if(!token?.startsWith('Bearer '))return fail(401,'Sign in first.')
  const auth=await call(base+'/auth/v1/user',{headers:{apikey:pub,Authorization:token}})
  if(!auth.ok||(await auth.json()).id!==tester)return fail(403,'Restricted to the designated test account.')
  const {plan,order}=req.body||{}
  if(!Object.hasOwn(prices,plan))return fail(400,'Invalid plan')
  const headers={Authorization:'Basic '+Buffer.from(key+':'+secret).toString('base64'),'Content-Type':'application/json'}
  const url='https://api.razorpay.com/v1/payment_links'
  if(order!==undefined){
   if(!/^plink_[A-Za-z0-9]+$/.test(order))return fail(400,'Invalid reference')
   const check=await call(url+'/'+order,{headers})
   if(!check.ok)return fail(502,'Unable to check payment.')
   const item=await check.json()
   if(item.notes?.plan!==plan||item.amount!==prices[plan]||item.currency!=='INR'||item.notes?.mode!=='ica_test')return fail(409,'Reference mismatch')
   return res.status(200).json({simulated:true,paid:item.status==='paid'&&item.amount_paid===item.amount})
  }
  const r=await call(url,{method:'POST',headers,body:JSON.stringify({amount:prices[plan],currency:'INR',description:'IntellectCA planner test · '+plan,notes:{plan,mode:'ica_test'},notify:{sms:false,email:false},reminder_enable:false})})
  if(!r.ok)return fail(502,'Test link unavailable.')
  const link=await r.json()
  if(!/^https:\/\/(rzp\.io|rzp\.io\.in|rzp\.in|razorpay\.com)\//.test(link.short_url)||!/^plink_[a-zA-Z0-9]+$/.test(link.id))return fail(502,'Unexpected payment link.')
  return res.status(200).json({simulated:true,order:link.id,url:link.short_url})
 }catch{return fail(503,'Service unavailable. Try again later.')}
}
