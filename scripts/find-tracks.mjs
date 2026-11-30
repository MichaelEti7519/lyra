async function findTracks() {
  const queries = [
    { tag: 'acoustic', q: 'mediatype:audio AND acoustic guitar AND format:MP3' },
    { tag: 'ambient', q: 'mediatype:audio AND ambient chill AND format:MP3' },
    { tag: 'groove', q: 'mediatype:audio AND afrobeat OR african groove AND format:MP3' },
    { tag: 'jazz_soul', q: 'mediatype:audio AND neo soul OR jazz rhodes AND format:MP3' }
  ];

  for (const { tag, q } of queries) {
    try {
      const searchUrl = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}&fl[]=identifier,title,creator&rows=4&output=json`;
      const res = await fetch(searchUrl);
      const data = await res.json();
      console.log(`\n=== TAG: ${tag} ===`);
      for (const doc of data.response.docs) {
        try {
          const filesRes = await fetch(`https://archive.org/metadata/${doc.identifier}/files`);
          const meta = await filesRes.json();
          const mp3s = (meta.files || []).filter(f => f.name && f.name.endsWith('.mp3') && !f.name.includes('_vbr') && f.size > 500000);
          if (mp3s.length > 0) {
            const chosen = mp3s[0];
            const direct = `https://archive.org/download/${doc.identifier}/${encodeURIComponent(chosen.name)}`;
            console.log(`[${tag}] Title: ${doc.title} | File: ${chosen.name} | URL: ${direct}`);
          }
        } catch (e) {
          // ignore
        }
      }
    } catch (e) {
      console.error(e.message);
    }
  }
}

findTracks();
