const CATEGORIES = [
  { genre: 'Acoustic / Folk', cat: 'Category:Audio_files_of_guitar_music' },
  { genre: 'Piano / Chill', cat: 'Category:Audio_files_of_piano_music' },
  { genre: 'Jazz / Neo-Soul', cat: 'Category:Jazz_audio' },
  { genre: 'Ambient / Electronic', cat: 'Category:Ambient_music' },
  { genre: 'Groove / World', cat: 'Category:African_music' },
  { genre: 'Percussion / Rhythm', cat: 'Category:Audio_files_of_percussion' }
];

async function getCategoryMembers(cat) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=${encodeURIComponent(cat)}&cmlimit=20&format=json`;
  const res = await fetch(url, { headers: { 'User-Agent': 'LyraMusicApp/1.0' } });
  const data = await res.json();
  return (data.query?.categorymembers || []).filter(m => m.title.startsWith('File:') && (m.title.endsWith('.ogg') || m.title.endsWith('.mp3')));
}

async function getFileInfo(titles) {
  if (titles.length === 0) return [];
  const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(titles.join('|'))}&prop=imageinfo&iiprop=url|size|mime|duration&format=json`;
  const res = await fetch(url, { headers: { 'User-Agent': 'LyraMusicApp/1.0' } });
  const data = await res.json();
  const pages = data.query?.pages || {};
  return Object.values(pages)
    .filter(p => p.imageinfo && p.imageinfo[0])
    .map(p => ({
      title: p.title.replace('File:', ''),
      duration: Math.round(p.imageinfo[0].duration || 0),
      size: p.imageinfo[0].size,
      url: p.imageinfo[0].url,
      mime: p.imageinfo[0].mime
    }))
    .filter(f => f.duration > 30);
}

async function run() {
  for (const { genre, cat } of CATEGORIES) {
    const members = await getCategoryMembers(cat);
    const titles = members.map(m => m.title).slice(0, 8);
    const infos = await getFileInfo(titles);
    console.log(`\n=== ${genre} (${infos.length} tracks found) ===`);
    for (const info of infos) {
      console.log(`- Title: "${info.title}" | Duration: ${info.duration}s | Size: ${(info.size/1024/1024).toFixed(2)}MB | URL: ${info.url}`);
    }
  }
}

run();
