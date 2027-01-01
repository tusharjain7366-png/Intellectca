// IntellectCA - YouTube Lecture Synchronisation
// Automated YouTube to Supabase importer

async function main() {

const handles = `
CANitinGoel
CAAnshulAgrawal
CAHardikManchanda
CAWallahbyPW
ArjunChhabraTutorial
CAGurpreetSingh
CAIndreshGandhi
CAShantamGupta
CAPranavPopat
CANishantKumar
AnuragChauhan
VishwasCA
LoveKaushik
CAHarshadJaju
CAMohnishVora
CAFinalwithAkashKandoi
CAParveenSharma
CAParveenJindal
CAJaiChawla
CAShubhamSinghal
CAAmitPopli
BhanwarBorana
VishalBhattad
CAArvindTuli
CAJasmeetSingh
CAVijaySarda
CAVinodReddy
CASunilKeswani
CARahulGarg
ShubhamKeswani
NeerajArora
CARishabhJain
CAKapilGoyal
CAKishanKumar
CAAjayAgarwal
CAPratikJagati
CASarthakJain
CAChinmayaHegde
CAPradnyaMundada
CAPavanKarmele
CARohitChipper
CAPankajGarg
CAAartiLahoti
CAPragneshKanabar
CAHemantSomani
CAAbhishekBansal
CAJyotiDeshwal
CAAarishKhan
CAAtulAgarwal
CASiddharthAgarwal
CAVinodGupta
CAKaranSheth
CAAkshanshGarg
CARiddhiBaghmar
CAYashvantMangal
CAAmitTated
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
      part: 'snippet,status',
      id: ids.join(',')
    });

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
