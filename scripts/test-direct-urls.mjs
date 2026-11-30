const tracks = [
  'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/3%20am%20West%20End.mp3',
  'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/A%20Good%20Bass%20for%20Gambling.mp3',
  'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/A%20Waltz%20For%20Naseem.mp3',
  'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adding%20the%20Sun.mp3',
  'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adventure.mp3',
  'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adventures%20of%20Flying%20Jack.mp3',
  'https://upload.wikimedia.org/wikipedia/commons/d/d7/02_-_Breezy_May_Acoustic.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/e/e1/Betsy_Bill_Furner.ogg'
];

async function check() {
  for (const url of tracks) {
    try {
      const res = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': 'Mozilla/5.0' } });
      console.log(res.status, res.headers.get('content-type'), (res.headers.get('content-length') / 1024 / 1024).toFixed(2) + 'MB', url.split('/').pop());
    } catch (e) {
      console.error('FAIL', url, e.message);
    }
  }
}

check();
