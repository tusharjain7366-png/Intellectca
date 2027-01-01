/**
 * IntellectCA — Zero-Cost Daily YouTube-to-Supabase Auto-Sync
 * -----------------------------------------------------------
 * Runs once a day via GitHub Actions (free tier).
 * Fetches ALL real videos from every CA faculty's YouTube Uploads playlist
 * and caches them inside your Supabase `videos` table.
 *
 * Result: 150,000+ students read ONLY from Supabase (0 YouTube API quota used!).
 *
 * Required Environment Variables (stored safely in GitHub Repository Secrets):
 *   - YOUTUBE_API_KEY       : Your free YouTube Data API v3 key
 *   - SUPABASE_URL          : https://yeshziuhucvaeupyugdg.supabase.co
 *   - SUPABASE_SERVICE_KEY  : Your Supabase `secret` / `service_role` key
 */

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

// List of faculties to sync (matches IDs in index.html)
const FACULTIES = [
  { id: 'ng-f', level: 'foundation', subject_id: 'f-acc', name: 'CA Nitin Goel', yt_handle: 'CANitinGoel' },
  { id: 'aa-f', level: 'foundation', subject_id: 'f-acc', name: 'CA Anshul Agrawal', yt_handle: 'CAAnshulAgrawal' },
  { id: 'hm-f', level: 'foundation', subject_id: 'f-acc', name: 'CA Hardik Manchanda', yt_handle: 'CAHardikManchanda' },
  { id: 'pw-fa', level: 'foundation', subject_id: 'f-acc', name: 'CA Wallah by PW', yt_handle: 'CAWallahbyPW' },
  { id: 'ac-f', level: 'foundation', subject_id: 'f-law', name: 'Arjun Chhabra ACT', yt_handle: 'ArjunChhabraTutorial' },
  { id: 'ig-f', level: 'foundation', subject_id: 'f-law', name: 'CA Indresh Gandhi', yt_handle: 'CAIndreshGandhi' },
  { id: 'sg-f', level: 'foundation', subject_id: 'f-law', name: 'CA Shantam Gupta', yt_handle: 'CAShantamGupta' },
  { id: 'pp-f', level: 'foundation', subject_id: 'f-qa', name: 'CA Pranav Popat', yt_handle: 'CAPranavPopat' },
  { id: 'lk-f', level: 'foundation', subject_id: 'f-eco', name: 'Love Kaushik', yt_handle: 'LoveKaushik' },
  { id: 'mv-f', level: 'foundation', subject_id: 'f-eco', name: 'CA Mohnish Vora', yt_handle: 'CAMohnishVora' },
  { id: 'ak-i', level: 'inter', subject_id: 'i-aa', name: 'CA Aakash Kandoi', yt_handle: 'CAFinalwithAkashKandoi' },
  { id: 'ng-i', level: 'inter', subject_id: 'i-aa', name: 'CA Nitin Goel', yt_handle: 'CANitinGoel' },
  { id: 'ss-i', level: 'inter', subject_id: 'i-law', name: 'CA Shubham Singhal', yt_handle: 'CAShubhamSinghal' },
  { id: 'bb-i', level: 'inter', subject_id: 'i-tax', name: 'CA Bhanwar Borana', yt_handle: 'BhanwarBorana' },
  { id: 'vb-i', level: 'inter', subject_id: 'i-tax', name: 'CA Vishal Bhattad', yt_handle: 'VishalBhattad' },
  { id: 'sk-i', level: 'inter', subject_id: 'i-aud', name: 'CA Shubham Keswani', yt_handle: 'ShubhamKeswani' },
  { id: 'na-i', level: 'inter', subject_id: 'i-aud', name: 'CA Neeraj Arora', yt_handle: 'NeerajArora' },
  { id: 'ak-l', level: 'final', subject_id: 'l-fr', name: 'CA Aakash Kandoi', yt_handle: 'CAFinalwithAkashKandoi' },
  { id: 'aa-l', level: 'final', subject_id: 'l-fr', name: 'CA Ajay Agarwal', yt_handle: 'CAAjayAgarwal' },
  { id: 'pj-l', level: 'final', subject_id: 'l-afm', name: 'CA Pratik Jagati', yt_handle: 'CAPratikJagati' },
  { id: 'sk-l', level: 'final', subject_id: 'l-aud', name: 'CA Shubham Keswani', yt_handle: 'ShubhamKeswani' },
  { id: 'bb-l', level: 'final', subject_id: 'l-dt', name: 'CA Bhanwar Borana', yt_handle: 'BhanwarBorana' },
  { id: 'vb-l', level: 'final', subject_id: 'l-idt', name: 'CA Vishal Bhattad', yt_handle: 'VishalBhattad' }
];

// Helper: Upsert rows into Supabase REST API
async function supabaseUpsert(table, rows) {
  if (!rows.length) return;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates'
    },
    body: JSON.stringify(rows)
  });
  if (!res.ok) {
    const errText = await res.text();
    console.error(`Supabase upsert failed for ${table}:`, errText);
  }
}

// Helper: Get Uploads Playlist ID for a YouTube @handle
async function getUploadsPlaylistId(handle) {
  const url = `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&forHandle=${encodeURIComponent(handle)}&key=${encodeURIComponent(YOUTUBE_API_KEY)}`;
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok || !data.items || !data.items.length) return null;
  return data.items[0].contentDetails?.relatedPlaylists?.uploads || null;
}

// Helper: Fetch ALL videos (paginated, 50 per page = 1 quota unit per page)
async function fetchAllPlaylistVideos(playlistId, facultyId, maxPages = 10) {
  const videos = [];
  let pageToken = '';
  for (let page = 0; page < maxPages; page++) {
    const tokenParam = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '';
    const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${encodeURIComponent(playlistId)}${tokenParam}&key=${encodeURIComponent(YOUTUBE_API_KEY)}`;
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok || !data.items) break;

    for (const item of data.items) {
      const s = item.snippet;
      const vidId = s?.resourceId?.videoId;
      if (!vidId) continue;
      videos.push({
        id: vidId,
        faculty_id: facultyId,
        title: s.title,
        thumbnail_url: s.thumbnails?.medium?.url || s.thumbnails?.default?.url || '',
        published_at: s.publishedAt || new Date().toISOString()
      });
    }

    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }
  return videos;
}

async function run() {
  if (!YOUTUBE_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.error('Missing required environment variables.');
    process.exit(1);
  }

  console.log(`Starting IntellectCA sync for ${FACULTIES.length} faculties...`);

  // 1. Ensure all faculties exist in Supabase
  await supabaseUpsert(
    'faculties',
    FACULTIES.map(({ id, level, subject_id, name, yt_handle }) => ({
      id,
      level,
      subject_id,
      name,
      yt_handle
    }))
  );

  // 2. Fetch and save ALL videos per faculty
  for (const fac of FACULTIES) {
    try {
      const uploadsId = await getUploadsPlaylistId(fac.yt_handle);
      if (!uploadsId) {
        console.warn(`Skipped ${fac.name}: uploads playlist not found for @${fac.yt_handle}`);
        continue;
      }
      const videos = await fetchAllPlaylistVideos(uploadsId, fac.id, 10); // Up to 500 videos per faculty
      await supabaseUpsert('videos', videos);
      console.log(`Synced ${videos.length} real videos for ${fac.name}`);
    } catch (err) {
      console.error(`Error syncing ${fac.name}:`, err.message);
    }
  }

  console.log('IntellectCA daily sync complete!');
}

run();
