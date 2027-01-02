// IntellectCA - YouTube Lecture Synchronisation
// Automated YouTube to Supabase importer

async function main() {

const handles = `
CAHardikManchanda
CAHarshadJaju
CAAakashKandoi
CABhanwarBorana
CAJasmeetSingh
CAVijaySarda
CAVinodReddy
ShubhamKeswani
NeerajArora
CAKapilGoyal
CAPavanKarmele
CAJyotiDeshwal
CAAarishKhan
CAAkshanshGarg
`.trim().split(/\s+/);

const base =
  'https://yeshziuhucvaeupyugdg.supabase.co/rest/v1/ica_';

const {
  SUPABASE_SERVICE_KEY: key,
  YOUTUBE_API_KEY: youtube
} = process.env;

if (!key || !youtube) {
  throw Error('Missing GitHub Actions secrets');
}

const now = () => new Date().toISOString();

async function request(url, opts, label) {
  let res;

  try {
    res = await fetch(url, {
      ...opts,
      signal: AbortSignal.timeout(18000),
      redirect: 'error'
    });
  } catch {
    throw Error(label + ' connection failed');
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));

    const reason =
      error.error?.errors?.[0]?.reason ||
      error.code ||
      '';

    throw Error(
      label + ' HTTP ' + res.status + ' ' + reason
    );
  }

  return res;
}

// Supabase database connection

async function db(path, method = 'GET', rows) {

  const headers = {
    apikey: key,
    Prefer: 'resolution=merge-duplicates,return=minimal',
    'Content-Type': 'application/json'
  };

  if (key.startsWith('eyJ')) {
    headers.Authorization = 'Bearer ' + key;
  }

  const res = await request(
    base + path,
    {
      method,
      headers,
      body: JSON.stringify(rows)
    },
    'Supabase ' + path.split('?')[0]
  );

  if (method === 'GET') {
    return res.json();
  }
}

// YouTube API connection and quota management

let calls = 0;

async function yt(endpoint, params) {

  if (++calls > 600) {
    throw Error('Run budget exhausted');
  }

  const res = await request(
    'https://www.googleapis.com/youtube/v3/' +
      endpoint + '?' + new URLSearchParams(params),
    {
      headers: {
        'X-Goog-Api-Key': youtube
      }
    },
    endpoint
  );

  const json = await res.json();

  if (!Array.isArray(json.items)) {
    throw Error('Unexpected ' + endpoint + ' response');
  }

  return json;
}

// Fetch real public and embeddable videos

async function page(channel, playlist, token) {

  const list = await yt('playlistItems', {
    playlistId: playlist,
    part: 'contentDetails',
    maxResults: 50,
    ...(token ? { pageToken: token } : {})
  });

  const ids = [
    ...new Set(
      list.items
        .map(i => i.contentDetails?.videoId)
        .filter(Boolean)
    )
  ];

  if (ids.length) {

    const videos = await yt('videos', {
      part: 'snippet,status,contentDetails',
      id: ids.join(',')
    });

    updateLengths(ids,videos.items)
    const rows = videos.items
      .filter(v =>
        v.status?.privacyStatus === 'public' &&
        v.status.embeddable
      )
      .map(v => ({
        channel,
        id: v.id,
        title: v.snippet.title,
        published_at: v.snippet.publishedAt,
        checked_at: now()
      }));

    if (rows.length) {
      await db(
        'lectures?on_conflict=channel,id',
        'POST',
        rows
      );
    }

    const skipped = ids.filter(
      id => !rows.some(r => r.id === id)
    );

    if (skipped.length) {
      await db(
        'lectures?channel=eq.' +
          encodeURIComponent(channel) +
          '&id=in.(' + skipped.join(',') + ')',
        'DELETE'
      );
    }
  }

  return list.nextPageToken || null;
}

// Load previous synchronisation progress

const progress = await db('progress?select=*');

const queue = [];

let failures = 0;

function failed(channel, e) {

  failures++;

  console.error('@' + channel, e.message);

  if (
    /quotaExceeded|dailyLimitExceeded|HTTP 401|keyInvalid|API_KEY_INVALID/
      .test(e.message)
  ) {
    throw Error('Check project quota and credentials');
  }
}

// Save progress after every successful page

async function checkpoint(p, next) {

  p.cursor_token = next;

  if (!next) {

    await db(
      'lectures?channel=eq.' +
        encodeURIComponent(p.channel) +
        '&checked_at=lt.' +
        encodeURIComponent(p.started),
      'DELETE'
    );

    p.finished = now();
  }

  await db(
    'progress?on_conflict=channel',
    'POST',
    [p]
  );

  if (next) {
    queue.push(p);
  }
}

// Remove expired cached metadata

await db(
  'lectures?checked_at=lt.' +
    encodeURIComponent(
      new Date(
        Date.now() - 29 * 86400000
      ).toISOString()
    ),
  'DELETE'
);

console.log('Starting IntellectCA synchronisation');

// Public asset contains only public YouTube IDs, lengths and check dates.
const bucket='ica-video-lengths-v1'
const store=base.split('/rest/')[0]+'/storage/v1/'
const headers={apikey:key,'Content-Type':'application/json'}
if(key.startsWith('eyJ'))headers.Authorization='Bearer '+key
const file=store+'object/'+bucket+'/lengths.json'
const lengths=Object.create(null)
let writable=false
function updateLengths(ids,items){
 for(const id of ids)delete lengths[id]
 for(const v of items){
  const m=/^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(v.contentDetails?.duration)
  if(!m||!v.status?.embeddable||v.status.privacyStatus!=='public'||!/^[\w-]{11}$/.test(v.id))continue
  const [,d=0,h=0,min=0,s=0]=m
  const seconds=d*86400+h*3600+min*60+Number(s)
  if(seconds>0)lengths[v.id]=[seconds,Date.now()]
 }
}
async function publish(){
 if(!writable)return
 await request(file,{method:'POST',headers:{...headers,'x-upsert':'true','cache-control':'max-age=300'},body:JSON.stringify(lengths)},'Publish durations')
 console.log('Public video lengths',Object.keys(lengths).length)
}
async function backfill(){
 const buckets=await (await request(store+'bucket',{headers},'List buckets')).json()
 if(!buckets.some(b=>b.id===bucket)){
  await request(store+'bucket',{headers,method:'POST',body:JSON.stringify({id:bucket,name:bucket,public:true,allowed_mime_types:['application/json'],file_size_limit:2000000})},'Create lengths bucket')
 }else{
  const r=await fetch(file,{headers,redirect:'error',signal:AbortSignal.timeout(18000)})
  if(r.ok){
   for(const [id,pair] of Object.entries(await r.json())){
    if(/^[\w-]{11}$/.test(id)&&Array.isArray(pair)&&pair.length===2&&pair.every(Number.isSafeInteger)&&pair[1]>Date.now()-28*86400000&&pair[1]<=Date.now())lengths[id]=pair
   }
  }else if(![400,404].includes(r.status))throw Error('Read durations HTTP '+r.status)
 }
 writable=true
 const missing=new Set()
 for(let offset=0;offset<50000;offset+=1000){
  const rows=await db('lectures?select=id&channel=in.('+handles.join(',')+')&order=published_at.desc,id.asc,channel.asc&limit=1000&offset='+offset)
  for(const {id} of rows)if(!lengths[id]&&/^[\w-]{11}$/.test(id))missing.add(id)
  if(rows.length<1000)break
 }
 const ids=[...missing]
 for(let i=0;i<ids.length&&calls<450;i+=50){
  const batch=ids.slice(i,i+50)
  const videos=await yt('videos',{part:'contentDetails,status',id:batch.join(',')})
  updateLengths(batch,videos.items)
  if(i===950)await publish()
 }
 await publish()
}
try{await backfill()}catch(e){console.error('Duration cache',e.message);process.exitCode=1}

// Check latest uploads for every channel

for (const channel of handles) {

  try {

    const old = progress.find(
      p => p.channel === channel
    );

    const refresh =
      !old ||
      (
        old.finished &&
        Date.now() - Date.parse(old.finished) >
          7 * 86400000
      );

    const started = now();

    let playlist = old?.playlist;

    if (refresh) {

      const info = await yt('channels', {
        part: 'contentDetails',
        forHandle: channel
      });

      playlist =
        info.items[0]?.contentDetails
          ?.relatedPlaylists?.uploads;

      if (!playlist) {
        throw Error(
          'Channel handle not found. Verify handle.'
        );
      }
    }

    const next = await page(channel, playlist);

    if (refresh || !next) {

      await checkpoint(
        {
          channel,
          playlist,
          started,
          finished: null
        },
        next
      );

    } else if (old.cursor_token) {

      queue.push(old);
    }

    console.log(
      '@' + channel + ' latest page checked'
    );

  } catch (e) {

    failed(channel, e);
  }
}

// Continue importing older lectures

while (queue.length && calls <= 598) {

  const p = queue.shift();

  try {

    const next = await page(
      p.channel,
      p.playlist,
      p.cursor_token
    );

    await checkpoint(p, next);

  } catch (e) {

    if (e.message.includes('invalidPageToken')) {

      await db(
        'progress?channel=eq.' +
          encodeURIComponent(p.channel),
        'DELETE'
      );
    }

    failed(p.channel, e);
  }
}

await publish()
// Publish one public snapshot after a completed sweep. Never include student records.
async function publishLibrary(){
 const rows=[]
 const fields='id,title,channel,published_at,checked_at'
 for(let offset=0;offset<100000;offset+=1000){
  const batch=await db('lectures?select='+fields+'&channel=in.('+handles.join(',')+')&order=channel,id&limit=1000&offset='+offset)
  rows.push(...batch)
  if(batch.length<1000)break
  if(offset===99000)throw Error('Catalogue needs partitioning')
 }
 const snapshot=require('./catalogue.cjs')(rows,lengths)
 const body=JSON.stringify(snapshot)
 if(Buffer.byteLength(body)>1900000)throw Error('Catalogue needs partitioning')
 await request(file.replace('lengths.json','catalogue.json'),{method:'POST',headers:{...headers,'x-upsert':'true','cache-control':'max-age=900'},body},'Publish catalogue')
 console.log('Published',snapshot.rows.length,'unique lecture cards')
}
if(writable)await publishLibrary()

// Final synchronisation report

console.log('IntellectCA sync report');

console.log({
  channels: handles.length,
  calls,
  pending: queue.length,
  failures
});

if (failures) {
  process.exitCode = 1;
}

}

main().catch(e => {
  console.error(e.message);
  process.exitCode = 1;
});
