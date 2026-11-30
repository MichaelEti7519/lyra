async function listMatching() {
  const folders = ['freepd.com', 'chosic.com'];
  const keywords = ['acoustic', 'guitar', 'rain', 'ambient', 'chill', 'soul', 'jazz', 'night', 'sun', 'drum', 'west', 'groove', 'morning', 'velvet', 'echo', 'quiet', 'ivory'];

  for (const folder of folders) {
    try {
      const res = await fetch(`https://api.github.com/repos/SoundSafari/CC0-1.0-Music/contents/${folder}`, {
        headers: { 'User-Agent': 'LyraApp' }
      });
      const items = await res.json();
      if (!Array.isArray(items)) continue;

      const matches = items.filter(it => {
        const lower = it.name.toLowerCase();
        return keywords.some(k => lower.includes(k)) && it.name.endsWith('.mp3');
      });

      console.log(`=== Matches in ${folder} (${matches.length}) ===`);
      matches.slice(0, 30).forEach(m => {
        console.log(`- ${m.name} -> ${m.download_url}`);
      });
    } catch (e) {
      console.error(e.message);
    }
  }
}

listMatching();
