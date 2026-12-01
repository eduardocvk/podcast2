# Contrato de Sincronización — Podcast 2 (Android ↔ Web ↔ Garmin 970)

## 1. Identificadores y Modelo de Datos

- **Cuenta / Espacio de sincronización (`syncKey`)**: Identificador compartido entre Web, Android y Garmin (vinculado mediante código temporal de 6 dígitos en el reloj).
- **Podcast (`feedId`)**: `sha1(normalizedFeedUrl)` — soporta feeds RSS públicos y feeds privados con token en URL.
- **Episodio (`episodeId`)**: `sha1(feedUrl + "::" + (guid || enclosureUrl))` — garantiza que si un episodio está en varias playlists solo se descargue **una copia física** por dispositivo.
- **Playlist (`playlistId`)**:
  - `id`, `name` (ej. `"Correr"`, `"Viajes"`, `"Pendientes"`), `revision` (entero incremental), `sendToGarmin` (`boolean`), `garminMaxEpisodes` (por defecto `12`), `autoRemoveCompleted` (`true`), `shuffle` (`boolean`), `repeatMode` (`"off" | "all" | "one"`), `smartRule` (opcional, ej. `maxDurationMin: 40, unplayedOnly: true`), `episodeIds` (array ordenado).
- **Estado de escucha (`episodeState[episodeId]`)**:
  - `positionSec`: posición actual en segundos.
  - `durationSec`: duración total.
  - `completed`: `boolean` (al pasar a `true`, si `autoRemoveCompleted` está activo, se retira de la playlist activa y se marca para borrar la descarga local salvo que tenga `protectedDownload = true` en Android).
  - `manualOverrideAt`: timestamp ISO si el usuario marcó/desmarcó manualmente como escuchado (prevalece sobre eventos automáticos atrasados).
  - `updatedAt`: timestamp ISO del último evento.
  - `sourceDevice`: `"android" | "web" | "garmin-fr970"`.

## 2. Endpoints del Servicio (`backend/server.js`)

| Método y Ruta | Uso |
| :--- | :--- |
| `GET /api/v1/health` | Estado del servidor y marca de tiempo |
| `GET /api/v1/state` | Obtiene biblioteca, playlists (con `revision`), progreso, marcadores y dispositivos (`Authorization: Bearer <syncKey>`) |
| `POST /api/v1/ops` | Aplica operaciones idempotentes (`opId`, `baseRevision`) sobre listas, suscripciones y estados de escucha sin duplicar entradas |
| `POST /api/v1/garmin/pair/request` | Llamado por **Podcast 2** en el Garmin 970: devuelve `{ code: "482915", deviceToken, expiresAt }` |
| `POST /api/v1/garmin/pair/confirm` | Llamado desde Web o Android al introducir el código de 6 dígitos del reloj; asocia el `deviceToken` del Garmin 970 a la cuenta |
| `GET /api/v1/garmin/sync` | Llamado por el Garmin 970 por Wi‑Fi (`X-Device-Token`): devuelve únicamente las listas marcadas para el reloj recortadas a `garminMaxEpisodes` (ej. «Correr», máx. 12) con URLs directas de audio HTTPS |
| `POST /api/v1/garmin/report` | Llamado por el Garmin 970 al iniciar/terminar sincronización: sube progreso (`Garmin → Android`), episodios completados (que se quitan de la lista) y estado de almacenamiento |
| `DELETE /api/v1/devices/:deviceId` | Desvincula un reloj Garmin desde la Web o Android |
| `GET /api/v1/rss?url=...` | Proxy/parser RSS con caché y soporte de redirecciones para el cliente Web |

## 3. Modo Cloud Sin Servidor (GitHub Gist Sync)

Para que la aplicación Web publicada en **GitHub Pages** (`https://eduardocvk.github.io/podcast2/`) y la app **Android** sincronicen desde el primer minuto sin depender de un servidor encendido:
- Ambos clientes pueden sincronizar el mismo documento JSON de estado (`podcast2-sync-state.json`) contra un **GitHub Gist privado** (HTTPS `api.github.com/gists/<id>`) o contra el servidor propio `backend/server.js`.
