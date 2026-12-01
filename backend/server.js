#!/usr/bin/env node
/**
 * Podcast 2 — Sync & RSS Backend Service (Zero external dependencies, Node 18+)
 * Shares subscriptions, ordered playlists with revisions, playback progress (Garmin <-> Android <-> Web),
 * 6-digit temporary Garmin pairing codes, and RSS feed parsing.
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = process.env.PORT || 8787;
const DATA_FILE = path.join(__dirname, 'data', 'store.json');

fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });

function createDefaultAccount() {
  return {
    revision: 1,
    updatedAt: new Date().toISOString(),
    appliedOps: [],
    preferences: {
      garminModel: 'Forerunner 970',
      defaultGarminMaxEpisodes: 12,
      onEpisodeComplete: 'remove_and_delete_download',
      smartRewindSeconds: 10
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
        chapters: [
          { title: 'Introducción', startSec: 0 },
          { title: 'El diálogo interno en carrera', startSec: 240 },
          { title: '3 ejercicios prácticos', startSec: 780 }
        ],
        transcript: '[00:00] Bienvenidos a un nuevo episodio pensado para escuchar mientras entrenas o caminas...\n[04:00] Cuando llevamos media hora corriendo, la mente tiende a negociar el esfuerzo...\n[13:00] Tres anclas prácticas para volver al ritmo sin saturarte.'
      },
      {
        id: 'ep-historia-maraton-02',
        podcastId: 'pod-contracronica',
        podcastTitle: 'La ContraCrónica',
        title: 'De Filípides a los relojes GPS modernos',
        pubDate: '2026-11-30T07:00:00Z',
        durationSec: 2140,
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        chapters: [
          { title: 'La llanura de Maratón', startSec: 0 },
          { title: 'Londres 1908 y los 42.195 metros', startSec: 690 },
          { title: 'La era del cronometraje satelital', startSec: 1520 }
        ],
        transcript: '[00:00] Pocas distancias tienen tanta épica acumulada como el maratón...\n[11:30] En los Juegos Olímpicos de Londres de 1908 se fijó la distancia exacta actual...'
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
        shuffle: false,
        repeatMode: 'off',
        episodeIds: ['ep-running-focus-01', 'ep-historia-maraton-02']
      },
      {
        id: 'pl-viajes',
        name: 'Viajes',
        revision: 1,
        sendToGarmin: false,
        garminMaxEpisodes: 8,
        autoRemoveCompleted: true,
        shuffle: false,
        repeatMode: 'off',
        episodeIds: ['ep-historia-maraton-02']
      },
      {
        id: 'pl-pendientes',
        name: 'Pendientes',
        revision: 1,
        sendToGarmin: false,
        garminMaxEpisodes: 10,
        autoRemoveCompleted: true,
        shuffle: false,
        repeatMode: 'off',
        episodeIds: []
      }
    ],
    upNextQueue: [],
    episodeStates: {
      'ep-running-focus-01': {
        positionSec: 320,
        durationSec: 1260,
        completed: false,
        protectedDownload: false,
        singleSendToGarmin: true,
        updatedAt: '2026-12-01T16:00:00Z',
        sourceDevice: 'garmin-fr970'
      }
    },
    bookmarks: [],
    devices: []
  };
}

function loadStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Error loading store, creating fresh:', e.message);
  }
  return {
    accounts: { 'demo-edu-970': createDefaultAccount() },
    pairingCodes: {},
    deviceTokens: {}
  };
}

const store = loadStore();
function saveStore() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf8');
}

function getAccount(syncKey) {
  const key = (syncKey || 'demo-edu-970').trim();
  if (!store.accounts[key]) {
    store.accounts[key] = createDefaultAccount();
    saveStore();
  }
  return { key, account: store.accounts[key] };
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Device-Token'
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 5 * 1024 * 1024) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

function applyCompletionRules(account, episodeId) {
  for (const pl of account.playlists) {
    if (pl.autoRemoveCompleted !== false) {
      const before = pl.episodeIds.length;
      pl.episodeIds = pl.episodeIds.filter(id => id !== episodeId);
      if (pl.episodeIds.length !== before) {
        pl.revision = (pl.revision || 1) + 1;
      }
    }
  }
  account.upNextQueue = (account.upNextQueue || []).filter(id => id !== episodeId);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 200, { ok: true });

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const authHeader = req.headers['authorization'] || '';
  const syncKey = authHeader.replace(/^Bearer\s+/i, '') || url.searchParams.get('syncKey') || 'demo-edu-970';

  try {
    if (req.method === 'GET' && url.pathname === '/api/v1/health') {
      return sendJson(res, 200, { ok: true, service: 'podcast2-sync', time: new Date().toISOString() });
    }

    if (req.method === 'GET' && url.pathname === '/api/v1/state') {
      const { key, account } = getAccount(syncKey);
      return sendJson(res, 200, { syncKey: key, state: account });
    }

    if (req.method === 'PUT' && url.pathname === '/api/v1/state') {
      const body = await readBody(req);
      const { key, account } = getAccount(syncKey);
      if (body.state) {
        store.accounts[key] = {
          ...account,
          ...body.state,
          revision: (account.revision || 1) + 1,
          updatedAt: new Date().toISOString()
        };
        saveStore();
      }
      return sendJson(res, 200, { ok: true, syncKey: key, state: store.accounts[key] });
    }

    if (req.method === 'POST' && url.pathname === '/api/v1/ops') {
      const body = await readBody(req);
      const { account } = getAccount(syncKey);
      const ops = Array.isArray(body.ops) ? body.ops : [body];

      for (const op of ops) {
        if (op.opId && account.appliedOps.includes(op.opId)) continue;
        if (op.opId) {
          account.appliedOps.push(op.opId);
          if (account.appliedOps.length > 300) account.appliedOps.shift();
        }

        if (op.type === 'PROGRESS_UPDATE') {
          const prev = account.episodeStates[op.episodeId] || {};
          const isStaleAuto = !op.manual && prev.manualOverrideAt && new Date(op.timestamp || 0) < new Date(prev.manualOverrideAt);
          if (!isStaleAuto) {
            const completed = Boolean(op.completed);
            account.episodeStates[op.episodeId] = {
              ...prev,
              positionSec: completed ? 0 : Math.max(0, Number(op.positionSec || 0)),
              durationSec: Number(op.durationSec || prev.durationSec || 0),
              completed,
              manualOverrideAt: op.manual ? new Date().toISOString() : prev.manualOverrideAt,
              updatedAt: new Date().toISOString(),
              sourceDevice: op.sourceDevice || 'unknown'
            };
            if (completed) applyCompletionRules(account, op.episodeId);
          }
        } else if (op.type === 'PLAYLIST_REORDER' && op.playlistId) {
          const pl = account.playlists.find(p => p.id === op.playlistId);
          if (pl && Array.isArray(op.episodeIds)) {
            pl.episodeIds = op.episodeIds;
            pl.revision = (pl.revision || 1) + 1;
          }
        }
      }
      account.revision = (account.revision || 1) + 1;
      account.updatedAt = new Date().toISOString();
      saveStore();
      return sendJson(res, 200, { ok: true, state: account });
    }

    // Garmin 6-digit temporary code pairing
    if (req.method === 'POST' && url.pathname === '/api/v1/garmin/pair/request') {
      const body = await readBody(req);
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const deviceToken = crypto.randomBytes(16).toString('hex');
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      store.pairingCodes[code] = {
        code,
        deviceToken,
        model: body.model || 'Garmin Forerunner 970',
        expiresAt,
        linkedSyncKey: null
      };
      saveStore();
      return sendJson(res, 200, { code, deviceToken, expiresAt });
    }

    if (req.method === 'POST' && url.pathname === '/api/v1/garmin/pair/confirm') {
      const body = await readBody(req);
      const cleanCode = String(body.code || '').replace(/\D/g, '');
      const { key, account } = getAccount(syncKey);
      const entry = store.pairingCodes[cleanCode];

      const deviceId = 'garmin-' + (cleanCode || crypto.randomBytes(3).toString('hex'));
      const token = entry ? entry.deviceToken : ('tok-' + cleanCode);
      const deviceRecord = {
        id: deviceId,
        name: body.name || (entry ? entry.model : 'Garmin Forerunner 970'),
        model: 'fr970',
        pairedCode: cleanCode,
        pairedAt: new Date().toISOString(),
        lastSyncAt: new Date().toISOString(),
        selectedPlaylists: body.selectedPlaylists || ['pl-correr'],
        maxEpisodes: Number(body.maxEpisodes || 12)
      };

      account.devices = account.devices.filter(d => d.pairedCode !== cleanCode);
      account.devices.push(deviceRecord);
      store.deviceTokens[token] = { syncKey: key, deviceId };
      if (entry) entry.linkedSyncKey = key;
      saveStore();
      return sendJson(res, 200, { ok: true, device: deviceRecord, state: account });
    }

    if (req.method === 'GET' && url.pathname === '/api/v1/garmin/sync') {
      const devToken = req.headers['x-device-token'] || url.searchParams.get('deviceToken') || '';
      const resolvedKey = store.deviceTokens[devToken]?.syncKey || syncKey;
      const { account } = getAccount(resolvedKey);

      const selectedPlaylists = account.playlists.filter(p => p.sendToGarmin);
      const uniqueAudioMap = {};
      const playlistsOut = selectedPlaylists.map(pl => {
        const limit = Number(pl.garminMaxEpisodes || 12);
        const ids = pl.episodeIds
          .filter(id => !(account.episodeStates[id]?.completed))
          .slice(0, limit);
        for (const id of ids) {
          const ep = account.episodes.find(e => e.id === id);
          if (ep) {
            uniqueAudioMap[id] = {
              id: ep.id,
              title: ep.title,
              podcast: ep.podcastTitle || '',
              durationSec: ep.durationSec || 0,
              audioUrl: ep.audioUrl,
              resumeSec: account.episodeStates[id]?.positionSec || 0
            };
          }
        }
        return {
          id: pl.id,
          name: pl.name,
          revision: pl.revision,
          maxEpisodes: limit,
          episodeIds: ids
        };
      });

      // Single episodes explicitly marked for Garmin
      for (const [epId, st] of Object.entries(account.episodeStates || {})) {
        if (st.singleSendToGarmin && !st.completed && !uniqueAudioMap[epId]) {
          const ep = account.episodes.find(e => e.id === epId);
          if (ep) {
            uniqueAudioMap[epId] = {
              id: ep.id,
              title: ep.title,
              podcast: ep.podcastTitle || '',
              durationSec: ep.durationSec || 0,
              audioUrl: ep.audioUrl,
              resumeSec: st.positionSec || 0
            };
          }
        }
      }

      return sendJson(res, 200, {
        ok: true,
        revision: account.revision,
        autoRemoveCompleted: true,
        playlists: playlistsOut,
        episodes: Object.values(uniqueAudioMap)
      });
    }

    if (req.method === 'POST' && url.pathname === '/api/v1/garmin/report') {
      const body = await readBody(req);
      const devToken = req.headers['x-device-token'] || body.deviceToken || '';
      const resolvedKey = store.deviceTokens[devToken]?.syncKey || syncKey;
      const { account } = getAccount(resolvedKey);

      for (const rep of (body.reports || [])) {
        const prev = account.episodeStates[rep.episodeId] || {};
        const completed = Boolean(rep.completed);
        account.episodeStates[rep.episodeId] = {
          ...prev,
          positionSec: completed ? 0 : Number(rep.positionSec || 0),
          completed,
          updatedAt: new Date().toISOString(),
          sourceDevice: 'garmin-fr970'
        };
        if (completed) applyCompletionRules(account, rep.episodeId);
      }
      account.revision = (account.revision || 1) + 1;
      account.updatedAt = new Date().toISOString();
      saveStore();
      return sendJson(res, 200, { ok: true, revision: account.revision });
    }

    if (req.method === 'DELETE' && url.pathname.startsWith('/api/v1/devices/')) {
      const devId = decodeURIComponent(url.pathname.split('/').pop());
      const { account } = getAccount(syncKey);
      account.devices = account.devices.filter(d => d.id !== devId);
      saveStore();
      return sendJson(res, 200, { ok: true, devices: account.devices });
    }

    if (req.method === 'GET' && url.pathname === '/api/v1/rss') {
      const feedUrl = url.searchParams.get('url');
      if (!feedUrl) return sendJson(res, 400, { error: 'Missing url parameter' });
      const resp = await fetch(feedUrl, { redirect: 'follow', headers: { 'User-Agent': 'Podcast2Sync/1.0' } });
      const xml = await resp.text();
      res.writeHead(200, {
        'Content-Type': 'application/xml; charset=utf-8',
        'Access-Control-Allow-Origin': '*'
      });
      return res.end(xml);
    }

    return sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    return sendJson(res, 500, { error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`Podcast 2 Sync Server running on http://localhost:${PORT}`);
});
