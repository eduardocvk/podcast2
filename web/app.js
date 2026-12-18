/* Podcast 2 — Complete Web Application (Playlists, OPML, Variable Speed, Discovery, RSS, Garmin 970 & Cloud Sync) */

const STORAGE_KEY = 'podcast2_web_state_v2';
const CONFIG_KEY = 'podcast2_sync_cfg_v2';
const DEFAULT_CLOUD_URL = 'https://script.google.com/macros/s/AKfycbweddy3UdaRMTtlG4gxtBGMGd43-OIdZN7S-H2DsF5G6M_SWNcTKnwWzWGpDX9gYqL_Mg/exec';

const DEFAULT_STATE = {
  revision: 1,
  updatedAt: new Date().toISOString(),
  preferences: {
    garminModel: 'Garmin Forerunner 970',
    defaultGarminMaxEpisodes: 12,
    onEpisodeComplete: 'remove_and_delete_download',
    smartRewindSeconds: 10,
    defaultSpeed: 1.0,
    podcastSpeeds: {},
    librarySort: 'recent' // 'recent' | 'name'
  },
  subscriptions: [
    {
      id: 'pod-contracronica',
      title: 'La ContraCrónica',
      author: 'Fernando Díaz Villanueva',
      feedUrl: 'https://feeds.ivoox.com/feed_fg_f1298862_filtro_1.xml',
      artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts116/v4/8d/62/e9/8d62e91f-291a-95d7-7140-d5d1a4b6377e/mza_11245701228661349093.jpg/600x600bb.jpg',
      tags: ['Actualidad', 'Historia'],
      isPrivate: false,
      lastEpisodeAt: '2026-11-30T07:00:00Z'
    },
    {
      id: 'pod-entiendetumente',
      title: 'Entiende Tu Mente',
      author: 'Molo Cebrián',
      feedUrl: 'https://feeds.megaphone.fm/entiendetumente',
      artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts221/v4/1c/97/27/1c9727eb-88c5-ef3e-c583-a0057a14f6c3/mza_16565341180157728554.jpg/600x600bb.jpg',
      tags: ['Psicología', 'Correr'],
      isPrivate: false,
      lastEpisodeAt: '2026-11-29T06:00:00Z'
    },
    {
      id: 'pod-despejalax',
      title: 'Despeja la X',
      author: 'Xataka',
      feedUrl: 'https://feeds.webedia.es/despeja-la-x',
      artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts126/v4/c8/21/0f/c8210f47-74a1-29b5-2960-991a03c8622e/mza_5454079786418384846.jpg/600x600bb.jpg',
      tags: ['Tecnología'],
      isPrivate: false,
      lastEpisodeAt: '2026-11-28T08:00:00Z'
    }
  ],
  episodes: [
    {
      id: 'ep-running-focus-01',
      podcastId: 'pod-entiendetumente',
      podcastTitle: 'Entiende Tu Mente',
      title: 'Cómo mantener el foco mental en tiradas largas',
      pubDate: '2026-11-29T06:00:00Z',
      durationSec: 1260,
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts221/v4/1c/97/27/1c9727eb-88c5-ef3e-c583-a0057a14f6c3/mza_16565341180157728554.jpg/600x600bb.jpg',
      chapters: [
        { title: 'Introducción', startSec: 0 },
        { title: 'El diálogo interno en el km 10', startSec: 240 },
        { title: 'Tres anclas para volver al ritmo', startSec: 780 }
      ],
      transcript: '[00:00] Bienvenidos a un episodio pensado para acompañar tus entrenamientos.\n[04:00] Cuando llevas media hora corriendo el cerebro busca ahorrar energía.\n[13:00] Tres anclas prácticas: respiración, cadencia y dividir la tirada en bloques cortos.'
    },
    {
      id: 'ep-historia-maraton-02',
      podcastId: 'pod-contracronica',
      podcastTitle: 'La ContraCrónica',
      title: 'De Filípides a los relojes GPS modernos',
      pubDate: '2026-11-30T07:00:00Z',
      durationSec: 2140,
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
      artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts116/v4/8d/62/e9/8d62e91f-291a-95d7-7140-d5d1a4b6377e/mza_11245701228661349093.jpg/600x600bb.jpg',
      chapters: [
        { title: 'La llanura de Maratón', startSec: 0 },
        { title: 'Londres 1908 y los 42.195 metros', startSec: 690 },
        { title: 'De los cronómetros mecánicos al pulso óptico', startSec: 1520 }
      ],
      transcript: '[00:00] La historia real detrás de la carrera de Maratón.\n[11:30] Por qué corremos exactamente 42 kilómetros y 195 metros desde Londres 1908.\n[25:20] La revolución del GPS deportivo en la muñeca.'
    },
    {
      id: 'ep-ia-audio-03',
      podcastId: 'pod-despejalax',
      podcastTitle: 'Despeja la X',
      title: 'El futuro del audio offline en wearables deportivos',
      pubDate: '2026-11-28T08:00:00Z',
      durationSec: 1680,
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
      artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts126/v4/c8/21/0f/c8210f47-74a1-29b5-2960-991a03c8622e/mza_5454079786418384846.jpg/600x600bb.jpg',
      chapters: [
        { title: 'Salir a correr sin teléfono', startSec: 0 },
        { title: 'Sincronización inteligente por Wi‑Fi', startSec: 540 }
      ],
      transcript: '[00:00] Cada vez más corredores prefieren dejar el móvil en casa y llevar solo el reloj y los auriculares Bluetooth.'
    }
  ],
  playlists: [
    {
      id: 'pl-correr',
      name: 'Correr',
      revision: 1,
      sendToGarmin: true,
      garminMaxEpisodes: 12,
      autoRemoveCompleted: true,
      episodeIds: ['ep-running-focus-01', 'ep-historia-maraton-02', 'ep-ia-audio-03']
    },
    {
      id: 'pl-viajes',
      name: 'Viajes',
      revision: 1,
      sendToGarmin: false,
      garminMaxEpisodes: 8,
      autoRemoveCompleted: true,
      episodeIds: ['ep-historia-maraton-02']
    },
    {
      id: 'pl-pendientes',
      name: 'Pendientes',
      revision: 1,
      sendToGarmin: false,
      garminMaxEpisodes: 10,
      autoRemoveCompleted: true,
      episodeIds: ['ep-ia-audio-03']
    }
  ],
  smartPlaylists: [
    { id: 'smart-40m', name: '⚡ Cortos ≤ 40 min sin escuchar', maxDurationSec: 2400, unplayedOnly: true }
  ],
  upNextQueue: ['ep-running-focus-01'],
  episodeStates: {
    'ep-running-focus-01': {
      positionSec: 320,
      durationSec: 1260,
      completed: false,
      singleSendToGarmin: true,
      updatedAt: '2026-12-01T16:10:00Z',
      sourceDevice: 'garmin-fr970'
    }
  },
  bookmarks: [
    { id: 'bm-1', episodeId: 'ep-running-focus-01', positionSec: 240, note: 'Idea clave sobre cadencia en subida', createdAt: '2026-11-30T10:00:00Z' }
  ],
  history: [
    { episodeId: 'ep-running-focus-01', listenedSec: 320, device: 'Garmin Forerunner 970', at: '2026-12-01T16:10:00Z' }
  ],
  devices: [
    {
      id: 'garmin-fr970-main',
      name: 'Garmin Forerunner 970',
      model: 'fr970',
      pairedCode: '970454',
      pairedAt: '2026-12-01T15:00:00Z',
      lastSyncAt: '2026-12-01T16:10:00Z',
      selectedPlaylists: ['pl-correr'],
      maxEpisodes: 12
    }
  ]
};

let appState = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || structuredClone(DEFAULT_STATE);
let syncConfig = JSON.parse(localStorage.getItem(CONFIG_KEY) || 'null') || {
  cloudUrl: DEFAULT_CLOUD_URL,
  syncKey: '970454',
  gistId: '',
  githubToken: ''
};
if (!syncConfig.cloudUrl || syncConfig.cloudUrl.includes('localhost')) {
  syncConfig.cloudUrl = DEFAULT_CLOUD_URL;
}
if (!syncConfig.syncKey || syncConfig.syncKey === 'demo-edu-970') {
  syncConfig.syncKey = '970454';
}

let currentView = 'playlists';
let selectedPlaylistId = appState.playlists[0]?.id || 'pl-correr';
let inboxFilter = 'unplayed'; // 'all' | 'unplayed' | 'in_progress' | 'completed' | 'garmin'
let libraryTagFilter = 'ALL';
let currentPlayingId = null;
let currentPlaylistContext = null;
let shuffleEnabled = false;
let repeatMode = 'off'; // 'off' | 'all' | 'one'
let lastPausedTimestamp = 0;
let dragIdx = null;
let autoPushTimer = null;

function persist(scheduleCloudPush = true) {
  appState.updatedAt = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  localStorage.setItem(CONFIG_KEY, JSON.stringify(syncConfig));
  updateSidebarBadges();
  if (scheduleCloudPush) {
    clearTimeout(autoPushTimer);
    autoPushTimer = setTimeout(() => { pushToCloud(false); }, 700);
  }
}

function fmtTime(sec) {
  sec = Math.max(0, Math.floor(Number(sec || 0)));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getEp(id) { return appState.episodes.find(e => e.id === id); }
function getEpState(id) {
  if (!appState.episodeStates[id]) {
    appState.episodeStates[id] = { positionSec: 0, durationSec: getEp(id)?.durationSec || 0, completed: false };
  }
  return appState.episodeStates[id];
}

function updateSidebarBadges() {
  document.getElementById('badge-playlists').textContent = appState.playlists.length;
  const unplayedCount = appState.episodes.filter(e => !appState.episodeStates[e.id]?.completed).length;
  document.getElementById('badge-episodes').textContent = unplayedCount;
  document.getElementById('badge-subs').textContent = appState.subscriptions.length;
  document.getElementById('badge-garmin').textContent = appState.devices.length ? `${appState.devices.length} vinc.` : 'Vincular';
  document.getElementById('activeSyncKeyLabel').textContent = syncConfig.syncKey || 'demo-edu-970';
}

function setView(view) {
  currentView = view;
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const nav = document.getElementById('nav-' + view);
  if (nav) nav.classList.add('active');

  const titles = {
    playlists: 'Playlists Sincronizadas',
    inbox: 'Novedades y Filtros de Episodios',
    library: 'Biblioteca de Suscripciones y OPML',
    discover: 'Buscar en Catálogo y Descubrimiento',
    garmin: 'Garmin Forerunner 970 (Estilo Playrun)',
    stats: 'Historial («Continuar escuchando») y Estadísticas',
    sync: 'Cuenta, Sincronización Cloud y Descarga de Apps'
  };
  document.getElementById('viewTitle').textContent = titles[view] || 'Podcast 2';
  render();
}

function render() {
  updateSidebarBadges();
  const root = document.getElementById('mainContent');
  if (currentView === 'playlists') return renderPlaylistsView(root);
  if (currentView === 'inbox') return renderInboxView(root);
  if (currentView === 'library') return renderLibraryView(root);
  if (currentView === 'discover') return renderDiscoverView(root);
  if (currentView === 'garmin') return renderGarminView(root);
  if (currentView === 'stats') return renderStatsView(root);
  if (currentView === 'sync') return renderSyncView(root);
}

/* ==================== 1. PLAYLISTS VIEW ==================== */
function renderPlaylistsView(root) {
  const isSmart = selectedPlaylistId.startsWith('smart-');
  const isQueue = selectedPlaylistId === 'queue-upnext';
  const pl = appState.playlists.find(p => p.id === selectedPlaylistId) || appState.playlists[0];

  let episodeIds = [];
  if (isQueue) {
    episodeIds = appState.upNextQueue || [];
  } else if (isSmart) {
    const sp = appState.smartPlaylists.find(s => s.id === selectedPlaylistId);
    episodeIds = appState.episodes
      .filter(e => (!sp.unplayedOnly || !appState.episodeStates[e.id]?.completed) && e.durationSec <= sp.maxDurationSec)
      .map(e => e.id);
  } else if (pl) {
    selectedPlaylistId = pl.id;
    episodeIds = pl.episodeIds;
  }

  root.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;margin-bottom:1rem;">
      ${appState.playlists.map(p => `
        <button class="btn ${selectedPlaylistId === p.id ? 'btn-primary' : ''}" onclick="selectedPlaylistId='${p.id}';render()">
          📋 ${escapeHtml(p.name)} (${p.episodeIds.length}${p.sendToGarmin ? ` · ⌚ máx ${p.garminMaxEpisodes}` : ''})
        </button>
      `).join('')}
      ${appState.smartPlaylists.map(sp => `
        <button class="btn ${selectedPlaylistId === sp.id ? 'btn-primary' : ''}" onclick="selectedPlaylistId='${sp.id}';render()">
          ${escapeHtml(sp.name)}
        </button>
      `).join('')}
      <button class="btn ${isQueue ? 'btn-primary' : ''}" onclick="selectedPlaylistId='queue-upnext';render()">
        ⏭ Cola «A continuación» (${(appState.upNextQueue || []).length})
      </button>
      <button class="btn" onclick="createNewPlaylist()">➕ Nueva lista</button>
      <button class="btn" onclick="createSmartPlaylist()">⚡ Nueva lista inteligente</button>
    </div>

    ${(!isSmart && !isQueue && pl) ? `
      <div class="card" style="margin-bottom:1rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.85rem;">
          <strong style="font-size:1.05rem;">${escapeHtml(pl.name)}</strong>
          <span class="pill">Revisión v${pl.revision || 1}</span>
          <label style="font-size:0.82rem;display:flex;align-items:center;gap:0.35rem;cursor:pointer;">
            <input type="checkbox" ${pl.sendToGarmin ? 'checked' : ''} onchange="togglePlaylistGarmin('${pl.id}', this.checked)" />
            ⌚ Enviar al Garmin 970
          </label>
          <label style="font-size:0.82rem;display:flex;align-items:center;gap:0.35rem;">
            Máx. en reloj:
            <input type="number" min="1" max="50" value="${pl.garminMaxEpisodes || 12}" style="width:64px;padding:0.25rem 0.4rem;" onchange="updatePlaylistMax('${pl.id}', this.value)" />
          </label>
          <label style="font-size:0.82rem;display:flex;align-items:center;gap:0.35rem;cursor:pointer;">
            <input type="checkbox" ${pl.autoRemoveCompleted !== false ? 'checked' : ''} onchange="togglePlaylistAutoRemove('${pl.id}', this.checked)" />
            Quitar al terminar de escuchar
          </label>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <select onchange="autoSortPlaylist('${pl.id}', this.value);this.value='';" style="padding:0.32rem 0.5rem;font-size:0.78rem;">
            <option value="">⇅ Orden automático...</option>
            <option value="date_desc">Más recientes primero</option>
            <option value="duration_asc">Más cortos primero</option>
            <option value="podcast_asc">Por nombre de programa</option>
            <option value="progress_desc">En curso primero</option>
          </select>
          <label class="btn btn-sm" style="cursor:pointer;">
            🎵 + Audio local PC
            <input type="file" accept="audio/*" multiple style="display:none" onchange="addLocalFilesToPlaylist(event, '${pl.id}')" />
          </label>
          <button class="btn btn-sm" onclick="sharePlaylistLink('${pl.id}')">🔗 Compartir enlace</button>
          <button class="btn btn-sm" onclick="renamePlaylist('${pl.id}')">✏️ Renombrar</button>
          ${appState.playlists.length > 1 ? `<button class="btn btn-sm btn-danger" onclick="deletePlaylist('${pl.id}')">🗑 Eliminar</button>` : ''}
        </div>
      </div>
    ` : ''}

    <div id="playlistRows">
      ${episodeIds.length === 0 ? `
        <div class="card" style="text-align:center;color:var(--muted);padding:2rem;">
          Esta lista está vacía. Añade episodios desde <strong>Novedades</strong> o <strong>Buscar y Descubrir</strong>.
        </div>
      ` : episodeIds.map((id, idx) => renderEpisodeRowHtml(id, idx, (!isSmart && !isQueue) ? pl.id : null)).join('')}
    </div>
  `;
}

function renderEpisodeRowHtml(epId, idx, playlistId) {
  const ep = getEp(epId);
  if (!ep) return '';
  const st = getEpState(epId);
  const pct = ep.durationSec > 0 ? Math.min(100, Math.round((st.positionSec / ep.durationSec) * 100)) : 0;
  const inGarminLimit = playlistId && appState.playlists.find(p => p.id === playlistId)?.sendToGarmin && idx < (appState.playlists.find(p => p.id === playlistId)?.garminMaxEpisodes || 12);

  return `
    <div class="episode-row" draggable="${Boolean(playlistId)}"
         ondragstart="onRowDragStart(event, ${idx})"
         ondragover="onRowDragOver(event)"
         ondragleave="onRowDragLeave(event)"
         ondrop="onRowDrop(event, '${playlistId}', ${idx})">
      <div style="display:flex;align-items:center;gap:0.75rem;min-width:0;flex:1;">
        ${playlistId ? `<span style="cursor:grab;color:var(--muted);user-select:none;" title="Arrastrar para reordenar">⋮⋮</span>` : ''}
        <img class="pod-cover" style="width:46px;height:46px;" src="${ep.artwork || ''}" onerror="this.style.display='none'" alt="" />
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
            <span style="font-weight:600;font-size:0.9rem;${st.completed ? 'text-decoration:line-through;color:var(--muted);' : ''}">${escapeHtml(ep.title)}</span>
            ${inGarminLimit || st.singleSendToGarmin ? `<span class="pill garmin">⌚ En Garmin 970</span>` : ''}
            ${st.completed ? `<span class="pill success">✓ Escuchado</span>` : (st.positionSec > 0 ? `<span class="pill accent">En curso · ${fmtTime(st.positionSec)}</span>` : '')}
          </div>
          <div style="font-size:0.77rem;color:var(--muted);margin-top:0.15rem;">
            ${escapeHtml(ep.podcastTitle || 'Audio local')} · ${fmtTime(ep.durationSec)} · ${ep.pubDate ? ep.pubDate.slice(0, 10) : ''}
          </div>
          ${pct > 0 && !st.completed ? `<div class="progress-track" style="margin-top:0.35rem;max-width:280px;"><div class="progress-fill" style="width:${pct}%"></div></div>` : ''}
        </div>
      </div>

      <div style="display:flex;align-items:center;gap:0.35rem;flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" onclick="playEpisode('${ep.id}', '${playlistId || ''}')">▶ Escuchar</button>
        ${playlistId ? `
          <button class="btn btn-sm" onclick="moveInPlaylist('${playlistId}', ${idx}, -1)" title="Subir">▲</button>
          <button class="btn btn-sm" onclick="moveInPlaylist('${playlistId}', ${idx}, 1)" title="Bajar">▼</button>
          <button class="btn btn-sm" onclick="removeFromPlaylist('${playlistId}', '${ep.id}')" title="Quitar de esta lista">✕</button>
        ` : `
          <select onchange="if(this.value){addToPlaylist(this.value, '${ep.id}');this.value='';}" style="padding:0.25rem 0.45rem;font-size:0.75rem;">
            <option value="">+ Añadir a lista...</option>
            ${appState.playlists.map(p => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('')}
          </select>
        `}
        <button class="btn btn-sm ${st.singleSendToGarmin ? 'btn-garmin' : ''}" onclick="toggleSingleGarmin('${ep.id}')" title="Enviar episodio suelto al reloj">⌚</button>
        <button class="btn btn-sm" onclick="toggleManualPlayed('${ep.id}')" title="Marcar/desmarcar escuchado manualmente">${st.completed ? '↺ No escuchado' : '✓ Escuchado'}</button>
      </div>
    </div>
  `;
}

function onRowDragStart(e, idx) { dragIdx = idx; e.currentTarget.classList.add('dragging'); }
function onRowDragOver(e) { e.preventDefault(); e.currentTarget.classList.add('drop-over'); }
function onRowDragLeave(e) { e.currentTarget.classList.remove('drop-over'); }
function onRowDrop(e, playlistId, targetIdx) {
  e.preventDefault();
  e.currentTarget.classList.remove('drop-over');
  if (!playlistId || dragIdx === null || dragIdx === targetIdx) return;
  const pl = appState.playlists.find(p => p.id === playlistId);
  if (!pl) return;
  const [moved] = pl.episodeIds.splice(dragIdx, 1);
  pl.episodeIds.splice(targetIdx, 0, moved);
  pl.revision = (pl.revision || 1) + 1;
  dragIdx = null;
  persist();
  render();
}

function moveInPlaylist(playlistId, idx, delta) {
  const pl = appState.playlists.find(p => p.id === playlistId);
  if (!pl) return;
  const target = idx + delta;
  if (target < 0 || target >= pl.episodeIds.length) return;
  [pl.episodeIds[idx], pl.episodeIds[target]] = [pl.episodeIds[target], pl.episodeIds[idx]];
  pl.revision = (pl.revision || 1) + 1;
  persist();
  render();
}

function autoSortPlaylist(playlistId, criteria) {
  if (!criteria) return;
  const pl = appState.playlists.find(p => p.id === playlistId);
  if (!pl) return;
  pl.episodeIds.sort((a, b) => {
    const ea = getEp(a) || {}, eb = getEp(b) || {};
    if (criteria === 'date_desc') return String(eb.pubDate || '').localeCompare(String(ea.pubDate || ''));
    if (criteria === 'duration_asc') return (ea.durationSec || 0) - (eb.durationSec || 0);
    if (criteria === 'podcast_asc') return String(ea.podcastTitle || '').localeCompare(String(eb.podcastTitle || ''));
    if (criteria === 'progress_desc') return (getEpState(b).positionSec || 0) - (getEpState(a).positionSec || 0);
    return 0;
  });
  pl.revision = (pl.revision || 1) + 1;
  persist();
  render();
}

function addToPlaylist(playlistId, epId) {
  const pl = appState.playlists.find(p => p.id === playlistId);
  if (!pl) return;
  if (!pl.episodeIds.includes(epId)) {
    pl.episodeIds.push(epId);
    pl.revision = (pl.revision || 1) + 1;
    persist();
    render();
  }
}

function removeFromPlaylist(playlistId, epId) {
  const pl = appState.playlists.find(p => p.id === playlistId);
  if (!pl) return;
  pl.episodeIds = pl.episodeIds.filter(x => x !== epId);
  pl.revision = (pl.revision || 1) + 1;
  persist();
  render();
}

function createNewPlaylist() {
  const name = prompt('Nombre de la nueva playlist (ej. Gimnasio, Coche, Inglés):');
  if (!name) return;
  const id = 'pl-' + Date.now();
  appState.playlists.push({
    id, name: name.trim(), revision: 1, sendToGarmin: false, garminMaxEpisodes: 12, autoRemoveCompleted: true, episodeIds: []
  });
  selectedPlaylistId = id;
  persist();
  render();
}

function createSmartPlaylist() {
  const name = prompt('Nombre de la lista inteligente:', '⚡ Menos de 30 min sin escuchar');
  if (!name) return;
  const maxMin = Number(prompt('Duración máxima en minutos:', '30') || 30);
  const id = 'smart-' + Date.now();
  appState.smartPlaylists.push({ id, name, maxDurationSec: maxMin * 60, unplayedOnly: true });
  selectedPlaylistId = id;
  persist();
  render();
}

function renamePlaylist(playlistId) {
  const pl = appState.playlists.find(p => p.id === playlistId);
  if (!pl) return;
  const name = prompt('Nuevo nombre para la playlist:', pl.name);
  if (name) { pl.name = name.trim(); pl.revision++; persist(); render(); }
}

function deletePlaylist(playlistId) {
  if (!confirm('¿Eliminar esta playlist? Los episodios seguirán en tu biblioteca.')) return;
  appState.playlists = appState.playlists.filter(p => p.id !== playlistId);
  selectedPlaylistId = appState.playlists[0]?.id || '';
  persist();
  render();
}

function togglePlaylistGarmin(id, val) {
  const pl = appState.playlists.find(p => p.id === id);
  if (pl) { pl.sendToGarmin = val; pl.revision++; persist(); render(); }
}
function updatePlaylistMax(id, val) {
  const pl = appState.playlists.find(p => p.id === id);
  if (pl) { pl.garminMaxEpisodes = Math.max(1, Number(val || 12)); pl.revision++; persist(); render(); }
}
function togglePlaylistAutoRemove(id, val) {
  const pl = appState.playlists.find(p => p.id === id);
  if (pl) { pl.autoRemoveCompleted = val; persist(); }
}

function addLocalFilesToPlaylist(event, playlistId) {
  const files = Array.from(event.target.files || []);
  const pl = appState.playlists.find(p => p.id === playlistId);
  if (!pl || !files.length) return;
  for (const file of files) {
    const id = 'local-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    const blobUrl = URL.createObjectURL(file);
    appState.episodes.unshift({
      id,
      podcastId: 'local-audio',
      podcastTitle: 'Archivo local',
      title: file.name.replace(/\.[^.]+$/, ''),
      pubDate: new Date().toISOString(),
      durationSec: 1800,
      audioUrl: blobUrl,
      chapters: [],
      transcript: ''
    });
    pl.episodeIds.push(id);
  }
  pl.revision++;
  persist();
  render();
}

function sharePlaylistLink(playlistId) {
  const pl = appState.playlists.find(p => p.id === playlistId);
  if (!pl) return;
  const payload = {
    name: pl.name,
    episodes: pl.episodeIds.map(id => {
      const e = getEp(id);
      return e ? { title: e.title, podcastTitle: e.podcastTitle, audioUrl: e.audioUrl, durationSec: e.durationSec } : null;
    }).filter(Boolean)
  };
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  const shareUrl = `${location.origin}${location.pathname}?share=${encoded}`;
  navigator.clipboard?.writeText(shareUrl);
  alert('Enlace de playlist copiado al portapapeles:\n\n' + shareUrl);
}

/* ==================== 2. INBOX & EPISODE FILTERS ==================== */
function renderInboxView(root) {
  const filtered = appState.episodes.filter(e => {
    const st = getEpState(e.id);
    if (inboxFilter === 'unplayed') return !st.completed && (st.positionSec || 0) === 0;
    if (inboxFilter === 'in_progress') return !st.completed && (st.positionSec || 0) > 0;
    if (inboxFilter === 'completed') return Boolean(st.completed);
    if (inboxFilter === 'garmin') return Boolean(st.singleSendToGarmin) || appState.playlists.some(p => p.sendToGarmin && p.episodeIds.includes(e.id));
    return true;
  });

  root.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.75rem;margin-bottom:1rem;">
      <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
        ${[
          ['all', 'Todos'],
          ['unplayed', 'Por escuchar'],
          ['in_progress', 'En curso'],
          ['completed', 'Escuchados'],
          ['garmin', '⌚ Seleccionados para Garmin']
        ].map(([k, label]) => `
          <button class="btn ${inboxFilter === k ? 'btn-primary' : ''}" onclick="inboxFilter='${k}';render()">${label}</button>
        `).join('')}
      </div>
      <button class="btn" onclick="refreshAllFeeds()">🔄 Actualizar todos los feeds RSS</button>
    </div>
    <div>
      ${filtered.length === 0
        ? `<div class="card" style="color:var(--muted);text-align:center;padding:2rem;">No hay episodios con este filtro.</div>`
        : filtered.map((e, i) => renderEpisodeRowHtml(e.id, i, null)).join('')}
    </div>
  `;
}

/* ==================== 3. SUBSCRIPTIONS & OPML ==================== */
function renderLibraryView(root) {
  const allTags = ['ALL', ...new Set(appState.subscriptions.flatMap(s => s.tags || []))];
  const subs = [...appState.subscriptions]
    .filter(s => libraryTagFilter === 'ALL' || (s.tags || []).includes(libraryTagFilter))
    .sort((a, b) => {
      if (appState.preferences.librarySort === 'name') return a.title.localeCompare(b.title);
      return String(b.lastEpisodeAt || '').localeCompare(String(a.lastEpisodeAt || ''));
    });

  root.innerHTML = `
    <div class="card" style="margin-bottom:1rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;">
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;">
        <span style="font-size:0.82rem;color:var(--muted);">Ordenar por:</span>
        <select onchange="appState.preferences.librarySort=this.value;persist();render()">
          <option value="recent" ${appState.preferences.librarySort === 'recent' ? 'selected' : ''}>Fecha último episodio</option>
          <option value="name" ${appState.preferences.librarySort === 'name' ? 'selected' : ''}>Nombre (A-Z)</option>
        </select>
        <span style="font-size:0.82rem;color:var(--muted);margin-left:0.5rem;">Etiqueta:</span>
        ${allTags.map(t => `
          <button class="btn btn-sm ${libraryTagFilter === t ? 'btn-primary' : ''}" onclick="libraryTagFilter='${escapeHtml(t)}';render()">
            ${t === 'ALL' ? 'Todas' : escapeHtml(t)}
          </button>
        `).join('')}
      </div>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
        <button class="btn" onclick="triggerOpmlImport()">📥 Importar OPML (Podcast Addict)</button>
        <button class="btn" onclick="exportOpmlFile()">📤 Exportar OPML (.opml)</button>
      </div>
    </div>

    <div class="pod-grid">
      ${subs.map(s => `
        <div class="pod-card">
          <div style="display:flex;gap:0.75rem;align-items:center;">
            <img class="pod-cover" src="${s.artwork || ''}" onerror="this.style.display='none'" alt="" />
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:0.92rem;">${escapeHtml(s.title)}</div>
              <div style="font-size:0.76rem;color:var(--muted);">${escapeHtml(s.author || '')}</div>
              ${s.isPrivate ? `<span class="pill accent">🔒 RSS Privado</span>` : ''}
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.3rem;">
            ${(s.tags || []).map(t => `<span class="pill">#${escapeHtml(t)}</span>`).join('')}
            <button class="btn btn-sm" onclick="addTagToSub('${s.id}')">+ Etiqueta</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.4rem;margin-top:auto;">
            <label style="font-size:0.75rem;color:var(--muted);">
              Velocidad:
              <select style="padding:0.18rem 0.35rem;font-size:0.74rem;" onchange="setPodcastSpeed('${s.id}', this.value)">
                <option value="">Global (${appState.preferences.defaultSpeed || 1}×)</option>
                ${['0.75','1','1.25','1.5','1.75','2','2.5'].map(v => `<option value="${v}" ${String(appState.preferences.podcastSpeeds?.[s.id] || '') === v ? 'selected' : ''}>${v}×</option>`).join('')}
              </select>
            </label>
            <div style="display:flex;gap:0.3rem;">
              <button class="btn btn-sm" onclick="fetchEpisodesFromRss('${escapeHtml(s.feedUrl)}', '${s.id}')" title="Cargar episodios del RSS">🔄</button>
              <button class="btn btn-sm btn-danger" onclick="unsubscribePodcast('${s.id}')" title="Dejar de seguir">✕</button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function triggerOpmlImport() { document.getElementById('opmlFileInput').click(); }

function handleOpmlFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(reader.result), 'text/xml');
    const outlines = Array.from(doc.querySelectorAll('outline[xmlUrl], outline[xmlurl]'));
    let added = 0;
    for (const node of outlines) {
      const feedUrl = node.getAttribute('xmlUrl') || node.getAttribute('xmlurl');
      const title = node.getAttribute('title') || node.getAttribute('text') || feedUrl;
      const parentTag = node.parentElement?.tagName === 'outline' ? (node.parentElement.getAttribute('text') || node.parentElement.getAttribute('title')) : null;
      if (feedUrl && !appState.subscriptions.some(s => s.feedUrl === feedUrl)) {
        appState.subscriptions.push({
          id: 'pod-' + btoa(unescape(encodeURIComponent(feedUrl))).slice(0, 12),
          title,
          author: 'Importado OPML',
          feedUrl,
          artwork: '',
          tags: parentTag ? [parentTag] : ['OPML'],
          isPrivate: false,
          lastEpisodeAt: new Date().toISOString()
        });
        added++;
      }
    }
    persist();
    setView('library');
    alert(`OPML importado correctamente: ${added} nuevas suscripciones añadidas (total detectadas: ${outlines.length}).`);
  };
  reader.readAsText(file);
}

function exportOpmlFile() {
  const rows = appState.subscriptions.map(s =>
    `      <outline type="rss" text="${escapeXml(s.title)}" title="${escapeXml(s.title)}" xmlUrl="${escapeXml(s.feedUrl)}" />`
  ).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<opml version="2.0">\n  <head>\n    <title>Podcast 2 Subscriptions Export</title>\n    <dateCreated>${new Date().toUTCString()}</dateCreated>\n  </head>\n  <body>\n    <outline text="Podcasts" title="Podcasts">\n${rows}\n    </outline>\n  </body>\n</opml>`;
  const blob = new Blob([xml], { type: 'text/x-opml+xml' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'podcast2-suscripciones.opml';
  a.click();
}

function addTagToSub(subId) {
  const tag = prompt('Nueva etiqueta temática (ej. Running, Ciencia, Inglés):');
  if (!tag) return;
  const sub = appState.subscriptions.find(s => s.id === subId);
  if (sub) {
    sub.tags = [...new Set([...(sub.tags || []), tag.trim()])];
    persist();
    render();
  }
}

function setPodcastSpeed(subId, val) {
  if (!appState.preferences.podcastSpeeds) appState.preferences.podcastSpeeds = {};
  if (!val) delete appState.preferences.podcastSpeeds[subId];
  else appState.preferences.podcastSpeeds[subId] = Number(val);
  persist();
}

function unsubscribePodcast(subId) {
  if (!confirm('¿Dejar de seguir este podcast? Se conservarán los episodios que ya tengas en tus playlists.')) return;
  appState.subscriptions = appState.subscriptions.filter(s => s.id !== subId);
  persist();
  render();
}

/* ==================== 4. DISCOVERY & CATALOG SEARCH ==================== */
function renderDiscoverView(root) {
  root.innerHTML = `
    <div class="card" style="margin-bottom:1rem;">
      <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
        <input id="catalogQuery" type="text" placeholder="Buscar cualquier podcast por nombre o autor (ej. Nadie Sabe Nada, Correr, Historia...)" style="flex:1;min-width:240px;" onkeydown="if(event.key==='Enter')searchCatalog()" />
        <button class="btn btn-primary" onclick="searchCatalog()">🔎 Buscar en Catálogo</button>
      </div>
      <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-top:0.75rem;">
        <span style="font-size:0.78rem;color:var(--muted);align-self:center;">Explorar recomendaciones:</span>
        ${['Running y Trail', 'Historia', 'Ciencia', 'Tecnología', 'Psicología', 'Inglés Diario'].map(topic => `
          <button class="btn btn-sm" onclick="document.getElementById('catalogQuery').value='${topic}';searchCatalog()">✨ ${topic}</button>
        `).join('')}
      </div>
    </div>
    <div id="discoverResults" class="pod-grid"></div>
  `;
  document.getElementById('catalogQuery').value = 'Running';
  searchCatalog();
}

async function searchCatalog() {
  const q = document.getElementById('catalogQuery')?.value?.trim() || 'Podcast';
  const box = document.getElementById('discoverResults');
  if (!box) return;
  box.innerHTML = `<div style="color:var(--muted);">Buscando «${escapeHtml(q)}» en el catálogo...</div>`;
  try {
    const resp = await fetch(`https://itunes.apple.com/search?media=podcast&country=ES&limit=12&term=${encodeURIComponent(q)}`);
    const data = await resp.json();
    const items = data.results || [];
    if (!items.length) {
      box.innerHTML = `<div style="color:var(--muted);">Sin resultados para «${escapeHtml(q)}».</div>`;
      return;
    }
    box.innerHTML = items.map(it => {
      const already = appState.subscriptions.some(s => s.feedUrl === it.feedUrl);
      return `
        <div class="pod-card">
          <div style="display:flex;gap:0.75rem;align-items:center;">
            <img class="pod-cover" src="${it.artworkUrl600 || it.artworkUrl100 || ''}" alt="" />
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:0.88rem;">${escapeHtml(it.collectionName || '')}</div>
              <div style="font-size:0.75rem;color:var(--muted);">${escapeHtml(it.artistName || '')}</div>
              <span class="pill" style="margin-top:0.25rem;display:inline-block;">${escapeHtml(it.primaryGenreName || 'Podcast')}</span>
            </div>
          </div>
          <button class="btn ${already ? '' : 'btn-primary'} btn-sm" style="margin-top:auto;justify-content:center;"
                  onclick="subscribeFromCatalog('${escapeJs(it.collectionName)}','${escapeJs(it.artistName)}','${escapeJs(it.feedUrl || '')}','${escapeJs(it.artworkUrl600 || '')}','${escapeJs(it.primaryGenreName || 'General')}')">
            ${already ? '✓ Siguiendo (Cargar episodios)' : '➕ Seguir y cargar episodios'}
          </button>
        </div>
      `;
    }).join('');
  } catch (e) {
    box.innerHTML = `<div class="card" style="color:var(--muted);">No se pudo conectar al catálogo online (${escapeHtml(e.message)}). Puedes añadir cualquier URL RSS manualmente arriba.</div>`;
  }
}

async function subscribeFromCatalog(title, author, feedUrl, artwork, genre) {
  if (!feedUrl) return alert('Este programa no expone feed RSS público.');
  let sub = appState.subscriptions.find(s => s.feedUrl === feedUrl);
  if (!sub) {
    sub = {
      id: 'pod-' + Date.now(),
      title, author, feedUrl, artwork,
      tags: [genre || 'General'],
      isPrivate: false,
      lastEpisodeAt: new Date().toISOString()
    };
    appState.subscriptions.unshift(sub);
    persist();
  }
  await fetchEpisodesFromRss(feedUrl, sub.id, artwork, title);
  setView('inbox');
}

function openRssModal() {
  openModal(`
    <h3 style="margin-top:0;">➕ Añadir Podcast por RSS (Público o Privado)</h3>
    <p style="font-size:0.83rem;color:var(--muted);">Pega la dirección del feed RSS. Si es un feed privado de mecenas (Patreon, Mumbler, Substack, etc.), incluye su token en la URL.</p>
    <div style="display:flex;flex-direction:column;gap:0.65rem;">
      <input id="rssUrlInput" type="url" placeholder="https://ejemplo.com/feed.xml?token=..." />
      <input id="rssTitleInput" type="text" placeholder="Título opcional (se detectará del RSS)" />
      <label style="font-size:0.82rem;display:flex;align-items:center;gap:0.4rem;">
        <input id="rssPrivateCheck" type="checkbox" /> Es un feed RSS privado o de pago (permitir también envío a Garmin)
      </label>
      <div style="display:flex;justify-content:flex-end;gap:0.5rem;margin-top:0.5rem;">
        <button class="btn" onclick="closeModal()">Cancelar</button>
        <button class="btn btn-primary" onclick="submitRssModal()">Suscribirse y leer episodios</button>
      </div>
    </div>
  `);
}

async function submitRssModal() {
  const feedUrl = document.getElementById('rssUrlInput')?.value?.trim();
  const customTitle = document.getElementById('rssTitleInput')?.value?.trim();
  const isPrivate = document.getElementById('rssPrivateCheck')?.checked;
  if (!feedUrl) return;
  closeModal();
  const sub = {
    id: 'pod-' + Date.now(),
    title: customTitle || feedUrl,
    author: isPrivate ? 'Feed Privado' : 'RSS',
    feedUrl,
    artwork: '',
    tags: isPrivate ? ['Privado'] : ['RSS'],
    isPrivate: Boolean(isPrivate),
    lastEpisodeAt: new Date().toISOString()
  };
  appState.subscriptions.unshift(sub);
  persist();
  await fetchEpisodesFromRss(feedUrl, sub.id, '', customTitle);
  setView('inbox');
}

async function fetchEpisodesFromRss(feedUrl, subId, fallbackArt = '', fallbackTitle = '') {
  try {
    let xmlText = '';
    try {
      const direct = await fetch(feedUrl);
      if (direct.ok) xmlText = await direct.text();
    } catch (_) {}
    if (!xmlText) {
      const proxy = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(feedUrl)}`);
      if (proxy.ok) xmlText = await proxy.text();
    }
    if (!xmlText) throw new Error('CORS / Red no disponible');

    const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
    const chanTitle = doc.querySelector('channel > title')?.textContent?.trim() || fallbackTitle || 'Podcast';
    const chanArt = doc.querySelector('channel > image > url')?.textContent?.trim()
      || doc.getElementsByTagName('itunes:image')[0]?.getAttribute('href')
      || fallbackArt;

    const sub = appState.subscriptions.find(s => s.id === subId);
    if (sub) {
      if (chanTitle) sub.title = chanTitle;
      if (chanArt) sub.artwork = chanArt;
    }

    const items = Array.from(doc.querySelectorAll('item')).slice(0, 10);
    for (const item of items) {
      const enclosure = item.querySelector('enclosure')?.getAttribute('url');
      if (!enclosure) continue;
      const guid = item.querySelector('guid')?.textContent?.trim() || enclosure;
      const epId = 'ep-' + btoa(unescape(encodeURIComponent(guid))).replace(/[^a-zA-Z0-9]/g, '').slice(-16);
      if (appState.episodes.some(e => e.id === epId)) continue;
      const durRaw = item.getElementsByTagName('itunes:duration')[0]?.textContent?.trim() || '1800';
      const parts = durRaw.split(':').map(Number);
      const durSec = parts.length === 3 ? parts[0]*3600 + parts[1]*60 + parts[2] : (parts.length === 2 ? parts[0]*60 + parts[1] : Number(durRaw) || 1800);

      appState.episodes.unshift({
        id: epId,
        podcastId: subId,
        podcastTitle: chanTitle,
        title: item.querySelector('title')?.textContent?.trim() || 'Episodio',
        pubDate: item.querySelector('pubDate')?.textContent ? new Date(item.querySelector('pubDate').textContent).toISOString() : new Date().toISOString(),
        durationSec: durSec,
        audioUrl: enclosure,
        artwork: chanArt,
        chapters: [],
        transcript: item.querySelector('description')?.textContent?.replace(/<[^>]+>/g, ' ').slice(0, 900) || ''
      });
    }
    persist();
    render();
  } catch (e) {
    alert('Suscripción guardada. Nota al leer XML desde navegador: ' + e.message);
  }
}

async function refreshAllFeeds() {
  for (const sub of appState.subscriptions.slice(0, 5)) {
    await fetchEpisodesFromRss(sub.feedUrl, sub.id, sub.artwork, sub.title);
  }
}

/* ==================== 5. GARMIN FORERUNNER 970 PANEL ==================== */
function renderGarminView(root) {
  const garminLists = appState.playlists.filter(p => p.sendToGarmin);
  const previewEpisodes = [];
  const seen = new Set();
  for (const pl of garminLists) {
    for (const id of pl.episodeIds.filter(i => !getEpState(i).completed).slice(0, pl.garminMaxEpisodes || 12)) {
      if (!seen.has(id) && getEp(id)) { seen.add(id); previewEpisodes.push(getEp(id)); }
    }
  }
  for (const [id, st] of Object.entries(appState.episodeStates)) {
    if (st.singleSendToGarmin && !st.completed && !seen.has(id) && getEp(id)) {
      seen.add(id); previewEpisodes.push(getEp(id));
    }
  }

  root.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:1rem;">
      <div class="card">
        <h3 style="margin-top:0;">⌚ Vincular Reloj Garmin (Estilo Playrun)</h3>
        <p style="font-size:0.83rem;color:var(--muted);">
          Abre <strong>Podcast 2</strong> en tu <strong>Garmin Forerunner 970</strong>, pulsa <em>Vincular cuenta</em> e introduce aquí el código temporal de 6 dígitos que muestra la esfera:
        </p>
        <div style="display:flex;gap:0.5rem;margin:0.85rem 0;">
          <input id="garminPairCode" type="text" maxlength="7" placeholder="Ej. 482915" style="font-size:1.1rem;letter-spacing:0.15em;font-weight:700;width:160px;text-align:center;" />
          <button class="btn btn-primary" onclick="pairGarminWatch()">Vincular Garmin 970</button>
        </div>

        <h4 style="margin-bottom:0.5rem;">Relojes vinculados a tu cuenta</h4>
        ${appState.devices.length === 0 ? `<div style="color:var(--muted);font-size:0.82rem;">Ningún reloj vinculado todavía.</div>` : appState.devices.map(d => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:0.6rem;background:var(--bg-elev);border-radius:8px;border:1px solid var(--border);margin-bottom:0.45rem;">
            <div>
              <div style="font-weight:700;font-size:0.88rem;">⌚ ${escapeHtml(d.name)}</div>
              <div style="font-size:0.75rem;color:var(--muted);">Código ${escapeHtml(d.pairedCode)} · Últ. sync: ${(d.lastSyncAt || '').slice(0,16).replace('T',' ')}</div>
            </div>
            <button class="btn btn-sm btn-danger" onclick="unlinkDevice('${d.id}')">Desvincular</button>
          </div>
        `).join('')}
      </div>

      <div class="card">
        <h3 style="margin-top:0;">📡 Cola Lista para Descargar por Wi‑Fi (${previewEpisodes.length} archivos únicos)</h3>
        <p style="font-size:0.82rem;color:var(--muted);">
          Listas activas en Garmin: <strong>${garminLists.map(p => `${p.name} (máx. ${p.garminMaxEpisodes})`).join(', ') || 'Ninguna'}</strong>.
          Si un episodio está en dos listas, el reloj guarda <strong>una sola copia</strong> y la borra al completarlo.
        </p>
        <div style="max-height:260px;overflow-y:auto;">
          ${previewEpisodes.map((e, i) => `
            <div style="padding:0.45rem 0;border-bottom:1px solid var(--border);font-size:0.83rem;display:flex;justify-content:space-between;gap:0.5rem;">
              <span><strong>${i + 1}.</strong> ${escapeHtml(e.title)}</span>
              <span style="color:var(--muted);white-space:nowrap;">${fmtTime(e.durationSec)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

async function pairGarminWatch() {
  const code = (document.getElementById('garminPairCode')?.value || '').replace(/\D/g, '');
  if (code.length < 4) return alert('Introduce el código numérico que aparece en el Garmin 970.');
  const dev = {
    id: 'garmin-' + code,
    name: 'Garmin Forerunner 970',
    model: 'fr970',
    pairedCode: code,
    pairedAt: new Date().toISOString(),
    lastSyncAt: new Date().toISOString(),
    selectedPlaylists: appState.playlists.filter(p => p.sendToGarmin).map(p => p.id),
    maxEpisodes: 12
  };
  appState.devices = appState.devices.filter(d => d.pairedCode !== code);
  appState.devices.push(dev);
  syncConfig.syncKey = code;
  persist(false);
  if (syncConfig.cloudUrl) {
    await pushToCloud(false);
  }
  render();
  alert(`¡Reloj y cuenta vinculados con el código ${code}! Tus listas ya están subidas a ese código: pulsa «Sincronizar por Wi‑Fi» en el Garmin 970.`);
}

function unlinkDevice(id) {
  if (!confirm('¿Revocar acceso de este reloj Garmin?')) return;
  appState.devices = appState.devices.filter(d => d.id !== id);
  persist();
  render();
}

function toggleSingleGarmin(epId) {
  const st = getEpState(epId);
  st.singleSendToGarmin = !st.singleSendToGarmin;
  persist();
  render();
}

/* ==================== 6. STATS & HISTORY ==================== */
function renderStatsView(root) {
  const inProgress = appState.episodes.filter(e => {
    const st = getEpState(e.id);
    return !st.completed && st.positionSec > 0;
  });
  const completedCount = Object.values(appState.episodeStates).filter(s => s.completed).length;
  const totalMin = Math.round(Object.values(appState.episodeStates).reduce((acc, s) => acc + (s.positionSec || 0), 0) / 60);

  root.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0.9rem;margin-bottom:1.2rem;">
      <div class="card"><div style="color:var(--muted);font-size:0.8rem;">Tiempo acumulado en curso</div><div style="font-size:1.6rem;font-weight:800;">${totalMin} min</div></div>
      <div class="card"><div style="color:var(--muted);font-size:0.8rem;">Episodios completados</div><div style="font-size:1.6rem;font-weight:800;">${completedCount}</div></div>
      <div class="card"><div style="color:var(--muted);font-size:0.8rem;">Suscripciones activas</div><div style="font-size:1.6rem;font-weight:800;">${appState.subscriptions.length}</div></div>
      <div class="card"><div style="color:var(--muted);font-size:0.8rem;">Marcadores guardados</div><div style="font-size:1.6rem;font-weight:800;">${(appState.bookmarks || []).length}</div></div>
    </div>

    <h3>⏯ Continuar escuchando (Retomar Garmin → Android / Web)</h3>
    ${inProgress.length === 0 ? `<div class="card" style="color:var(--muted);">No tienes episodios a medias ahora mismo.</div>` : inProgress.map((e, i) => renderEpisodeRowHtml(e.id, i, null)).join('')}
  `;
}

/* ==================== 7. CLOUD SYNC & DOWNLOADS ==================== */
function renderSyncView(root) {
  root.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:1rem;">
      <div class="card">
        <h3 style="margin-top:0;">🔑 Sincronización por Código (PC ↔ Móvil ↔ Garmin 970)</h3>
        <p style="font-size:0.83rem;color:var(--muted);">
          Pon este mismo <strong>Código de 6 dígitos</strong> en tu móvil Android (botón superior <em>🔑 Código</em>) y en tu reloj Garmin 970 (menú <em>Vincular cuenta / Código</em>). Todos los cambios se guardan automáticamente en la nube 24/7.
        </p>
        <div style="display:flex;flex-direction:column;gap:0.75rem;">
          <label style="font-size:0.84rem;font-weight:600;">Código de Sincronización (6 dígitos):
            <input id="cfgSyncKey" type="text" maxlength="12" value="${escapeHtml(syncConfig.syncKey)}" style="width:100%;margin-top:0.25rem;font-size:1.15rem;font-weight:800;letter-spacing:0.15em;" />
          </label>
          <label style="font-size:0.82rem;color:var(--muted);">Servidor Cloud Sync 24/7 (Apps Script HTTPS):
            <input id="cfgCloudUrl" type="url" value="${escapeHtml(syncConfig.cloudUrl)}" style="width:100%;margin-top:0.25rem;" />
          </label>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:0.35rem;">
            <button class="btn btn-primary" onclick="saveSyncSettings()">☁️ Guardar y Subir a la Nube</button>
            <button class="btn btn-garmin" onclick="pullFromCloud(true)">📥 Descargar estado de este Código</button>
            <button class="btn" onclick="exportFullBackup()">💾 Copia JSON local</button>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-top:0;">📦 Aplicaciones Listas para tus Dispositivos (v1.1)</h3>
        <p style="font-size:0.83rem;color:var(--muted);">Descarga directamente la versión 1.1 con sincronización en la nube preconfigurada:</p>
        <div style="display:flex;flex-direction:column;gap:0.6rem;">
          <a class="btn btn-primary" href="downloads/Podcast2-Android-v1.1.apk" download>📱 Descargar Podcast2-Android-v1.1.apk (Móvil Android)</a>
          <a class="btn btn-garmin" href="https://apps.garmin.com/apps/cdb4b263-2283-4298-baac-ef8482a8b30f" target="_blank">⌚ Abrir Ficha en Garmin Connect IQ Store</a>
          <a class="btn" href="downloads/Podcast2-fr970.prg" download>🔌 Descargar Podcast2-fr970.prg (Copia directa USB a GARMIN/APPS)</a>
          <a class="btn" href="privacy.html" target="_blank">🔒 Política de Privacidad</a>
        </div>
      </div>
    </div>
  `;
}

async function promptChangeSyncCode() {
  const next = prompt(
    'Introduce el Código de Sincronización de 6 dígitos que quieras compartir con tu móvil Android y tu Garmin 970:',
    syncConfig.syncKey || '970454'
  );
  if (!next) return;
  syncConfig.syncKey = next.trim().replace(/[^a-zA-Z0-9_-]/g, '') || '970454';
  persist(false);
  await pullFromCloud(true);
}

async function saveSyncSettings() {
  syncConfig.syncKey = (document.getElementById('cfgSyncKey')?.value || '').trim().replace(/[^a-zA-Z0-9_-]/g, '') || '970454';
  syncConfig.cloudUrl = (document.getElementById('cfgCloudUrl')?.value || '').trim() || DEFAULT_CLOUD_URL;
  persist(false);
  await pushToCloud(true);
}

async function pullFromCloud(showAlert = false) {
  const statusEl = document.getElementById('syncStatusText');
  if (statusEl) statusEl.textContent = `📥 Consultando código ${syncConfig.syncKey} en la nube...`;
  try {
    const res = await fetch(`${syncConfig.cloudUrl}?action=state&code=${encodeURIComponent(syncConfig.syncKey)}&t=${Date.now()}`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.ok && data.state) {
        appState = data.state;
        persist(false);
        render();
        const garminPl = (appState.playlists || []).find(p => p.sendToGarmin) || appState.playlists?.[0];
        const garminReady = garminPl ? garminPl.episodeIds.length : 0;
        if (statusEl) {
          statusEl.textContent = `✓ Sincronizado con Código ${syncConfig.syncKey} (rev v${appState.revision || 1}) · ${garminReady} ep. marcados en «${garminPl?.name || 'Correr'}» para Garmin 970`;
        }
        if (showAlert) alert(`Sincronizado desde la nube (Código ${syncConfig.syncKey}).`);
        return;
      }
    }
  } catch (err) {
    if (statusEl) statusEl.textContent = `Modo local (${syncConfig.syncKey}) · Sin conexión puntual: ${err.message}`;
  }
}

async function pushToCloud(manualClick = false) {
  const statusEl = document.getElementById('syncStatusText');
  if (statusEl) statusEl.textContent = `☁️ Subiendo cambios al código ${syncConfig.syncKey}...`;
  try {
    const res = await fetch(`${syncConfig.cloudUrl}?code=${encodeURIComponent(syncConfig.syncKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ code: syncConfig.syncKey, state: appState })
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.ok) {
        appState.revision = data.revision || appState.revision;
        persist(false);
        if (statusEl) {
          statusEl.textContent = `✓ Guardado en la nube (Código ${syncConfig.syncKey} · rev v${data.revision}) · ${data.garminCount ?? 0} episodios listos para descargar por Wi‑Fi en tu Garmin 970`;
        }
        if (manualClick) render();
        return;
      }
    }
  } catch (err) {
    if (statusEl) statusEl.textContent = `Guardado en este navegador (error subiendo a nube: ${err.message})`;
  }
}

async function syncNow() {
  await pushToCloud(true);
}

function exportFullBackup() {
  const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'podcast2-backup.json';
  a.click();
}

/* ==================== 8. WEB AUDIO PLAYER + SPEED + SMART REWIND ==================== */
const audio = document.getElementById('audioEl');

function playEpisode(epId, playlistId = '') {
  const ep = getEp(epId);
  if (!ep) return;
  currentPlayingId = epId;
  currentPlaylistContext = playlistId || null;
  const st = getEpState(epId);

  document.getElementById('playerTitle').textContent = ep.title;
  document.getElementById('playerSubtitle').textContent = `${ep.podcastTitle || 'Podcast'} · Lista: ${appState.playlists.find(p => p.id === playlistId)?.name || 'Directo'}`;
  if (ep.artwork) document.getElementById('playerCover').src = ep.artwork;

  audio.src = ep.audioUrl;
  const podSpeed = appState.preferences.podcastSpeeds?.[ep.podcastId] || appState.preferences.defaultSpeed || 1;
  audio.playbackRate = Number(podSpeed);
  document.getElementById('speedSelect').value = String(podSpeed);

  audio.onloadedmetadata = () => {
    let resumeAt = st.positionSec || 0;
    if (lastPausedTimestamp && (Date.now() - lastPausedTimestamp > 10 * 60 * 1000)) {
      resumeAt = Math.max(0, resumeAt - (appState.preferences.smartRewindSeconds || 10));
    }
    if (resumeAt > 0 && resumeAt < audio.duration - 5) audio.currentTime = resumeAt;
    audio.playbackRate = Number(podSpeed);
    audio.play().catch(() => {});
  };
}

function togglePlay() {
  if (!audio.src) {
    const first = appState.playlists[0]?.episodeIds?.[0] || appState.episodes[0]?.id;
    if (first) playEpisode(first, appState.playlists[0]?.id);
    return;
  }
  if (audio.paused) {
    if (lastPausedTimestamp && (Date.now() - lastPausedTimestamp > 10 * 60 * 1000)) {
      audio.currentTime = Math.max(0, audio.currentTime - 10); // Smart rewind
    }
    audio.play();
  } else {
    lastPausedTimestamp = Date.now();
    audio.pause();
  }
}

function skipSeconds(delta) {
  if (!audio.src) return;
  audio.currentTime = Math.max(0, Math.min(audio.duration || 99999, audio.currentTime + delta));
}

function seekAudio(pct) {
  if (!audio.duration) return;
  audio.currentTime = (Number(pct) / 100) * audio.duration;
}

function changePlaybackSpeed(val) {
  const speed = Number(val || 1);
  audio.playbackRate = speed;
  appState.preferences.defaultSpeed = speed;
  persist();
}

function toggleShuffle() {
  shuffleEnabled = !shuffleEnabled;
  document.getElementById('btnShuffle').classList.toggle('btn-primary', shuffleEnabled);
}

function cycleRepeat() {
  const order = ['off', 'all', 'one'];
  repeatMode = order[(order.indexOf(repeatMode) + 1) % order.length];
  const labels = { off: '🔁 Off', all: '🔁 Lista', one: '🔂 Uno' };
  document.getElementById('btnRepeat').textContent = labels[repeatMode];
}

audio.addEventListener('play', () => { document.getElementById('btnPlayPause').textContent = '⏸ Pausar'; });
audio.addEventListener('pause', () => { document.getElementById('btnPlayPause').textContent = '▶ Reproducir'; persist(); });
audio.addEventListener('timeupdate', () => {
  if (!currentPlayingId || !audio.duration) return;
  document.getElementById('timeCurrent').textContent = fmtTime(audio.currentTime);
  document.getElementById('timeTotal').textContent = fmtTime(audio.duration);
  document.getElementById('seekSlider').value = String((audio.currentTime / audio.duration) * 100);
  const st = getEpState(currentPlayingId);
  st.positionSec = Math.floor(audio.currentTime);
  st.durationSec = Math.floor(audio.duration);
  st.sourceDevice = 'web';
});

audio.addEventListener('ended', () => {
  if (!currentPlayingId) return;
  if (repeatMode === 'one') {
    audio.currentTime = 0;
    audio.play();
    return;
  }
  const endedId = currentPlayingId;
  markEpisodeCompleted(endedId, false);

  if (currentPlaylistContext) {
    const pl = appState.playlists.find(p => p.id === currentPlaylistContext);
    if (pl && pl.episodeIds.length > 0) {
      const nextId = shuffleEnabled
        ? pl.episodeIds[Math.floor(Math.random() * pl.episodeIds.length)]
        : pl.episodeIds[0];
      if (nextId) playEpisode(nextId, pl.id);
    }
  }
});

function markEpisodeCompleted(epId, manual = false) {
  const st = getEpState(epId);
  st.completed = true;
  st.positionSec = 0;
  if (manual) st.manualOverrideAt = new Date().toISOString();
  st.updatedAt = new Date().toISOString();

  // Rule from Excel Row 23: Quitar de la playlist al terminar
  for (const pl of appState.playlists) {
    if (pl.autoRemoveCompleted !== false && pl.episodeIds.includes(epId)) {
      pl.episodeIds = pl.episodeIds.filter(id => id !== epId);
      pl.revision = (pl.revision || 1) + 1;
    }
  }
  persist();
  render();
}

function toggleManualPlayed(epId) {
  const st = getEpState(epId);
  if (st.completed) {
    st.completed = false;
    st.manualOverrideAt = new Date().toISOString();
    persist();
    render();
  } else {
    markEpisodeCompleted(epId, true);
  }
}

function addBookmarkAtCurrent() {
  if (!currentPlayingId) return alert('Reproduce primero un episodio para guardar un marcador.');
  const pos = Math.floor(audio.currentTime || 0);
  const note = prompt(`Nota para el marcador en ${fmtTime(pos)}:`, 'Idea interesante');
  if (!note) return;
  appState.bookmarks = appState.bookmarks || [];
  appState.bookmarks.unshift({ id: 'bm-' + Date.now(), episodeId: currentPlayingId, positionSec: pos, note, createdAt: new Date().toISOString() });
  persist();
  alert('Marcador guardado.');
}

function openEpisodeExtrasModal() {
  const ep = getEp(currentPlayingId) || appState.episodes[0];
  if (!ep) return;
  const bms = (appState.bookmarks || []).filter(b => b.episodeId === ep.id);
  openModal(`
    <h3 style="margin-top:0;">📑 ${escapeHtml(ep.title)}</h3>
    <h4>Capítulos (${(ep.chapters || []).length})</h4>
    <div style="display:flex;flex-direction:column;gap:0.35rem;margin-bottom:1rem;">
      ${(ep.chapters || []).length ? ep.chapters.map(c => `
        <button class="btn btn-sm" style="justify-content:space-between;" onclick="playEpisode('${ep.id}');setTimeout(()=>{audio.currentTime=${c.startSec}},250);closeModal()">
          <span>${escapeHtml(c.title)}</span><span>${fmtTime(c.startSec)}</span>
        </button>
      `).join('') : `<span style="color:var(--muted);font-size:0.82rem;">Este episodio no incluye marcas de capítulos.</span>`}
    </div>

    <h4>Tus Marcadores y Notas (${bms.length})</h4>
    <div style="margin-bottom:1rem;">
      ${bms.length ? bms.map(b => `
        <div style="font-size:0.82rem;padding:0.4rem 0;border-bottom:1px solid var(--border);">
          <strong>[${fmtTime(b.positionSec)}]</strong> ${escapeHtml(b.note)}
        </div>
      `).join('') : `<span style="color:var(--muted);font-size:0.82rem;">Pulsa «🔖 + Nota» en el reproductor para guardar momentos exactos.</span>`}
    </div>

    <h4>Transcripción / Notas del episodio</h4>
    <input type="text" placeholder="Buscar palabra en la transcripción..." oninput="filterTranscript(this.value)" style="width:100%;margin-bottom:0.5rem;" />
    <pre id="transcriptPre" data-raw="${escapeHtml(ep.transcript || 'Sin transcripción publicada en este episodio.')}" style="white-space:pre-wrap;font-size:0.8rem;background:var(--card);padding:0.75rem;border-radius:8px;border:1px solid var(--border);">${escapeHtml(ep.transcript || 'Sin transcripción publicada en este episodio.')}</pre>
  `);
}

function filterTranscript(q) {
  const pre = document.getElementById('transcriptPre');
  if (!pre) return;
  const raw = pre.getAttribute('data-raw') || '';
  if (!q.trim()) { pre.textContent = raw; return; }
  const lines = raw.split('\n').filter(l => l.toLowerCase().includes(q.toLowerCase()));
  pre.textContent = lines.length ? lines.join('\n') : 'Sin coincidencias en la transcripción.';
}

/* ==================== MODAL & SHARED PLAYLIST IMPORT ==================== */
function openModal(html) {
  document.getElementById('modalContent').innerHTML = html;
  document.getElementById('modalBackdrop').classList.add('open');
}
function closeModal() {
  document.getElementById('modalBackdrop').classList.remove('open');
}

function checkSharedPlaylistUrl() {
  const params = new URLSearchParams(location.search);
  const shared = params.get('share');
  if (!shared) return;
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob(shared))));
    if (data?.name && Array.isArray(data.episodes)) {
      const newIds = [];
      for (const item of data.episodes) {
        const id = 'shared-' + btoa(unescape(encodeURIComponent(item.audioUrl || item.title))).slice(0, 14);
        if (!getEp(id)) appState.episodes.push({ id, ...item });
        newIds.push(id);
      }
      const plId = 'pl-shared-' + Date.now();
      appState.playlists.push({ id: plId, name: `Compartida: ${data.name}`, revision: 1, sendToGarmin: false, garminMaxEpisodes: 12, autoRemoveCompleted: true, episodeIds: newIds });
      selectedPlaylistId = plId;
      persist();
      history.replaceState({}, '', location.pathname);
    }
  } catch (_) {}
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}
function escapeXml(s) { return escapeHtml(s); }
function escapeJs(s) { return String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'"); }

checkSharedPlaylistUrl();
render();
pullFromCloud(false);
