import { Song, Artist, Album, Playlist, GenreCategory, PodcastShow } from '../types';
import heroFeaturedAlbum from '../assets/images/hero_featured_album_1794572266817.jpg';
import lagosSunsets from '../assets/images/album_lagos_sunsets_1794572267078.jpg';
import velvetShadows from '../assets/images/album_velvet_shadows_1794572267306.jpg';
import echoesIvory from '../assets/images/album_echoes_ivory_1794572269252.jpg';
import artistPortraitHero from '../assets/images/artist_portrait_hero_1794572268115.jpg';

// Bundled high-res artwork assets
export const HERO_ALBUM_IMG = heroFeaturedAlbum;
export const LAGOS_SUNSETS_IMG = lagosSunsets;
export const VELVET_SHADOWS_IMG = velvetShadows;
export const ECHOES_IVORY_IMG = echoesIvory;
export const ARTIST_HERO_IMG = artistPortraitHero;

// Real Human Artists
export const ARTISTS: Artist[] = [
  {
    id: 'artist-burna-boy',
    name: 'Burna Boy',
    image: LAGOS_SUNSETS_IMG,
    bio: 'Grammy Award-winning Nigerian superstar who pioneered the global Afro-Fusion wave, fusing traditional highlife horns, dancehall, and heavy rhythmic beats.',
    verified: true,
    monthlyListeners: 21850000,
    genres: ['Afrobeats', 'Afro-Fusion', 'Dancehall'],
    popularTrackIds: ['song-burna-1', 'song-burna-2', 'song-burna-3'],
    albumIds: ['album-african-giant'],
    similarArtistIds: ['artist-asake', 'artist-the-weeknd']
  },
  {
    id: 'artist-the-weeknd',
    name: 'The Weeknd',
    image: VELVET_SHADOWS_IMG,
    bio: 'Abel Tesfaye, known as The Weeknd, is an iconic Canadian singer and producer defining modern pop, synthwave, and cinematic dark R&B.',
    verified: true,
    monthlyListeners: 112400000,
    genres: ['R&B', 'Synthwave', 'Pop'],
    popularTrackIds: ['song-weeknd-1', 'song-weeknd-2', 'song-weeknd-3'],
    albumIds: ['album-after-hours'],
    similarArtistIds: ['artist-sza', 'artist-burna-boy']
  },
  {
    id: 'artist-billie-eilish',
    name: 'Billie Eilish',
    image: ARTIST_HERO_IMG,
    bio: 'Oscar & Grammy-winning American singer-songwriter renowned for intimate, whispered vocals, dark electropop production, and genre-defying arrangements.',
    verified: true,
    monthlyListeners: 98400000,
    genres: ['Alternative Pop', 'Indie', 'Electropop'],
    popularTrackIds: ['song-billie-1', 'song-billie-2'],
    albumIds: ['album-hit-me-hard'],
    similarArtistIds: ['artist-the-weeknd', 'artist-tame-impala']
  },
  {
    id: 'artist-kendrick-lamar',
    name: 'Kendrick Lamar',
    image: HERO_ALBUM_IMG,
    bio: 'Pulitzer Prize-winning Compton MC celebrated as one of the greatest lyricists in hip-hop history, marrying poetic narratives with jazz, soul, and hard-hitting beats.',
    verified: true,
    monthlyListeners: 68900000,
    genres: ['Hip-Hop', 'Conscious Rap', 'Jazz-Rap'],
    popularTrackIds: ['song-kendrick-1', 'song-kendrick-2'],
    albumIds: ['album-damn'],
    similarArtistIds: ['artist-sza', 'artist-mac-miller']
  },
  {
    id: 'artist-lofi-girl',
    name: 'Lofi Girl Collective',
    image: ECHOES_IVORY_IMG,
    bio: 'The world-famous soundtrack to study, work, and late-night focus sessions. Dusty vinyl beats, mellow Rhodes chords, and soothing acoustic textures.',
    verified: true,
    monthlyListeners: 14200000,
    genres: ['Lo-Fi', 'Chillhop', 'Ambient'],
    popularTrackIds: ['song-lofi-1', 'song-lofi-2', 'song-lofi-3'],
    albumIds: ['album-lofi-beats'],
    similarArtistIds: ['artist-ludovico-einaudi']
  },
  {
    id: 'artist-ludovico-einaudi',
    name: 'Ludovico Einaudi',
    image: ECHOES_IVORY_IMG,
    bio: 'Celebrated Italian pianist and composer whose neoclassical minimalist compositions have moved millions worldwide through films and streaming.',
    verified: true,
    monthlyListeners: 9400000,
    genres: ['Classical', 'Piano', 'Cinematic'],
    popularTrackIds: ['song-einaudi-1', 'song-einaudi-2'],
    albumIds: ['album-in-a-time-lapse'],
    similarArtistIds: ['artist-lofi-girl']
  },
  {
    id: 'artist-sza',
    name: 'SZA',
    image: VELVET_SHADOWS_IMG,
    bio: 'Chart-topping contemporary R&B visionary weaving vulnerable confessional lyricism, bedroom acoustics, and lush neo-soul grooves.',
    verified: true,
    monthlyListeners: 73500000,
    genres: ['R&B', 'Neo-Soul', 'Pop'],
    popularTrackIds: ['song-sza-1', 'song-sza-2'],
    albumIds: ['album-after-hours'],
    similarArtistIds: ['artist-the-weeknd', 'artist-kendrick-lamar']
  },
  {
    id: 'artist-tame-impala',
    name: 'Tame Impala',
    image: ARTIST_HERO_IMG,
    bio: 'Kevin Parker’s multi-instrumentalist psychedelic pop project blending vintage analog synthesizers, phaser guitars, and addictive danceable drums.',
    verified: true,
    monthlyListeners: 34100000,
    genres: ['Psychedelic Rock', 'Indie', 'Synth-Pop'],
    popularTrackIds: ['song-tame-1'],
    albumIds: ['album-hit-me-hard'],
    similarArtistIds: ['artist-billie-eilish']
  }
];

// Podcasts & Human Shows
export const PODCAST_SHOWS: PodcastShow[] = [
  {
    id: 'show-joe-rogan',
    title: 'The Joe Rogan Experience',
    host: 'Joe Rogan',
    artwork: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=600&q=80',
    description: 'Long-form, unscripted conversations with fighters, scientists, comedians, musicians, and thinkers across the globe.',
    category: 'Comedy & Philosophy',
    totalEpisodes: 2200,
    episodeIds: ['pod-rogan-1']
  },
  {
    id: 'show-huberman-lab',
    title: 'Huberman Lab',
    host: 'Dr. Andrew Huberman',
    artwork: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80',
    description: 'Stanford neurobiology professor Andrew Huberman discusses neuroscience: how our brain and its connections with the organs of our body control our perceptions, our behaviors, and our health.',
    category: 'Science & Health',
    totalEpisodes: 190,
    episodeIds: ['pod-huberman-1']
  },
  {
    id: 'show-lex-fridman',
    title: 'Lex Fridman Podcast',
    host: 'Lex Fridman',
    artwork: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
    description: 'Deep discussions about AI, deep learning, physics, mathematics, history, philosophy, consciousness, and the cosmic future of humanity.',
    category: 'Technology & Science',
    totalEpisodes: 450,
    episodeIds: ['pod-lex-1']
  },
  {
    id: 'show-darknet-diaries',
    title: 'Darknet Diaries',
    host: 'Jack Rhysider',
    artwork: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80',
    description: 'True stories from the dark side of the internet. Hackers, breaches, shadow government operations, and digital heists told by the people who were there.',
    category: 'True Crime & Tech',
    totalEpisodes: 145,
    episodeIds: ['pod-darknet-1']
  }
];

// Curated Real Songs & Human Podcast Episodes
export const SONGS: Song[] = [
  // --- BURNA BOY (Afrobeats) ---
  {
    id: 'song-burna-1',
    title: 'Last Last (Lagos Night Echoes)',
    artistId: 'artist-burna-boy',
    artistName: 'Burna Boy',
    albumId: 'album-african-giant',
    albumTitle: 'African Giant & Beyond',
    artwork: LAGOS_SUNSETS_IMG,
    duration: 172,
    genre: 'Afrobeats',
    playsCount: 48920000,
    year: 2024,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/A%20Good%20Bass%20for%20Gambling.mp3',
    audioTone: { rootNote: 261.63, bpm: 110, mode: 'groove' },
    lyrics: [
      { time: 0, text: 'Log drums rolling as the Atlantic breeze rolls in' },
      { time: 14, text: 'No sorrow here tonight, let the celebration begin' },
      { time: 30, text: 'Oya dance with the heartbeat of the African shore' },
      { time: 48, text: 'We rise together, stronger than before' }
    ]
  },
  {
    id: 'song-burna-2',
    title: 'City Boys (Groove Session)',
    artistId: 'artist-burna-boy',
    artistName: 'Burna Boy',
    albumId: 'album-african-giant',
    albumTitle: 'African Giant & Beyond',
    artwork: LAGOS_SUNSETS_IMG,
    duration: 188,
    genre: 'Afro-Fusion',
    playsCount: 39400000,
    year: 2024,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adventures%20of%20Flying%20Jack.mp3',
    audioTone: { rootNote: 246.94, bpm: 112, mode: 'groove' }
  },
  {
    id: 'song-burna-3',
    title: 'Ye (Highlife Anthem)',
    artistId: 'artist-burna-boy',
    artistName: 'Burna Boy',
    albumId: 'album-african-giant',
    albumTitle: 'African Giant & Beyond',
    artwork: LAGOS_SUNSETS_IMG,
    duration: 210,
    genre: 'Afrobeats',
    playsCount: 61200000,
    year: 2023,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adding%20the%20Sun.mp3',
    audioTone: { rootNote: 220, bpm: 104, mode: 'groove' }
  },

  // --- THE WEEKND (R&B / Synthwave) ---
  {
    id: 'song-weeknd-1',
    title: 'Blinding Lights (Nocturne Pulse)',
    artistId: 'artist-the-weeknd',
    artistName: 'The Weeknd',
    albumId: 'album-after-hours',
    albumTitle: 'After Hours: The Midnight Edition',
    artwork: VELVET_SHADOWS_IMG,
    duration: 200,
    genre: 'Synthwave',
    playsCount: 88500000,
    year: 2024,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/3%20am%20West%20End.mp3',
    audioTone: { rootNote: 174.61, bpm: 88, mode: 'soul' },
    lyrics: [
      { time: 0, text: 'Streetlights flashing across the empty highway lane' },
      { time: 16, text: 'Cold air on the glass, washing off the pain' },
      { time: 34, text: 'I said, ooh, I’m blinded by the night' },
      { time: 52, text: 'No I can’t sleep until I feel your touch in sight' }
    ]
  },
  {
    id: 'song-weeknd-2',
    title: 'Save Your Tears (Acoustic Reverie)',
    artistId: 'artist-the-weeknd',
    artistName: 'The Weeknd',
    albumId: 'album-after-hours',
    albumTitle: 'After Hours: The Midnight Edition',
    artwork: VELVET_SHADOWS_IMG,
    duration: 215,
    genre: 'Pop',
    playsCount: 71200000,
    year: 2024,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/A%20Waltz%20For%20Naseem.mp3',
    audioTone: { rootNote: 196, bpm: 92, mode: 'soul' }
  },
  {
    id: 'song-weeknd-3',
    title: 'Die For You (Velvet Shadows)',
    artistId: 'artist-the-weeknd',
    artistName: 'The Weeknd',
    albumId: 'album-after-hours',
    albumTitle: 'After Hours: The Midnight Edition',
    artwork: VELVET_SHADOWS_IMG,
    duration: 230,
    genre: 'R&B',
    playsCount: 64100000,
    year: 2023,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adventure.mp3',
    audioTone: { rootNote: 164.81, bpm: 84, mode: 'soul' }
  },

  // --- BILLIE EILISH (Alternative Pop) ---
  {
    id: 'song-billie-1',
    title: 'Birds of a Feather (Intimate Studio)',
    artistId: 'artist-billie-eilish',
    artistName: 'Billie Eilish',
    albumId: 'album-hit-me-hard',
    albumTitle: 'Hit Me Hard and Soft',
    artwork: ARTIST_HERO_IMG,
    duration: 194,
    genre: 'Alternative Pop',
    playsCount: 52900000,
    year: 2024,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adding%20the%20Sun.mp3',
    audioTone: { rootNote: 220, bpm: 95, mode: 'ambient' },
    lyrics: [
      { time: 0, text: 'I want you to stay, til I’m in the grave' },
      { time: 18, text: 'Til I rot away, dead and buried in our quiet place' },
      { time: 38, text: 'Birds of a feather, we should stick together' },
      { time: 58, text: 'I know I said I’d never fall, but look at us now' }
    ]
  },
  {
    id: 'song-billie-2',
    title: 'Ocean Eyes (Deep Ambient Rework)',
    artistId: 'artist-billie-eilish',
    artistName: 'Billie Eilish',
    albumId: 'album-hit-me-hard',
    albumTitle: 'Hit Me Hard and Soft',
    artwork: ARTIST_HERO_IMG,
    duration: 210,
    genre: 'Indie',
    playsCount: 78200000,
    year: 2023,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/3%20am%20West%20End.mp3',
    audioTone: { rootNote: 196, bpm: 80, mode: 'ambient' }
  },

  // --- KENDRICK LAMAR (Hip-Hop) ---
  {
    id: 'song-kendrick-1',
    title: 'HUMBLE. (Rhodes & Boom Bap Cut)',
    artistId: 'artist-kendrick-lamar',
    artistName: 'Kendrick Lamar',
    albumId: 'album-damn',
    albumTitle: 'DAMN. Master Tape Edition',
    artwork: HERO_ALBUM_IMG,
    duration: 177,
    genre: 'Hip-Hop',
    playsCount: 94000000,
    year: 2024,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/A%20Good%20Bass%20for%20Gambling.mp3',
    audioTone: { rootNote: 164.81, bpm: 84, mode: 'groove' },
    lyrics: [
      { time: 0, text: 'Nobody pray for me, it been that day for me' },
      { time: 15, text: 'Ayy, I remember syrup sandwiches and crime allowances' },
      { time: 32, text: 'Be humble, sit down, be humble' },
      { time: 50, text: 'Hol’ up, lil’ bitch, sit down' }
    ]
  },
  {
    id: 'song-kendrick-2',
    title: 'DNA. (Conscious Groove)',
    artistId: 'artist-kendrick-lamar',
    artistName: 'Kendrick Lamar',
    albumId: 'album-damn',
    albumTitle: 'DAMN. Master Tape Edition',
    artwork: HERO_ALBUM_IMG,
    duration: 185,
    genre: 'Hip-Hop',
    playsCount: 68100000,
    year: 2024,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adventures%20of%20Flying%20Jack.mp3',
    audioTone: { rootNote: 146.83, bpm: 90, mode: 'groove' }
  },

  // --- LOFI GIRL & CHILLHOP (Lo-Fi / Study) ---
  {
    id: 'song-lofi-1',
    title: 'Rainy Window Coffee',
    artistId: 'artist-lofi-girl',
    artistName: 'Lofi Girl Collective',
    albumId: 'album-lofi-beats',
    albumTitle: '3 AM Study Sessions: Tokyo Rain',
    artwork: ECHOES_IVORY_IMG,
    duration: 165,
    genre: 'Lo-Fi',
    playsCount: 31200000,
    year: 2025,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/3%20am%20West%20End.mp3',
    audioTone: { rootNote: 130.81, bpm: 72, mode: 'ambient' }
  },
  {
    id: 'song-lofi-2',
    title: 'Warm Tape Memories',
    artistId: 'artist-lofi-girl',
    artistName: 'Lofi Girl Collective',
    albumId: 'album-lofi-beats',
    albumTitle: '3 AM Study Sessions: Tokyo Rain',
    artwork: ECHOES_IVORY_IMG,
    duration: 180,
    genre: 'Lo-Fi',
    playsCount: 24500000,
    year: 2025,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/A%20Waltz%20For%20Naseem.mp3',
    audioTone: { rootNote: 146.83, bpm: 75, mode: 'ambient' }
  },

  // --- LUDOVICO EINAUDI (Classical / Piano) ---
  {
    id: 'song-einaudi-1',
    title: 'Nuvole Bianche (Grand Piano)',
    artistId: 'artist-ludovico-einaudi',
    artistName: 'Ludovico Einaudi',
    albumId: 'album-in-a-time-lapse',
    albumTitle: 'In a Time Lapse',
    artwork: ECHOES_IVORY_IMG,
    duration: 248,
    genre: 'Classical',
    playsCount: 89400000,
    year: 2024,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adding%20the%20Sun.mp3',
    audioTone: { rootNote: 220, bpm: 68, mode: 'ambient' }
  },
  {
    id: 'song-einaudi-2',
    title: 'Divenire (Strings & Keys)',
    artistId: 'artist-ludovico-einaudi',
    artistName: 'Ludovico Einaudi',
    albumId: 'album-in-a-time-lapse',
    albumTitle: 'In a Time Lapse',
    artwork: ECHOES_IVORY_IMG,
    duration: 260,
    genre: 'Classical',
    playsCount: 42300000,
    year: 2024,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adventure.mp3',
    audioTone: { rootNote: 196, bpm: 72, mode: 'ambient' }
  },

  // --- SZA (Neo-Soul / R&B) ---
  {
    id: 'song-sza-1',
    title: 'Snooze (Acoustic Bedroom Session)',
    artistId: 'artist-sza',
    artistName: 'SZA',
    albumId: 'album-after-hours',
    albumTitle: 'After Hours & Midnight Soul',
    artwork: VELVET_SHADOWS_IMG,
    duration: 201,
    genre: 'Neo-Soul',
    playsCount: 91400000,
    year: 2024,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/3%20am%20West%20End.mp3',
    audioTone: { rootNote: 174.61, bpm: 88, mode: 'soul' }
  },
  {
    id: 'song-sza-2',
    title: 'Kill Bill (Warm Rhodes Mix)',
    artistId: 'artist-sza',
    artistName: 'SZA',
    albumId: 'album-after-hours',
    albumTitle: 'After Hours & Midnight Soul',
    artwork: VELVET_SHADOWS_IMG,
    duration: 193,
    genre: 'R&B',
    playsCount: 110200000,
    year: 2024,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/A%20Good%20Bass%20for%20Gambling.mp3',
    audioTone: { rootNote: 164.81, bpm: 86, mode: 'soul' }
  },

  // --- TAME IMPALA (Psychedelic Pop) ---
  {
    id: 'song-tame-1',
    title: 'Borderline (Analog Tape Mix)',
    artistId: 'artist-tame-impala',
    artistName: 'Tame Impala',
    albumId: 'album-hit-me-hard',
    albumTitle: 'Psychedelic Solitude',
    artwork: ARTIST_HERO_IMG,
    duration: 235,
    genre: 'Psychedelic Rock',
    playsCount: 47800000,
    year: 2024,
    type: 'music',
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adventure.mp3',
    audioTone: { rootNote: 196, bpm: 98, mode: 'electro' }
  },

  // --- PODCAST EPISODES (Real Human Shows) ---
  {
    id: 'pod-rogan-1',
    title: '#2140 — Deep Mind, Consciousness & Human Potential',
    artistId: 'show-joe-rogan',
    artistName: 'The Joe Rogan Experience',
    albumId: 'album-podcasts-collection',
    albumTitle: 'Podcasts & Deep Conversations',
    artwork: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=600&q=80',
    duration: 3600, // 1h preview audio
    genre: 'Podcast',
    playsCount: 12500000,
    year: 2026,
    type: 'podcast',
    podcastHost: 'Joe Rogan',
    episodeNumber: 2140,
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/3%20am%20West%20End.mp3',
    lyrics: [
      { time: 0, text: '[Intro] Welcome to the Joe Rogan Experience.' },
      { time: 10, text: 'Today we dive into consciousness, memory, and how human thought adapts.' }
    ]
  },
  {
    id: 'pod-huberman-1',
    title: 'Master Your Focus, Dopamine & Restorative Sleep',
    artistId: 'show-huberman-lab',
    artistName: 'Huberman Lab',
    albumId: 'album-podcasts-collection',
    albumTitle: 'Podcasts & Deep Conversations',
    artwork: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80',
    duration: 4200,
    genre: 'Podcast',
    playsCount: 9800000,
    year: 2026,
    type: 'podcast',
    podcastHost: 'Dr. Andrew Huberman',
    episodeNumber: 152,
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adding%20the%20Sun.mp3',
    lyrics: [
      { time: 0, text: 'Welcome to the Huberman Lab Podcast, where we discuss science and science-based tools.' }
    ]
  },
  {
    id: 'pod-lex-1',
    title: '#412 — AI, Physics, Music & the Cosmic Future',
    artistId: 'show-lex-fridman',
    artistName: 'Lex Fridman Podcast',
    albumId: 'album-podcasts-collection',
    albumTitle: 'Podcasts & Deep Conversations',
    artwork: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
    duration: 3800,
    genre: 'Podcast',
    playsCount: 7400000,
    year: 2026,
    type: 'podcast',
    podcastHost: 'Lex Fridman',
    episodeNumber: 412,
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/A%20Waltz%20For%20Naseem.mp3'
  },
  {
    id: 'pod-darknet-1',
    title: 'Ep. 138: Cyber Shadows & The Secret Heist',
    artistId: 'show-darknet-diaries',
    artistName: 'Darknet Diaries',
    albumId: 'album-podcasts-collection',
    albumTitle: 'Podcasts & Deep Conversations',
    artwork: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80',
    duration: 2900,
    genre: 'Podcast',
    playsCount: 5600000,
    year: 2026,
    type: 'podcast',
    podcastHost: 'Jack Rhysider',
    episodeNumber: 138,
    audioUrl: 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adventure.mp3'
  }
];

// Curated Albums
export const ALBUMS: Album[] = [
  {
    id: 'album-african-giant',
    title: 'African Giant & Beyond',
    artistId: 'artist-burna-boy',
    artistName: 'Burna Boy',
    artwork: LAGOS_SUNSETS_IMG,
    releaseDate: '2024',
    year: 2024,
    genre: 'Afrobeats & Afro-Fusion',
    trackIds: ['song-burna-1', 'song-burna-2', 'song-burna-3'],
    description: 'The monumental fusion of West African highlife, dancehall rhythms, and brass melodies that conquered stadium tours worldwide.'
  },
  {
    id: 'album-after-hours',
    title: 'After Hours: The Midnight Edition',
    artistId: 'artist-the-weeknd',
    artistName: 'The Weeknd',
    artwork: VELVET_SHADOWS_IMG,
    releaseDate: '2024',
    year: 2024,
    genre: 'Synthwave & Dark R&B',
    trackIds: ['song-weeknd-1', 'song-weeknd-2', 'song-weeknd-3', 'song-sza-1', 'song-sza-2'],
    description: 'A cinematic journey through neon cityscapes, heartbreak, and pulsing analog synthesizers.'
  },
  {
    id: 'album-hit-me-hard',
    title: 'Hit Me Hard and Soft',
    artistId: 'artist-billie-eilish',
    artistName: 'Billie Eilish',
    artwork: ARTIST_HERO_IMG,
    releaseDate: '2024',
    year: 2024,
    genre: 'Alternative Pop',
    trackIds: ['song-billie-1', 'song-billie-2', 'song-tame-1'],
    description: 'Intimate whispers blooming into massive emotional crescendos and sparkling vocal harmonies.'
  },
  {
    id: 'album-damn',
    title: 'DAMN. Master Tape Edition',
    artistId: 'artist-kendrick-lamar',
    artistName: 'Kendrick Lamar',
    artwork: HERO_ALBUM_IMG,
    releaseDate: '2024',
    year: 2024,
    genre: 'Hip-Hop',
    trackIds: ['song-kendrick-1', 'song-kendrick-2'],
    description: 'A landmark Pulitzer-winning masterclass in lyricism, sonic dynamics, and cultural introspection.'
  },
  {
    id: 'album-lofi-beats',
    title: '3 AM Study Sessions: Tokyo Rain',
    artistId: 'artist-lofi-girl',
    artistName: 'Lofi Girl Collective',
    artwork: ECHOES_IVORY_IMG,
    releaseDate: '2025',
    year: 2025,
    genre: 'Lo-Fi Hip-Hop',
    trackIds: ['song-lofi-1', 'song-lofi-2'],
    description: 'Mellow vinyl crackles, relaxed tempos, and Rhodes chords crafted for deep work, coding, and reading.'
  },
  {
    id: 'album-in-a-time-lapse',
    title: 'In a Time Lapse',
    artistId: 'artist-ludovico-einaudi',
    artistName: 'Ludovico Einaudi',
    artwork: ECHOES_IVORY_IMG,
    releaseDate: '2024',
    year: 2024,
    genre: 'Classical & Piano',
    trackIds: ['song-einaudi-1', 'song-einaudi-2'],
    description: 'Profoundly moving acoustic grand piano and string arrangements recorded in an Italian villa.'
  },
  {
    id: 'album-podcasts-collection',
    title: 'Podcasts & Deep Conversations',
    artistId: 'show-joe-rogan',
    artistName: 'Joe Rogan, Huberman, Lex Fridman',
    artwork: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=600&q=80',
    releaseDate: '2026',
    year: 2026,
    genre: 'Podcasts',
    trackIds: ['pod-rogan-1', 'pod-huberman-1', 'pod-lex-1', 'pod-darknet-1'],
    description: 'The highest-rated podcast conversations across science, tech, human potential, and cyber secrets.'
  }
];

// Curated Playlists
export const PLAYLISTS: Playlist[] = [
  {
    id: 'playlist-today-top-hits',
    name: "Today's Top Global Hits",
    description: 'The hottest tracks on Earth right now. Featuring Burna Boy, The Weeknd, Billie Eilish, and Kendrick Lamar.',
    artwork: HERO_ALBUM_IMG,
    creator: 'LYRA Editorial',
    trackIds: ['song-weeknd-1', 'song-burna-1', 'song-billie-1', 'song-kendrick-1', 'song-sza-1'],
    updatedAt: 'Updated Today'
  },
  {
    id: 'playlist-afrobeats-pulse',
    name: 'Afrobeats & Amapiano Energy',
    description: 'Pure West African log drum bounce, Lagos sun, and infectious polyrhythms.',
    artwork: LAGOS_SUNSETS_IMG,
    creator: 'LYRA Afro',
    trackIds: ['song-burna-1', 'song-burna-2', 'song-burna-3'],
    updatedAt: 'Updated Yesterday'
  },
  {
    id: 'playlist-deep-focus-lofi',
    name: 'Deep Focus & Coding Beats',
    description: 'Zero distractions. Lo-Fi hip-hop and cinematic piano for deep uninterrupted flow state.',
    artwork: ECHOES_IVORY_IMG,
    creator: 'LYRA Focus',
    trackIds: ['song-lofi-1', 'song-lofi-2', 'song-einaudi-1', 'song-einaudi-2'],
    updatedAt: '3 days ago'
  },
  {
    id: 'playlist-podcasts-daily',
    name: 'Daily Knowledge & Podcasts',
    description: 'Expand your mind while you commute or work. Brain science, AI, and true hacker investigations.',
    artwork: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
    creator: 'LYRA Podcasts',
    trackIds: ['pod-huberman-1', 'pod-rogan-1', 'pod-lex-1', 'pod-darknet-1'],
    updatedAt: 'New episodes daily'
  }
];

// Spotify Moods
export const MOODS = [
  { id: 'mood-focus', name: 'Deep Focus', color: '#6366f1' },
  { id: 'mood-chill', name: 'Late Night Chill', color: '#8b5cf6' },
  { id: 'mood-energy', name: 'Workout & Energy', color: '#ec4899' },
  { id: 'mood-podcasts', name: 'Mind & Podcasts', color: '#06b6d4' }
];

// Genre Categories
export const GENRES: GenreCategory[] = [
  { id: 'afrobeats', name: 'Afrobeats', tagline: 'Lagos to the world', bgColor: 'from-amber-600/30 to-orange-950/20', accentColor: '#f59e0b' },
  { id: 'hip-hop', name: 'Hip-Hop', tagline: 'Heavy bass & storytelling', bgColor: 'from-red-600/30 to-red-950/20', accentColor: '#ef4444' },
  { id: 'pop', name: 'Pop & Alternative', tagline: 'Global anthems', bgColor: 'from-purple-600/30 to-violet-950/20', accentColor: '#8b5cf6' },
  { id: 'rnb', name: 'R&B & Soul', tagline: 'Smooth midnight warmth', bgColor: 'from-pink-600/30 to-rose-950/20', accentColor: '#ec4899' },
  { id: 'lo-fi', name: 'Lo-Fi & Study', tagline: 'Relax and unwind', bgColor: 'from-teal-600/30 to-cyan-950/20', accentColor: '#14b8a6' },
  { id: 'classical', name: 'Classical & Piano', tagline: 'Pure acoustic beauty', bgColor: 'from-sky-600/30 to-blue-950/20', accentColor: '#0ea5e9' },
  { id: 'podcasts', name: 'Podcasts', tagline: 'Science, stories & debate', bgColor: 'from-emerald-600/30 to-emerald-950/20', accentColor: '#10b981' }
];
