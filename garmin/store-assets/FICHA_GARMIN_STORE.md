# Kit de Subida a Garmin Connect IQ Developer Store — **Podcast 2**

> **Nota importante:** Esta app tiene un UUID completamente nuevo (`b74c9a12-6e40-4d89-9e3c-2f85c4709702`), por lo que **no modifica ni sobrescribe** tu ficha anterior (`d3dd7bef-c29a-436b-8f83-a84e23a9d56f`).

---

## 1. Archivos Listos para Subir

- **Paquete Connect IQ Store (`.iq`):** `releases/Podcast2.iq` (también en `garmin/bin/Podcast2.iq`)
- **Binario directo USB para pruebas inmediatas en tu Forerunner 970 (`.prg`):** `releases/Podcast2-fr970.prg` (puedes copiarlo por cable a la carpeta `GARMIN/APPS/` del reloj sin esperar aprobación de Garmin)
- **Imagen de portada (`500×500 PNG`, < 150 KB):** `garmin/store-assets/cover-500x500.png`
- **Capturas de pantalla Forerunner 970 (`454×454 PNG`, < 150 KB):**
  1. `garmin/store-assets/screenshot-1-home-fr970.png` (Vista principal lista «Correr» 8/12)
  2. `garmin/store-assets/screenshot-2-menu-fr970.png` (Menú rápido estilo Playrun)
  3. `garmin/store-assets/screenshot-3-pairing-fr970.png` (Código temporal de 6 dígitos)

---

## 2. Campos del Formulario en Garmin Developer (`Submit an App`)

- **App Name (Título):** `Podcast 2`
- **App Category (Categoría):** `Music & More` (Música y más)
- **Version:** `1.0.0`
- **Beta App (Recomendado para probar al instante sin revisión de días):** Marca la casilla **«Beta App»** si quieres instalarla en tu Forerunner 970 desde Connect IQ al minuto de subirla.
- **Privacy Policy URL (Obligatoria por usar Wi‑Fi / `Communications`):**
  `https://eduardocvk.github.io/podcast2/privacy.html`
- **Website / Support URL:**
  `https://eduardocvk.github.io/podcast2/`

### Descripción (Español)
```text
Podcast 2 es un proveedor de audio y reproductor de podcasts sincronizado para relojes Garmin con música (optimizado para Forerunner 970), conectado con la app de Android y el panel Web.

Características principales:
- Sincronización de múltiples playlists (como «Correr», hasta 12 episodios configurables) con el orden exacto elegido en tu móvil o PC.
- Vinculación rápida mediante código temporal de 6 dígitos.
- Descarga directa de episodios por Wi-Fi para salir a entrenar sin teléfono y escuchar con auriculares Bluetooth desde el reproductor nativo de Garmin.
- Controles durante la actividad (-15 s, +30 s, pausa, siguiente/anterior, aleatorio y repetición).
- Retorno automático de progreso al sincronizar (Garmin -> Android/Web) y limpieza automática del archivo descargado al completar el episodio para liberar espacio en el reloj.
```

### Description (English)
```text
Podcast 2 is a synced podcast audio content provider for Garmin Music watches (optimized for Forerunner 970), seamlessly connected with the companion Android app and Web dashboard.

Key features:
- Sync multiple ordered playlists (e.g., "Running", configurable max episodes) across Android, Web, and Garmin.
- Quick 6-digit temporary code account pairing.
- Direct Wi-Fi episode downloads for phone-free offline listening via Garmin's native music player during activities.
- Activity-friendly controls (-15s / +30s skip, play/pause, next/previous, shuffle, repeat).
- Automatic playback progress reporting back to Android/Web and automatic cleanup of completed episodes to keep watch storage free.
```

### What's New (Novedades v1.0.0)
```text
Versión inicial 1.0.0: Soporte para Garmin Forerunner 970 y relojes Garmin Music compatibles, sincronización Wi-Fi de playlists (hasta 12 episodios por defecto), vinculación por código de 6 dígitos, controles de salto -15s/+30s y liberación automática de episodios completados.
```
