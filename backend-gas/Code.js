/**
 * Podcast 2 — Zero-Scope Permanent Cloud Sync Hub (Google Apps Script)
 * Uses chunked PropertiesService.getScriptProperties() so NO OAuth prompt is ever required,
 * while supporting large libraries (100+ KB) per 6-digit sync code (PC <-> Android <-> Garmin 970).
 */

const CHUNK_SIZE = 7500; // Well under 9KB per-property quota

function normalizeCode_(raw) {
  const clean = String(raw || '970454').replace(/[^a-zA-Z0-9_-]/g, '').trim();
  return clean || '970454';
}

function saveChunked_(code, obj) {
  const props = PropertiesService.getScriptProperties();
  const str = JSON.stringify(obj);
  const count = Math.ceil(str.length / CHUNK_SIZE);
  const batch = {};
  batch['meta_' + code] = String(count);
  for (let i = 0; i < count; i++) {
    batch['chunk_' + code + '_' + i] = str.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
  }
  props.setProperties(batch, false);
}

function loadChunked_(code) {
  const props = PropertiesService.getScriptProperties();
  const countStr = props.getProperty('meta_' + code);
  if (!countStr) return null;
  const count = Number(countStr);
  let full = '';
  for (let i = 0; i < count; i++) {
    full += (props.getProperty('chunk_' + code + '_' + i) || '');
  }
  try {
    return JSON.parse(full);
  } catch (e) {
    return null;
  }
}

function defaultState_(code) {
  return {
    code: code,
    revision: 1,
    updatedAt: new Date().toISOString(),
    preferences: {
      garminModel: 'Garmin Forerunner 970',
      defaultGarminMaxEpisodes: 12,
      onEpisodeComplete: 'remove_and_delete_download',
      smartRewindSeconds: 10,
      defaultSpeed: 1.0,
      podcastSpeeds: {},
      librarySort: 'recent'
    },
    subscriptions: [
      {
        id: 'pod-entiendetumente',
        title: 'Entiende Tu Mente',
        author: 'Molo Cebrian',
        feedUrl: 'https://feeds.acast.com/public/shows/69779e4cf4b515342e3b249c',
        artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts221/v4/1c/97/27/1c9727eb-88c5-ef3e-c583-a0057a14f6c3/mza_16565341180157728554.jpg/600x600bb.jpg',
        tags: ['Psicologia', 'Correr'],
        isPrivate: false,
        lastEpisodeAt: '2026-11-30T06:00:00Z'
      },
      {
        id: 'pod-contracronica',
        title: 'La ContraCronica',
        author: 'Fernando Diaz Villanueva',
        feedUrl: 'https://feeds.ivoox.com/feed_fg_f1298862_filtro_1.xml',
        artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts116/v4/8d/62/e9/8d62e91f-291a-95d7-7140-d5d1a4b6377e/mza_11245701228661349093.jpg/600x600bb.jpg',
        tags: ['Actualidad', 'Historia'],
        isPrivate: false,
        lastEpisodeAt: '2026-11-29T07:00:00Z'
      }
    ],
    episodes: [
      {
        id: 'ep-etm-01',
        podcastId: 'pod-entiendetumente',
        podcastTitle: 'Entiende Tu Mente',
        title: 'Foco mental y ritmo en carrera (3 min)',
        pubDate: '2026-11-30T06:00:00Z',
        durationSec: 205,
        audioUrl: 'https://sphinx.acast.com/p/open/s/69779e4cf4b515342e3b249c/e/6b08079f6f2abee7995cccaa/media.mp3',
        artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts221/v4/1c/97/27/1c9727eb-88c5-ef3e-c583-a0057a14f6c3/mza_16565341180157728554.jpg/600x600bb.jpg',
        chapters: [{ title: 'Inicio', startSec: 0 }, { title: 'Clave practica', startSec: 90 }],
        transcript: '[00:00] Episodio ligero real de 3 MB ideal para probar la descarga rapida por Wi-Fi en tu Garmin 970.'
      },
      {
        id: 'ep-run-02',
        podcastId: 'pod-contracronica',
        podcastTitle: 'La ContraCronica',
        title: 'De Filipides a los relojes GPS modernos',
        pubDate: '2026-11-29T07:00:00Z',
        durationSec: 372,
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts116/v4/8d/62/e9/8d62e91f-291a-95d7-7140-d5d1a4b6377e/mza_11245701228661349093.jpg/600x600bb.jpg',
        chapters: [{ title: 'Maraton', startSec: 0 }, { title: 'Londres 1908', startSec: 180 }],
        transcript: '[00:00] Historia del maraton y evolucion del cronometraje deportivo.'
      },
      {
        id: 'ep-tech-03',
        podcastId: 'pod-entiendetumente',
        podcastTitle: 'Entiende Tu Mente',
        title: 'Correr sin telefono: desconexion activa',
        pubDate: '2026-11-28T08:00:00Z',
        durationSec: 425,
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts221/v4/1c/97/27/1c9727eb-88c5-ef3e-c583-a0057a14f6c3/mza_16565341180157728554.jpg/600x600bb.jpg',
        chapters: [{ title: 'Salir ligero', startSec: 0 }],
        transcript: '[00:00] Beneficios de entrenar solo con tu reloj y auriculares Bluetooth.'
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
        episodeIds: ['ep-etm-01', 'ep-run-02', 'ep-tech-03']
      },
      {
        id: 'pl-viajes',
        name: 'Viajes',
        revision: 1,
        sendToGarmin: false,
        garminMaxEpisodes: 8,
        autoRemoveCompleted: true,
        episodeIds: ['ep-run-02']
      },
      {
        id: 'pl-pendientes',
        name: 'Pendientes',
        revision: 1,
        sendToGarmin: false,
        garminMaxEpisodes: 10,
        autoRemoveCompleted: true,
        episodeIds: []
      }
    ],
    smartPlaylists: [
      { id: 'smart-40m', name: 'Cortos <= 40 min sin escuchar', maxDurationSec: 2400, unplayedOnly: true }
    ],
    upNextQueue: [],
    episodeStates: {},
    bookmarks: [],
    devices: [
      { id: 'garmin-fr970', name: 'Garmin Forerunner 970', model: 'fr970', pairedCode: code, lastSyncAt: new Date().toISOString(), maxEpisodes: 12 }
    ]
  };
}

function getOrCreateRoom_(code) {
  let st = loadChunked_(code);
  if (!st) {
    st = defaultState_(code);
    saveChunked_(code, st);
  }
  return st;
}

function buildGarminManifest_(code, state) {
  const allLists = state.playlists || [];
  let selected = allLists.filter(p => p.sendToGarmin);
  if (selected.length === 0 && allLists.length > 0) {
    selected = [allLists[0]];
  }

  const epMap = {};
  (state.episodes || []).forEach(e => { epMap[e.id] = e; });
  const states = state.episodeStates || {};

  const uniqueEps = {};
  const outLists = selected.map(pl => {
    const limit = Number(pl.garminMaxEpisodes || 12);
    const ids = (pl.episodeIds || [])
      .filter(id => epMap[id] && !epMap[id].isLocalUri && !(states[id] && states[id].completed))
      .slice(0, limit);

    ids.forEach(id => {
      if (!uniqueEps[id]) {
        const ep = epMap[id];
        const httpsUrl = String(ep.audioUrl || '').trim().replace(/^http:\/\//i, 'https://');
        const lower = httpsUrl.toLowerCase();
        uniqueEps[id] = {
          id: String(ep.id),
          title: String(ep.title || 'Episodio').slice(0, 56),
          podcast: String(ep.podcastTitle || 'Podcast').slice(0, 36),
          durationSec: Number(ep.durationSec || 1800),
          audioUrl: httpsUrl,
          fmt: (lower.indexOf('.m4a') > -1 || lower.indexOf('.mp4') > -1) ? 'm4a' : 'mp3',
          resumeSec: Number((states[id] && states[id].positionSec) || 0)
        };
      }
    });

    return {
      id: String(pl.id),
      name: String(pl.name || 'Correr').slice(0, 24),
      maxEpisodes: limit,
      episodeIds: ids
    };
  });

  // Also include single episodes marked with watch icon (singleSendToGarmin)
  const extraIds = [];
  Object.keys(states).forEach(id => {
    if (states[id] && states[id].singleSendToGarmin && !states[id].completed && epMap[id] && !uniqueEps[id]) {
      const ep = epMap[id];
      const httpsUrl = String(ep.audioUrl || '').trim().replace(/^http:\/\//i, 'https://');
      const lower = httpsUrl.toLowerCase();
      uniqueEps[id] = {
        id: String(ep.id),
        title: String(ep.title || 'Episodio').slice(0, 56),
        podcast: String(ep.podcastTitle || 'Podcast').slice(0, 36),
        durationSec: Number(ep.durationSec || 1800),
        audioUrl: httpsUrl,
        fmt: (lower.indexOf('.m4a') > -1) ? 'm4a' : 'mp3',
        resumeSec: Number(states[id].positionSec || 0)
      };
      extraIds.push(id);
    }
  });
  if (extraIds.length > 0 && outLists.length > 0) {
    outLists[0].episodeIds = outLists[0].episodeIds.concat(extraIds).slice(0, 12);
  }

  return {
    ok: true,
    code: code,
    revision: Number(state.revision || 1),
    playlists: outLists,
    episodes: Object.keys(uniqueEps).map(k => uniqueEps[k])
  };
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const action = p.action || 'state';
  const code = normalizeCode_(p.code || p.syncKey);

  if (action === 'health') {
    return jsonOut_({ ok: true, service: 'podcast2-cloud', time: new Date().toISOString() });
  }

  const state = getOrCreateRoom_(code);

  // Garmin progress / completion report via GET
  if (action === 'report' && p.ep) {
    const epId = String(p.ep);
    const done = p.done === '1' || p.done === 'true';
    const pos = done ? 0 : Math.max(0, Number(p.pos || 0));
    state.episodeStates = state.episodeStates || {};
    state.episodeStates[epId] = Object.assign({}, state.episodeStates[epId] || {}, {
      positionSec: pos,
      completed: done,
      updatedAt: new Date().toISOString(),
      sourceDevice: 'garmin-fr970'
    });
    if (done) {
      (state.playlists || []).forEach(pl => {
        if (pl.autoRemoveCompleted !== false && Array.isArray(pl.episodeIds)) {
          pl.episodeIds = pl.episodeIds.filter(id => id !== epId);
          pl.revision = Number(pl.revision || 1) + 1;
        }
      });
    }
    state.revision = Number(state.revision || 1) + 1;
    state.updatedAt = new Date().toISOString();
    saveChunked_(code, state);
    return jsonOut_({ ok: true, revision: state.revision });
  }

  if (action === 'garmin') {
    return jsonOut_(buildGarminManifest_(code, state));
  }

  return jsonOut_({ ok: true, code: code, state: state });
}

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(raw);
    const code = normalizeCode_(p.code || body.code || body.syncKey);
    const prev = getOrCreateRoom_(code);

    if (body.state) {
      const merged = Object.assign({}, prev, body.state, {
        code: code,
        revision: Number(prev.revision || 1) + 1,
        updatedAt: new Date().toISOString()
      });
      saveChunked_(code, merged);
      const gManifest = buildGarminManifest_(code, merged);
      return jsonOut_({
        ok: true,
        code: code,
        revision: merged.revision,
        garminCount: gManifest.episodes.length,
        state: merged
      });
    }
    return jsonOut_({ ok: false, error: 'Missing state object' });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}
