
// ── STATE ──
let library = JSON.parse(localStorage.getItem('melodify_library') || '[]');
let playlists = JSON.parse(localStorage.getItem('melodify_playlists') || '[]');
let ytPlaylists = JSON.parse(localStorage.getItem('melodify_yt_playlists') || '[]');
let currentIndex = -1;
let isPlaying = false;
let isShuffle = false;
let repeatMode = 0; // 0=off,1=all,2=one
let isMuted = false;
let volume = 0.8;
let likedSongs = new Set(JSON.parse(localStorage.getItem('melodify_liked') || '[]'));
let recentlyPlayed = JSON.parse(localStorage.getItem('melodify_recent') || '[]');
let youtubePlayer = null;
let ytReady = false;
let currentMode = 'local'; // 'local' or 'youtube'
let ytPlaylistMode = false;  // true while streaming a full YT playlist
let rafId = null;
let _renderDebounce = null;
let _ytTrackPollId = null; // setInterval for YT playlist track changes

// Pre-loaded YouTube songs (thumb = YouTube maxresdefault thumbnail)
const YT_SONGS = [
  { id: 'yt_1', title: 'Sapphire', artist: 'Ed Sheeran', ytId: 'JgDNFQ2RaLQ', type: 'youtube', color: '#f97316',
    thumb: 'https://img.youtube.com/vi/JgDNFQ2RaLQ/hqdefault.jpg' },
  { id: 'yt_2', title: 'Summertime Sadness', artist: 'Lana Del Rey', ytId: 'TdrL3QxjyVw', type: 'youtube', color: '#8b5cf6',
    thumb: 'https://img.youtube.com/vi/TdrL3QxjyVw/hqdefault.jpg' },
  { id: 'yt_3', title: "They Don't Care About Us", artist: 'Michael Jackson', ytId: 'QNJL6nfu__Q', type: 'youtube', color: '#ef4444',
    thumb: 'https://img.youtube.com/vi/QNJL6nfu__Q/hqdefault.jpg' },
];

// Built-in YouTube playlists
const BUILTIN_YT_PLAYLISTS = [
  { id: 'ytp_builtin_1', title: 'TOP 100 Most Streamed', subtitle: 'All time on Spotify',
    listId: 'PLhNyfL3WbvS3RpbQm1eMWFLPEu6BcY166', color: '#1DB954',
    thumb: 'https://img.youtube.com/vi/fHI8X4OXluQ/hqdefault.jpg',
    songs: [
      { title: 'Blinding Lights',          artist: 'The Weeknd',                      ytId: '4NRXx6U1bLs' },
      { title: 'Shape of You',             artist: 'Ed Sheeran',                      ytId: 'JGwWNGJdvx8' },
      { title: 'Dance Monkey',             artist: 'Tones and I',                     ytId: 'q0hyYWKXF0Q' },
      { title: 'Rockstar',                 artist: 'Post Malone ft. 21 Savage',       ytId: 'UceaB4D0jpo' },
      { title: 'Someone You Loved',        artist: 'Lewis Capaldi',                   ytId: 'zABZyhhH4Ls' },
      { title: 'Sunflower',                artist: 'Post Malone & Swae Lee',          ytId: 'ApXoWvfEYVU' },
      { title: 'One Dance',                artist: 'Drake',                           ytId: 'MWM1hNH5Bao' },
      { title: 'STAY',                     artist: 'The Kid LAROI & Justin Bieber',   ytId: 'Io0fBr1XBUA' },
      { title: 'Believer',                 artist: 'Imagine Dragons',                 ytId: '7wtfhZwyrcc' },
      { title: 'Perfect',                  artist: 'Ed Sheeran',                      ytId: '2Vv-BfVoq4g' },
      { title: 'Shallow',                  artist: 'Lady Gaga & Bradley Cooper',      ytId: 'bo_efYLyasA' },
      { title: "Don't Start Now",          artist: 'Dua Lipa',                        ytId: 'oygrmJFKYZY' },
      { title: 'Señorita',                 artist: 'Shawn Mendes & Camila Cabello',   ytId: 'Pkh8UtuejGw' },
      { title: 'bad guy',                  artist: 'Billie Eilish',                   ytId: 'DyDfgMOUjCI' },
      { title: 'Closer',                   artist: 'The Chainsmokers ft. Halsey',     ytId: 'PT2_F-1esPk' },
      { title: 'Thinking Out Loud',        artist: 'Ed Sheeran',                      ytId: 'lp-EBkYaKG8' },
      { title: "God's Plan",               artist: 'Drake',                           ytId: 'xpVfcZ0ZcFM' },
      { title: 'Thunder',                  artist: 'Imagine Dragons',                 ytId: 'fKopy74weus' },
      { title: 'Watermelon Sugar',         artist: 'Harry Styles',                    ytId: 'E07s5ZYygMg' },
      { title: 'Heat Waves',               artist: 'Glass Animals',                   ytId: 'mRD0-GxqHVo' },
      { title: 'Levitating',               artist: 'Dua Lipa ft. DaBaby',             ytId: 'TUVcZfQe-Kw' },
      { title: 'Lucid Dreams',             artist: 'Juice WRLD',                      ytId: 'mzB1VGEGcSU' },
      { title: 'Savage Love',              artist: 'Jawsh 685 & Jason Derulo',        ytId: 'ZAR1ubgQJx0' },
      { title: 'Circles',                  artist: 'Post Malone',                     ytId: 'xTlNMmZKwpA' },
      { title: 'Lose Yourself',            artist: 'Eminem',                          ytId: '_Yhyp-_hX2s' },
      { title: 'Yellow',                   artist: 'Coldplay',                        ytId: 'yKNxeF4KMsY' },
      { title: 'Peaches',                  artist: 'Justin Bieber ft. Daniel Caesar', ytId: 'tB-fGJ4d5wQ' },
      { title: 'As It Was',                artist: 'Harry Styles',                    ytId: 'H5v3kku4y6Q' },
      { title: 'Anti-Hero',                artist: 'Taylor Swift',                    ytId: 'b1kbLwvqugk' },
      { title: 'Flowers',                  artist: 'Miley Cyrus',                     ytId: 'G7KNmW9a75Y' },
      { title: 'Unholy',                   artist: 'Sam Smith & Kim Petras',          ytId: 'Uq9gPaIzbe8' },
      { title: 'Calm Down',                artist: 'Rema & Selena Gomez',             ytId: 'WcANHYBjhpg' },
      { title: 'Golden Hour',              artist: 'JVKE',                            ytId: 'PEM0kvsD8jc' },
      { title: 'INDUSTRY BABY',            artist: 'Lil Nas X & Jack Harlow',         ytId: 'UTHLKHL_whs' },
      { title: 'Montero',                  artist: 'Lil Nas X',                       ytId: '6swmTBVI83k' },
      { title: 'drivers license',          artist: 'Olivia Rodrigo',                  ytId: 'ZmDBbnmKpqQ' },
      { title: 'good 4 u',                 artist: 'Olivia Rodrigo',                  ytId: 'gNi_6U5Pm_o' },
      { title: 'Memories',                 artist: 'Maroon 5',                        ytId: 'SlPhMPnQ58k' },
      { title: 'Dynamite',                 artist: 'BTS',                             ytId: 'gdZLi9oWNZg' },
      { title: 'Butter',                   artist: 'BTS',                             ytId: 'WMweEpGlu_U' },
      { title: 'Happier',                  artist: 'Marshmello ft. Bastille',         ytId: 'm7Bc3pLyij0' },
      { title: 'Stay With Me',             artist: 'Sam Smith',                       ytId: 'pB-5XG-DbAA' },
      { title: 'Chandelier',               artist: 'Sia',                             ytId: '2vjPBrBU-TM' },
      { title: 'Uptown Funk',              artist: 'Mark Ronson ft. Bruno Mars',       ytId: 'OPf0YbXqDm0' },
      { title: 'Cheap Thrills',            artist: 'Sia',                             ytId: 'nYh-n7EOtMA' },
      { title: 'Rolling in the Deep',      artist: 'Adele',                           ytId: 'rYEDA3JcQqw' },
      { title: 'Someone Like You',         artist: 'Adele',                           ytId: 'hLQl3WQQoQ0' },
      { title: 'Hello',                    artist: 'Adele',                           ytId: 'YQHsXMglC9A' },
      { title: 'Counting Stars',           artist: 'OneRepublic',                     ytId: 'hT_nvWreIhg' },
      { title: 'Photograph',               artist: 'Ed Sheeran',                      ytId: 'niv5bzAG00g' },
      { title: 'Stressed Out',             artist: 'Twenty One Pilots',               ytId: 'pXRviuL6vMY' },
    ]
  },
];
BUILTIN_YT_PLAYLISTS.forEach(p => {
  const existing = ytPlaylists.find(x => x.id === p.id);
  if (!existing) ytPlaylists.unshift(p);
  else Object.assign(existing, { songs: p.songs, thumb: p.thumb, color: p.color }); // refresh songs list
});
saveYTPlaylists();

// Merge YT songs if not already in library (update thumb in case it changed)
YT_SONGS.forEach(s => {
  const existing = library.find(t => t.id === s.id);
  if (!existing) library.unshift(s);
  else Object.assign(existing, { thumb: s.thumb, color: s.color }); // refresh art
});

// ── TOP 100 LIBRARY SONGS ──
// These mirror the playlist songs but live in the main library as individual playable tracks
const TOP100_LIBRARY_SONGS = [
  { id: 'top_01', title: 'Blinding Lights',          artist: 'The Weeknd',                    ytId: '4NRXx6U1bLs' },
  { id: 'top_02', title: 'Shape of You',             artist: 'Ed Sheeran',                    ytId: 'JGwWNGJdvx8' },
  { id: 'top_03', title: 'Dance Monkey',             artist: 'Tones and I',                   ytId: 'q0hyYWKXF0Q' },
  { id: 'top_04', title: 'Rockstar',                 artist: 'Post Malone ft. 21 Savage',     ytId: 'UceaB4D0jpo' },
  { id: 'top_05', title: 'Someone You Loved',        artist: 'Lewis Capaldi',                 ytId: 'zABZyhhH4Ls' },
  { id: 'top_06', title: 'Sunflower',                artist: 'Post Malone & Swae Lee',        ytId: 'ApXoWvfEYVU' },
  { id: 'top_07', title: 'One Dance',                artist: 'Drake',                         ytId: 'MWM1hNH5Bao' },
  { id: 'top_08', title: 'STAY',                     artist: 'The Kid LAROI & Justin Bieber', ytId: 'Io0fBr1XBUA' },
  { id: 'top_09', title: 'Believer',                 artist: 'Imagine Dragons',               ytId: '7wtfhZwyrcc' },
  { id: 'top_10', title: 'Perfect',                  artist: 'Ed Sheeran',                    ytId: '2Vv-BfVoq4g' },
  { id: 'top_11', title: 'Shallow',                  artist: 'Lady Gaga & Bradley Cooper',    ytId: 'bo_efYLyasA' },
  { id: 'top_12', title: "Don't Start Now",          artist: 'Dua Lipa',                      ytId: 'oygrmJFKYZY' },
  { id: 'top_13', title: 'Señorita',                 artist: 'Shawn Mendes & Camila Cabello', ytId: 'Pkh8UtuejGw' },
  { id: 'top_14', title: 'bad guy',                  artist: 'Billie Eilish',                 ytId: 'DyDfgMOUjCI' },
  { id: 'top_15', title: 'Closer',                   artist: 'The Chainsmokers ft. Halsey',   ytId: 'PT2_F-1esPk' },
  { id: 'top_16', title: 'Thinking Out Loud',        artist: 'Ed Sheeran',                    ytId: 'lp-EBkYaKG8' },
  { id: 'top_17', title: "God's Plan",               artist: 'Drake',                         ytId: 'xpVfcZ0ZcFM' },
  { id: 'top_18', title: 'Thunder',                  artist: 'Imagine Dragons',               ytId: 'fKopy74weus' },
  { id: 'top_19', title: 'Watermelon Sugar',         artist: 'Harry Styles',                  ytId: 'E07s5ZYygMg' },
  { id: 'top_20', title: 'Heat Waves',               artist: 'Glass Animals',                 ytId: 'mRD0-GxqHVo' },
  { id: 'top_21', title: 'Levitating',               artist: 'Dua Lipa ft. DaBaby',           ytId: 'TUVcZfQe-Kw' },
  { id: 'top_22', title: 'Lucid Dreams',             artist: 'Juice WRLD',                    ytId: 'mzB1VGEGcSU' },
  { id: 'top_23', title: 'Savage Love',              artist: 'Jawsh 685 & Jason Derulo',      ytId: 'ZAR1ubgQJx0' },
  { id: 'top_24', title: 'Circles',                  artist: 'Post Malone',                   ytId: 'xTlNMmZKwpA' },
  { id: 'top_25', title: 'Lose Yourself',            artist: 'Eminem',                        ytId: '_Yhyp-_hX2s' },
  { id: 'top_26', title: 'Yellow',                   artist: 'Coldplay',                      ytId: 'yKNxeF4KMsY' },
  { id: 'top_27', title: 'Peaches',                  artist: 'Justin Bieber ft. Daniel Caesar',ytId: 'tB-fGJ4d5wQ' },
  { id: 'top_28', title: 'As It Was',                artist: 'Harry Styles',                  ytId: 'H5v3kku4y6Q' },
  { id: 'top_29', title: 'Anti-Hero',                artist: 'Taylor Swift',                  ytId: 'b1kbLwvqugk' },
  { id: 'top_30', title: 'Flowers',                  artist: 'Miley Cyrus',                   ytId: 'G7KNmW9a75Y' },
  { id: 'top_31', title: 'Unholy',                   artist: 'Sam Smith & Kim Petras',        ytId: 'Uq9gPaIzbe8' },
  { id: 'top_32', title: 'Calm Down',                artist: 'Rema & Selena Gomez',           ytId: 'WcANHYBjhpg' },
  { id: 'top_33', title: 'Golden Hour',              artist: 'JVKE',                          ytId: 'PEM0kvsD8jc' },
  { id: 'top_34', title: 'INDUSTRY BABY',            artist: 'Lil Nas X & Jack Harlow',       ytId: 'UTHLKHL_whs' },
  { id: 'top_35', title: 'Montero',                  artist: 'Lil Nas X',                     ytId: '6swmTBVI83k' },
  { id: 'top_36', title: 'drivers license',          artist: 'Olivia Rodrigo',                ytId: 'ZmDBbnmKpqQ' },
  { id: 'top_37', title: 'good 4 u',                 artist: 'Olivia Rodrigo',                ytId: 'gNi_6U5Pm_o' },
  { id: 'top_38', title: 'Memories',                 artist: 'Maroon 5',                      ytId: 'SlPhMPnQ58k' },
  { id: 'top_39', title: 'Dynamite',                 artist: 'BTS',                           ytId: 'gdZLi9oWNZg' },
  { id: 'top_40', title: 'Butter',                   artist: 'BTS',                           ytId: 'WMweEpGlu_U' },
  { id: 'top_41', title: 'Happier',                  artist: 'Marshmello ft. Bastille',       ytId: 'm7Bc3pLyij0' },
  { id: 'top_42', title: 'Stay With Me',             artist: 'Sam Smith',                     ytId: 'pB-5XG-DbAA' },
  { id: 'top_43', title: 'Chandelier',               artist: 'Sia',                           ytId: '2vjPBrBU-TM' },
  { id: 'top_44', title: 'Uptown Funk',              artist: 'Mark Ronson ft. Bruno Mars',    ytId: 'OPf0YbXqDm0' },
  { id: 'top_45', title: 'Cheap Thrills',            artist: 'Sia',                           ytId: 'nYh-n7EOtMA' },
  { id: 'top_46', title: 'Rolling in the Deep',      artist: 'Adele',                         ytId: 'rYEDA3JcQqw' },
  { id: 'top_47', title: 'Someone Like You',         artist: 'Adele',                         ytId: 'hLQl3WQQoQ0' },
  { id: 'top_48', title: 'Hello',                    artist: 'Adele',                         ytId: 'YQHsXMglC9A' },
  { id: 'top_49', title: 'Counting Stars',           artist: 'OneRepublic',                   ytId: 'hT_nvWreIhg' },
  { id: 'top_50', title: 'Photograph',               artist: 'Ed Sheeran',                    ytId: 'niv5bzAG00g' },
  { id: 'top_51', title: 'Stressed Out',             artist: 'Twenty One Pilots',             ytId: 'pXRviuL6vMY' },
].map(s => ({
  ...s,
  type: 'youtube',
  color: gradColor(s.title),
  thumb: `https://img.youtube.com/vi/${s.ytId}/hqdefault.jpg`
}));

TOP100_LIBRARY_SONGS.forEach(s => {
  const existing = library.find(t => t.id === s.id);
  if (!existing) library.push(s);           // add to end of library
  else Object.assign(existing, { thumb: s.thumb, color: s.color });
});

// Save once at startup, not repeatedly
saveLibrary();

// ── YOUTUBE IFrame API ──
window.onYouTubeIframeAPIReady = function () {
  ytReady = true;
  youtubePlayer = new YT.Player('yt-player', {
    height: '1', width: '1',
    playerVars: { autoplay: 0, controls: 0 },
    events: {
      onStateChange: onYTStateChange,
      onReady: () => { youtubePlayer.setVolume(volume * 100); }
    }
  });
};

function onYTStateChange(e) {
  if (e.data === YT.PlayerState.ENDED) {
    // In playlist mode the YT player auto-advances; only handle end for single songs
    if (!ytPlaylistMode) handleTrackEnd();
    return;
  }
  if (e.data === YT.PlayerState.PLAYING) {
    isPlaying = true;
    updatePlayPauseUI();
    startProgressLoop();
    // In playlist mode, poll for track changes (song title updates on auto-advance)
    if (ytPlaylistMode) pollYTPlaylistTrack();
  }
  if (e.data === YT.PlayerState.PAUSED) {
    isPlaying = false;
    cancelAnimationFrame(rafId);
    updatePlayPauseUI();
  }
}

// Use requestAnimationFrame for smooth, zero-lag progress tracking
function startProgressLoop() {
  cancelAnimationFrame(rafId);
  function tick() {
    if (currentMode === 'youtube' && ytReady && youtubePlayer) {
      try {
        const cur = youtubePlayer.getCurrentTime() || 0;
        const dur = youtubePlayer.getDuration() || 1;
        updateProgress(cur, dur);
      } catch(e) {}
    }
    // local audio is handled by timeupdate event — no polling needed
    if (isPlaying) rafId = requestAnimationFrame(tick);
  }
  rafId = requestAnimationFrame(tick);
}

// Load YT API script once
(function loadYTApi() {
  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);
  // create hidden div for player
  const div = document.createElement('div');
  div.id = 'yt-player';
  div.style.cssText = 'position:fixed;bottom:0;right:0;width:1px;height:1px;opacity:0;pointer-events:none;';
  document.body.appendChild(div);
})();

// ── AUDIO (local files) ──
const audio = document.getElementById('audio-player');
audio.volume = volume;
// local audio progress via timeupdate — native browser event, no polling needed
audio.addEventListener('timeupdate', () => {
  if (currentMode === 'local') updateProgress(audio.currentTime, audio.duration || 1);
});
audio.addEventListener('ended', handleTrackEnd);
audio.addEventListener('play', () => { isPlaying = true; updatePlayPauseUI(); });
audio.addEventListener('pause', () => { isPlaying = false; updatePlayPauseUI(); });

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  setGreeting();
  renderAll();
  setupDragDrop();
  renderPlaylists();
  renderYTPlaylists();
  updateVolumeUI();
  setupKeyboardShortcuts();
});

// ── KEYBOARD SHORTCUTS ──
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Don't trigger shortcuts when typing in an input
    const tag = document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        togglePlayPause();
        // isPlaying is already flipped by togglePlayPause, so check the NEW state
        showToast(isPlaying ? '▶ Playing' : '⏸ Paused');
        break;
      case 'ArrowRight':
        e.preventDefault();
        nextTrack();
        showToast('⏭ Next track');
        break;
      case 'ArrowLeft':
        e.preventDefault();
        prevTrack();
        showToast('⏮ Previous track');
        break;
      case 'KeyM':
        toggleMute();
        showToast(isMuted ? '🔇 Muted' : '🔊 Unmuted');
        break;
      case 'KeyS':
        toggleShuffle();
        break;
      case 'KeyR':
        toggleRepeat();
        break;
      case 'KeyL':
        toggleLike();
        showToast(likedSongs.has(library[currentIndex]?.id) ? '❤️ Liked' : '🤍 Unliked');
        break;
      case 'KeyQ':
        toggleQueue();
        break;
    }
  });
}

function setGreeting() {
  const h = new Date().getHours();
  const el = document.getElementById('greeting-time');
  if (el) el.textContent = h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening';
}

// ── RENDER ──
function renderAll() {
  renderHomeGrid();
  renderLibraryList();
  renderQuickPicks();
  renderRecent();
}

function renderHomeGrid() {
  const grid = document.getElementById('home-library-grid');
  const empty = document.getElementById('home-empty');
  if (!grid) return;
  if (library.length === 0) { empty && (empty.style.display = ''); grid.innerHTML = ''; grid.appendChild(empty); return; }
  empty && (empty.style.display = 'none');
  grid.innerHTML = library.slice(0, 18).map(t => songCard(t)).join('');
}

function renderQuickPicks() {
  const el = document.getElementById('quick-picks');
  if (!el) return;
  el.innerHTML = library.slice(0, 6).map(t => {
    const i = library.indexOf(t);
    const hasBg = t.thumb
      ? `background:url('${t.thumb}') center/cover no-repeat`
      : `background:${t.color || gradColor(t.title)}`;
    return `
    <div class="quick-card" onclick="playTrack(${i})">
      <div class="quick-art" style="${hasBg}">
        ${t.thumb ? '' : (t.type === 'youtube' ? ytIcon() : musicIcon())}
      </div>
      <span class="quick-title">${esc(t.title)}</span>
      <div class="quick-play">${playIconSvg()}</div>
    </div>`;
  }).join('');
}

function renderRecent() {
  const sec = document.getElementById('recent-section');
  const grid = document.getElementById('recent-grid');
  if (!sec || !grid) return;
  if (recentlyPlayed.length === 0) { sec.style.display = 'none'; return; }
  sec.style.display = '';
  const items = recentlyPlayed.slice(0, 6).map(id => library.find(t => t.id === id)).filter(Boolean);
  grid.innerHTML = items.map(t => songCard(t)).join('');
}

function renderLibraryList() {
  const list = document.getElementById('library-list');
  const empty = document.getElementById('library-empty');
  if (!list) return;
  if (library.length === 0) { list.innerHTML = ''; list.appendChild(empty); return; }
  empty && empty.remove();
  list.innerHTML = `
    <div class="track-row" style="color:var(--text3);font-size:.75rem;font-weight:600;letter-spacing:.05em;cursor:default;padding-bottom:4px;">
      <span style="text-align:center">#</span><span>TITLE</span><span style="text-align:right">DURATION</span><span></span>
    </div>` +
    library.map((t, i) => trackRow(t, i)).join('');
}

function trackRow(t, i) {
  const playing = i === currentIndex;
  const thumbStyle = t.thumb
    ? `background:url('${t.thumb}') center/cover no-repeat`
    : `background:${t.color || gradColor(t.title)}`;
  const thumbIcon = t.thumb ? '' : (t.type === 'youtube' ? ytIcon(16) : musicIcon(16));
  return `<div class="track-row ${playing ? 'playing' : ''}" id="row-${i}" ondblclick="playTrack(${i})">
    <span class="track-num">${playing && isPlaying ? eqBars() : i + 1}</span>
    <div class="track-info">
      <div class="track-thumb" style="${thumbStyle}">${thumbIcon}</div>
      <div>
        <div class="track-name">${esc(t.title)}</div>
        <div class="track-artist">${esc(t.artist || 'Unknown')}</div>
      </div>
    </div>
    <span class="track-duration">${t.duration || '—'}</span>
    <div class="track-actions">
      <button class="track-action-btn" onclick="event.stopPropagation();toggleLikeSong('${t.id}')" title="Like">
        <svg viewBox="0 0 24 24" fill="${likedSongs.has(t.id) ? 'var(--accent)' : 'currentColor'}"><path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/></svg>
      </button>
      <button class="track-action-btn" onclick="event.stopPropagation();removeTrack(${i})" title="Remove">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
      </button>
    </div>
  </div>`;
}

function songCard(t) {
  const i = library.indexOf(t);
  const artStyle = t.thumb
    ? `background:url('${t.thumb}') center/cover no-repeat`
    : `background:${t.color || gradColor(t.title)}`;
  const icon = t.thumb ? '' : (t.type === 'youtube' ? ytIcon(36) : musicIcon(36));
  return `<div class="song-card" ondblclick="playTrack(${i})">
    <div class="card-art" style="${artStyle}">
      ${icon}
      <div class="card-play" onclick="event.stopPropagation();playTrack(${i})">${playIconSvg()}</div>
    </div>
    <div class="card-title">${esc(t.title)}</div>
    <div class="card-artist">${esc(t.artist || 'Unknown')}</div>
  </div>`;
}

// ── PLAYBACK ──
function playTrack(index) {
  if (index < 0 || index >= library.length) return;
  // Exit YT playlist mode when user picks a specific track
  ytPlaylistMode = false;
  clearInterval(_ytTrackPollId);
  const prev = currentIndex;
  currentIndex = index;
  const track = library[index];

  // Stop previous cleanly
  audio.pause();
  cancelAnimationFrame(rafId);
  if (youtubePlayer && ytReady) {
    try { youtubePlayer.stopVideo(); } catch(e) {}
  }

  updateNowPlaying(track);
  addToRecent(track.id);

  if (track.type === 'youtube') {
    currentMode = 'youtube';
    if (ytReady && youtubePlayer) {
      youtubePlayer.loadVideoById(track.ytId);
      youtubePlayer.setVolume(isMuted ? 0 : volume * 100);
      isPlaying = true;
    } else {
      showToast('YouTube player loading, please wait...');
      setTimeout(() => playTrack(index), 1200);
      return;
    }
  } else {
    currentMode = 'local';
    audio.src = track.src;
    audio.volume = isMuted ? 0 : volume;
    audio.play().catch(err => showToast('Playback error: ' + err.message));
    isPlaying = true;
  }

  updatePlayPauseUI();
  updateRowHighlight(prev, index);
  if (document.getElementById('queue-panel').classList.contains('open')) renderQueuePanel();
}

// ── YOUTUBE PLAYLIST PLAYBACK ──
function playYTPlaylist(id) {
  const pl = ytPlaylists.find(p => p.id === id);
  if (!pl) return;
  if (!ytReady || !youtubePlayer) { showToast('⏳ YouTube player loading, try again...'); return; }

  // Stop any current playback
  audio.pause();
  cancelAnimationFrame(rafId);
  clearInterval(_ytTrackPollId);
  try { youtubePlayer.stopVideo(); } catch(e) {}

  // Enter playlist mode
  ytPlaylistMode = true;
  currentMode = 'youtube';
  currentIndex = -1;
  isPlaying = true;

  youtubePlayer.loadPlaylist({ listType: 'playlist', list: pl.listId, index: 0 });
  youtubePlayer.setVolume(isMuted ? 0 : volume * 100);

  // Set initial now-playing UI with playlist cover
  document.getElementById('now-playing-title').textContent = 'Loading...';
  document.getElementById('now-playing-artist').textContent = pl.title;
  const art = document.getElementById('now-playing-art');
  art.style.background = `url('${pl.thumb}') center/cover no-repeat`;
  art.innerHTML = '';
  document.getElementById('like-btn').className = 'like-btn';
  updatePlayPauseUI();

  // Poll every second to catch track auto-advances
  _ytTrackPollId = setInterval(pollYTPlaylistTrack, 1000);
  showToast('▶ Playing: ' + pl.title);
}

function pollYTPlaylistTrack() {
  if (!ytPlaylistMode || !ytReady || !youtubePlayer) return;
  try {
    const data = youtubePlayer.getVideoData();
    if (!data || !data.title) return;
    const titleEl = document.getElementById('now-playing-title');
    const artistEl = document.getElementById('now-playing-artist');
    // Only update DOM if something changed
    if (titleEl.textContent !== data.title) {
      titleEl.textContent = data.title;
      artistEl.textContent = data.author || 'YouTube';
      const art = document.getElementById('now-playing-art');
      if (data.video_id) {
        art.style.background = `url('https://img.youtube.com/vi/${data.video_id}/hqdefault.jpg') center/cover no-repeat`;
        art.innerHTML = '';
      }
    }
  } catch(e) {}
}

function importYTPlaylist() {
  const url = prompt('Paste a YouTube Playlist URL:');
  if (!url) return;
  const listMatch = url.match(/[?&]list=([^&]+)/);
  if (!listMatch) { showToast('❌ Could not find playlist ID in URL'); return; }
  const listId = listMatch[1];
  const videoMatch = url.match(/[?&]v=([^&]+)/);
  const thumb = videoMatch
    ? `https://img.youtube.com/vi/${videoMatch[1]}/hqdefault.jpg`
    : 'https://img.youtube.com/vi/default/hqdefault.jpg';
  const name = prompt('Name this playlist:') || 'YouTube Playlist';
  const pl = {
    id: 'ytp_' + Date.now(),
    title: name, subtitle: 'YouTube Playlist',
    listId, color: gradColor(name), thumb
  };
  ytPlaylists.push(pl);
  saveYTPlaylists();
  renderYTPlaylists();
  showToast(`✅ "${name}" imported!`);
}

function renderYTPlaylists() {
  const list = document.getElementById('yt-playlist-list');
  if (!list) return;
  list.innerHTML = ytPlaylists.map(pl => `
    <div class="playlist-item" onclick="openYTPlaylist('${pl.id}')">
      <div class="playlist-dot" style="background:${pl.color || '#1DB954'}"></div>
      <span>${esc(pl.title)}</span>
    </div>`).join('');
}

function openYTPlaylist(id) {
  const pl = ytPlaylists.find(p => p.id === id);
  if (!pl) return;
  showSection('ytplaylist', null);
  const songs = pl.songs || [];

  // Populate header (uses playlist-detail-header flex layout from CSS)
  document.getElementById('ytplaylist-header').innerHTML = `
    <div class="playlist-cover" style="background:url('${pl.thumb}') center/cover no-repeat;border-radius:12px;"></div>
    <div class="playlist-meta">
      <p style="font-size:.75rem;font-weight:700;letter-spacing:.1em;color:var(--accent)">YOUTUBE PLAYLIST</p>
      <h1>${esc(pl.title)}</h1>
      <p style="color:var(--text3)">${esc(pl.subtitle || '')} &bull; ${songs.length} songs</p>
      <div class="playlist-actions" style="margin-top:1.5rem;display:flex;gap:.75rem;flex-wrap:wrap;">
        <button class="play-all-btn" onclick="playYTPlaylist('${pl.id}')">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg> Play All
        </button>
        <a class="play-all-btn" style="background:rgba(255,255,255,.08);color:var(--text1);text-decoration:none;"
           href="https://www.youtube.com/playlist?list=${pl.listId}" target="_blank">
          Open on YouTube
        </a>
      </div>
    </div>`;

  // Populate song list
  document.getElementById('ytplaylist-songs').innerHTML = songs.length ? `
    <div class="track-row" style="color:var(--text3);font-size:.75rem;font-weight:600;letter-spacing:.05em;cursor:default;padding-bottom:4px;margin-top:2rem">
      <span style="text-align:center">#</span><span>TITLE</span><span>ARTIST</span><span></span>
    </div>
    ${songs.map((s, i) => `
      <div class="track-row" id="ytrow-${i}" ondblclick="playYTSong('${s.ytId}','${esc(s.title)}','${esc(s.artist)}',${i})">
        <span class="track-num">${i + 1}</span>
        <div class="track-info">
          <div class="track-thumb" id="ytthumb-${i}" style="background:url('https://img.youtube.com/vi/${s.ytId}/mqdefault.jpg') center/cover no-repeat"></div>
          <div>
            <div class="track-name">${esc(s.title)}</div>
            <div class="track-artist">${esc(s.artist)}</div>
          </div>
        </div>
        <span class="track-duration"></span>
        <div class="track-actions">
          <button class="track-action-btn" onclick="event.stopPropagation();playYTSong('${s.ytId}','${esc(s.title)}','${esc(s.artist)}',${i})" title="Play">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          </button>
        </div>
      </div>`).join('')}
  ` : '<div class="empty-state"><div class="empty-icon">🎵</div><h3>No songs listed</h3></div>';

  // Async: fetch proper album art from iTunes for each song
  loadSongCovers(songs);
}

// Fetch album art from iTunes Search API and update thumbnails
async function loadSongCovers(songs) {
  for (let i = 0; i < songs.length; i++) {
    const s = songs[i];
    // Skip if already cached
    if (s._cover) {
      const el = document.getElementById('ytthumb-' + i);
      if (el) el.style.background = `url('${s._cover}') center/cover no-repeat`;
      continue;
    }
    try {
      const q = encodeURIComponent(`${s.title} ${s.artist.split(' ft.')[0].split('&')[0].trim()}`);
      const res = await fetch(`https://itunes.apple.com/search?term=${q}&media=music&entity=song&limit=1&country=us`);
      const data = await res.json();
      if (data.results && data.results[0] && data.results[0].artworkUrl100) {
        const cover = data.results[0].artworkUrl100.replace('100x100bb', '300x300bb');
        s._cover = cover; // cache on song object
        const el = document.getElementById('ytthumb-' + i);
        if (el) el.style.background = `url('${cover}') center/cover no-repeat`;
      }
    } catch(e) { /* keep YouTube thumbnail on error */ }
    // Small delay to avoid rate-limiting the iTunes API
    await new Promise(r => setTimeout(r, 80));
  }
}

// Play a single YouTube video from within a playlist detail view
function playYTSong(ytId, title, artist, rowIdx) {
  if (!ytReady || !youtubePlayer) { showToast('⏳ YouTube player loading...'); return; }
  ytPlaylistMode = false;
  clearInterval(_ytTrackPollId);
  currentMode = 'youtube';
  currentIndex = -1;
  audio.pause();
  cancelAnimationFrame(rafId);
  try { youtubePlayer.stopVideo(); } catch(e) {}

  youtubePlayer.loadVideoById(ytId);
  youtubePlayer.setVolume(isMuted ? 0 : volume * 100);
  isPlaying = true;

  // Update now-playing bar
  document.getElementById('now-playing-title').textContent = title;
  document.getElementById('now-playing-artist').textContent = artist;
  const art = document.getElementById('now-playing-art');
  art.style.background = `url('https://img.youtube.com/vi/${ytId}/hqdefault.jpg') center/cover no-repeat`;
  art.innerHTML = '';
  document.getElementById('like-btn').className = 'like-btn';
  updatePlayPauseUI();

  // Highlight the active row
  document.querySelectorAll('[id^="ytrow-"]').forEach(r => r.classList.remove('playing'));
  const row = document.getElementById('ytrow-' + rowIdx);
  if (row) row.classList.add('playing');

  startProgressLoop();
  showToast('▶ ' + title);
}

function togglePlayPause() {
  // In YT playlist mode always control the YT player
  if (ytPlaylistMode && ytReady && youtubePlayer) {
    if (isPlaying) youtubePlayer.pauseVideo();
    else youtubePlayer.playVideo();
    return;
  }
  // Single YT song playing via playYTSong (currentIndex is -1, mode is 'youtube')
  if (currentMode === 'youtube' && ytReady && youtubePlayer) {
    if (isPlaying) youtubePlayer.pauseVideo();
    else youtubePlayer.playVideo();
    return;
  }
  if (currentIndex === -1) { if (library.length) playTrack(0); return; }
  if (isPlaying) audio.pause();
  else audio.play();
}

function prevTrack() {
  if (ytPlaylistMode && ytReady && youtubePlayer) {
    try { youtubePlayer.previousVideo(); } catch(e) {}
    return;
  }
  if (library.length === 0) return;
  let idx = currentIndex <= 0 ? library.length - 1 : currentIndex - 1;
  playTrack(idx);
}

function nextTrack() {
  if (ytPlaylistMode && ytReady && youtubePlayer) {
    try { youtubePlayer.nextVideo(); } catch(e) {}
    return;
  }
  if (library.length === 0) return;
  let idx;
  if (isShuffle) idx = Math.floor(Math.random() * library.length);
  else idx = (currentIndex + 1) % library.length;
  playTrack(idx);
}

function handleTrackEnd() {
  if (repeatMode === 2) { playTrack(currentIndex); return; }
  if (repeatMode === 1 || currentIndex < library.length - 1) nextTrack();
  else { isPlaying = false; updatePlayPauseUI(); }
}

function updateNowPlaying(t) {
  document.getElementById('now-playing-title').textContent = t.title;
  document.getElementById('now-playing-artist').textContent = t.artist || 'Unknown';
  const art = document.getElementById('now-playing-art');
  if (t.thumb) {
    art.style.background = `url('${t.thumb}') center/cover no-repeat`;
    art.innerHTML = '';
  } else {
    art.style.background = t.color || gradColor(t.title);
    art.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;">${t.type === 'youtube' ? ytIcon(24) : musicIcon(24)}</div>`;
  }
  document.getElementById('like-btn').className = 'like-btn' + (likedSongs.has(t.id) ? ' liked' : '');
}

// Surgically update only the two rows that changed — no full list re-render
function updateRowHighlight(prevIdx, newIdx) {
  [prevIdx, newIdx].forEach(i => {
    if (i < 0) return;
    const row = document.getElementById('row-' + i);
    if (!row) return;
    const t = library[i];
    if (!t) return;
    const isNow = i === newIdx;
    row.className = 'track-row' + (isNow ? ' playing' : '');
    const numEl = row.querySelector('.track-num');
    if (numEl) numEl.innerHTML = isNow && isPlaying ? eqBars() : String(i + 1);
  });
}

function updatePlayPauseUI() {
  document.getElementById('play-icon').style.display = isPlaying ? 'none' : '';
  document.getElementById('pause-icon').style.display = isPlaying ? '' : 'none';
}

function updateProgress(cur, dur) {
  const pct = dur ? (cur / dur) * 100 : 0;
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('current-time').textContent = formatTime(cur);
  document.getElementById('total-time').textContent = formatTime(dur);
}

function seekTo(e) {
  const bar = document.getElementById('progress-bar');
  const pct = e.offsetX / bar.offsetWidth;
  if (currentMode === 'youtube' && ytReady && youtubePlayer) {
    const dur = youtubePlayer.getDuration() || 0;
    youtubePlayer.seekTo(pct * dur, true);
  } else if (audio.duration) {
    audio.currentTime = pct * audio.duration;
  }
}

// ── CONTROLS ──
function toggleShuffle() {
  isShuffle = !isShuffle;
  document.getElementById('shuffle-btn').classList.toggle('active', isShuffle);
  showToast(isShuffle ? 'Shuffle on' : 'Shuffle off');
}

function toggleRepeat() {
  repeatMode = (repeatMode + 1) % 3;
  const btn = document.getElementById('repeat-btn');
  btn.classList.toggle('active', repeatMode > 0);
  btn.title = ['Repeat off', 'Repeat all', 'Repeat one'][repeatMode];
  showToast(['Repeat off', 'Repeat all', 'Repeat one'][repeatMode]);
}

function toggleMute() {
  isMuted = !isMuted;
  audio.volume = isMuted ? 0 : volume;
  if (ytReady && youtubePlayer) youtubePlayer.setVolume(isMuted ? 0 : volume * 100);
  document.getElementById('vol-icon').style.display = isMuted ? 'none' : '';
  document.getElementById('muted-icon').style.display = isMuted ? '' : 'none';
}

function setVolume(e) {
  const bar = document.getElementById('volume-bar');
  volume = Math.max(0, Math.min(1, e.offsetX / bar.offsetWidth));
  isMuted = false;
  audio.volume = volume;
  if (ytReady && youtubePlayer) youtubePlayer.setVolume(volume * 100);
  updateVolumeUI();
}

function updateVolumeUI() {
  const pct = (isMuted ? 0 : volume) * 100;
  document.getElementById('volume-fill').style.width = pct + '%';
  document.getElementById('volume-thumb').style.left = pct + '%';
}

function toggleLike() {
  if (currentIndex === -1) return;
  const id = library[currentIndex].id;
  toggleLikeSong(id);
  const liked = likedSongs.has(id);
  const btn = document.getElementById('like-btn');
  btn.className = 'like-btn' + (liked ? ' liked' : '');
}

function toggleLikeSong(id) {
  if (likedSongs.has(id)) likedSongs.delete(id);
  else likedSongs.add(id);
  localStorage.setItem('melodify_liked', JSON.stringify([...likedSongs]));
  // Surgically update only the like button in the row, not the full list
  library.forEach((t, i) => {
    if (t.id !== id) return;
    const row = document.getElementById('row-' + i);
    if (!row) return;
    const svg = row.querySelector('.track-action-btn svg');
    if (svg) svg.setAttribute('fill', likedSongs.has(id) ? 'var(--accent)' : 'currentColor');
  });
}

function toggleQueue() {
  document.getElementById('queue-panel').classList.toggle('open');
  renderQueuePanel();
}

function renderQueuePanel() {
  const list = document.getElementById('queue-list');
  if (!list) return;
  list.innerHTML = library.map((t, i) => `
    <div class="queue-item ${i === currentIndex ? 'active' : ''}" onclick="playTrack(${i})">
      <span class="queue-item-num">${i === currentIndex && isPlaying ? eqBars() : i + 1}</span>
      <div class="queue-item-info">
        <div class="queue-item-name">${esc(t.title)}</div>
        <div class="queue-item-artist">${esc(t.artist || 'Unknown')}</div>
      </div>
    </div>`).join('');
}

// ── ADD MUSIC (local files) ──
function addMusicFiles(files) {
  const arr = Array.from(files);
  let added = 0;
  arr.forEach(file => {
    if (!file.type.startsWith('audio/') && !isAudioExt(file.name)) return;
    const url = URL.createObjectURL(file);
    const id = 'local_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    const title = file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
    const track = { id, title, artist: 'Local File', src: url, type: 'local', duration: null, color: gradColor(title) };
    library.push(track);
    // Get duration without blocking UI
    const tmp = new Audio(url);
    tmp.addEventListener('loadedmetadata', () => {
      track.duration = formatTime(tmp.duration);
      // Debounce batch re-render so multiple files don't each trigger a full render
      clearTimeout(_renderDebounce);
      _renderDebounce = setTimeout(() => { saveLibrary(); renderAll(); }, 120);
    });
    added++;
  });
  saveLibrary();
  renderAll();
  renderPlaylists();
  if (added > 0) showToast(`✅ Added ${added} song${added > 1 ? 's' : ''}`);
}

function isAudioExt(name) {
  return /\.(mp3|wav|ogg|flac|aac|m4a|wma|opus|webm)$/i.test(name);
}

function removeTrack(index) {
  if (index === currentIndex) {
    audio.pause();
    if (ytReady && youtubePlayer) try { youtubePlayer.stopVideo(); } catch(e) {}
    currentIndex = -1; isPlaying = false;
    updatePlayPauseUI();
    document.getElementById('now-playing-title').textContent = '—';
    document.getElementById('now-playing-artist').textContent = 'Select a song to play';
  }
  library.splice(index, 1);
  if (currentIndex > index) currentIndex--;
  saveLibrary();
  renderAll();
}

// ── SEARCH ──
function handleSearch(q) {
  // Auto-switch to the Search section when user starts typing
  const searchSection = document.getElementById('section-search');
  const isSearchActive = searchSection && searchSection.classList.contains('active');
  if (!isSearchActive) {
    showSection('search', document.getElementById('nav-search'));
  }

  const container = document.getElementById('search-results');
  if (!container) return;

  if (!q.trim()) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">🔍</div><h3>Find your music</h3><p>Search by song name or artist</p></div>';
    return;
  }
  const results = library.filter(t =>
    t.title.toLowerCase().includes(q.toLowerCase()) ||
    (t.artist || '').toLowerCase().includes(q.toLowerCase())
  );
  if (results.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">😕</div><h3>No results found</h3><p>Try a different search term</p></div>';
    return;
  }
  container.innerHTML = `<div class="search-grid">${results.map(t => songCard(t)).join('')}</div>`;
}

// ── SECTIONS ──
function showSection(name, el) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const sec = document.getElementById('section-' + name);
  if (sec) sec.classList.add('active');
  if (el) el.classList.add('active');
  if (name === 'library') renderLibraryList();
  if (name === 'home') renderAll();
  if (name === 'ytplaylists') renderYTPlaylistsGrid();
}

function sortLibrary(by) {
  if (by === 'name') library.sort((a, b) => a.title.localeCompare(b.title));
  else if (by === 'artist') library.sort((a, b) => (a.artist || '').localeCompare(b.artist || ''));
  else library.sort((a, b) => (b._added || 0) - (a._added || 0));
  renderLibraryList();
}

// ── PLAYLISTS ──
function createPlaylist() {
  const name = prompt('Playlist name:');
  if (!name) return;
  playlists.push({ id: 'pl_' + Date.now(), name, tracks: [] });
  savePlaylists();
  renderPlaylists();
  showToast(`✅ Created "${name}"`);
}

function renderPlaylists() {
  const list = document.getElementById('playlist-list');
  if (!list) return;
  list.innerHTML = playlists.map(pl => `
    <div class="playlist-item" onclick="openPlaylist('${pl.id}')">
      <div class="playlist-dot"></div>
      <span>${esc(pl.name)}</span>
    </div>`).join('');
}

function openPlaylist(id) {
  const pl = playlists.find(p => p.id === id);
  if (!pl) return;
  showSection('playlist', null);
  document.getElementById('playlist-detail-header').innerHTML = `
    <div class="playlist-cover"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18c-.31-.11-.65-.18-1-.18-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z"/></svg></div>
    <div class="playlist-meta">
      <p style="font-size:.75rem;font-weight:700;letter-spacing:.1em">PLAYLIST</p>
      <h1>${esc(pl.name)}</h1>
      <p>${pl.tracks.length} songs</p>
      <div class="playlist-actions">
        <button class="play-all-btn" onclick="playPlaylist('${id}')">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg> Play All
        </button>
      </div>
    </div>`;
  const tracks = pl.tracks.map(tid => library.find(t => t.id === tid)).filter(Boolean);
  document.getElementById('playlist-tracks').innerHTML = tracks.length
    ? tracks.map((t, i) => trackRow(t, library.indexOf(t))).join('')
    : '<div class="empty-state"><div class="empty-icon">🎵</div><h3>Empty playlist</h3></div>';
}

function playPlaylist(id) {
  const pl = playlists.find(p => p.id === id);
  if (!pl || !pl.tracks.length) return;
  const first = library.findIndex(t => t.id === pl.tracks[0]);
  if (first !== -1) playTrack(first);
}

// ── RECENT ──
function addToRecent(id) {
  recentlyPlayed = [id, ...recentlyPlayed.filter(r => r !== id)].slice(0, 10);
  localStorage.setItem('melodify_recent', JSON.stringify(recentlyPlayed));
}

// ── DRAG & DROP ──
function setupDragDrop() {
  const overlay = document.getElementById('drop-overlay');
  document.addEventListener('dragover', e => { e.preventDefault(); overlay.classList.add('active'); });
  document.addEventListener('dragleave', e => { if (!e.relatedTarget) overlay.classList.remove('active'); });
  document.addEventListener('drop', e => {
    e.preventDefault();
    overlay.classList.remove('active');
    const files = e.dataTransfer.files;
    if (files.length) addMusicFiles(files);
  });
}

// ── UTILS ──
function saveLibrary() {
  const saveable = library.map(t => t.type === 'local' ? { ...t, src: undefined } : t);
  try { localStorage.setItem('melodify_library', JSON.stringify(saveable)); } catch(e) {}
}
function savePlaylists() { localStorage.setItem('melodify_playlists', JSON.stringify(playlists)); }
function saveYTPlaylists() { localStorage.setItem('melodify_yt_playlists', JSON.stringify(ytPlaylists)); }

// Render the YT playlists grid in the dedicated section
function renderYTPlaylistsGrid() {
  const grid = document.getElementById('yt-playlists-grid');
  if (!grid) return;
  grid.innerHTML = ytPlaylists.map(pl => `
    <div class="song-card" onclick="openYTPlaylist('${pl.id}')">
      <div class="card-art" style="background:url('${pl.thumb}') center/cover no-repeat">
        <div class="card-play" onclick="event.stopPropagation();playYTPlaylist('${pl.id}')">${playIconSvg()}</div>
      </div>
      <div class="card-title">${esc(pl.title)}</div>
      <div class="card-artist">${esc(pl.subtitle || 'YouTube Playlist')}</div>
    </div>`).join('');
}

function formatTime(s) {
  if (!s || isNaN(s)) return '0:00';
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}
function esc(str) { return (str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function gradColor(str) {
  const colors = ['#f97316','#8b5cf6','#06b6d4','#ec4899','#10b981','#f59e0b','#6366f1','#ef4444'];
  let h = 0; for (let c of (str||'')) h = (h * 31 + c.charCodeAt(0)) & 0xffff;
  return colors[h % colors.length];
}
function musicIcon(size=24) { return `<svg viewBox="0 0 24 24" fill="currentColor" style="width:${size}px;height:${size}px;color:#fff;opacity:.7"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`; }
function ytIcon(size=24) { return `<svg viewBox="0 0 24 24" fill="currentColor" style="width:${size}px;height:${size}px;color:#fff;opacity:.85"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>`; }
function playIconSvg() { return `<svg viewBox="0 0 24 24" fill="currentColor" style="width:16px;height:16px;color:#000;margin-left:2px"><path d="M8 5v14l11-7z"/></svg>`; }
function eqBars() { return `<div class="eq-bars"><div class="eq-bar"></div><div class="eq-bar"></div><div class="eq-bar"></div></div>`; }

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}
