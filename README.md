# 🎧 Podcast 2 — Ecosistema Sincronizado (Android + Garmin Forerunner 970 + Web)

Reproductor y gestor de podcasts sincronizado entre **Android** (inspirado en *Podcast Addict* simplificado), **Garmin Forerunner 970** (inspirado en *Playrun*, integrado en el reproductor nativo de música de Garmin) y **Aplicación Web** publicada en GitHub Pages.

- 🌐 **Aplicación Web en vivo (GitHub Pages):** [https://eduardocvk.github.io/podcast2/](https://eduardocvk.github.io/podcast2/)
- 📐 **Estudio de Mockups Editables y Checklist Interactivo:** [https://eduardocvk.github.io/podcast2/studio.html](https://eduardocvk.github.io/podcast2/studio.html)
- 🔒 **Política de Privacidad (para Garmin Connect IQ Store):** [https://eduardocvk.github.io/podcast2/privacy.html](https://eduardocvk.github.io/podcast2/privacy.html)

---

## 📦 Paquetes Compilados Listos para Probar (`releases/`)

| Plataforma | Archivo | Uso |
| :--- | :--- | :--- |
| **Android (APK)** | [`releases/Podcast2-Android-v1.0.apk`](releases/Podcast2-Android-v1.0.apk) | Copiar al móvil e instalar directamente |
| **Garmin Store (`.iq`)** | [`releases/Podcast2.iq`](releases/Podcast2.iq) | Subir a nueva ficha **Podcast 2** en Garmin Developer Dashboard |
| **Garmin USB (`.prg`)** | [`releases/Podcast2-fr970.prg`](releases/Podcast2-fr970.prg) | Sideload directo por cable USB en `GARMIN/APPS/` del Forerunner 970 |
| **Kit Garmin Store** | [`garmin/store-assets/`](garmin/store-assets/FICHA_GARMIN_STORE.md) | Portada `500×500`, 3 capturas `454×454` y textos listos para la tienda |

---

## 🗂 Estructura del Monorepo

- **`web/`**: Aplicación Web adaptable con gestión de múltiples playlists (*drag & drop*), buscador en catálogo Apple Podcasts, alta de feeds RSS públicos/privados, **importación y exportación OPML** (compatible con *Podcast Addict*), reproductor web con **velocidad variable (`0.75×`–`2.5×`)**, capítulos, marcadores con notas, transcripciones, vinculación de Garmin 970 por código de 6 dígitos y sincronización Cloud (Backend propio o GitHub Gist).
- **`android/`**: App nativa en **Kotlin + Jetpack Compose + AndroidX Media3 (`ExoPlayer` + `MediaSessionService`)** con reproducción en segundo plano, controles en pantalla bloqueada y auriculares, mezcla de episodios RSS con archivos/carpetas locales del móvil, velocidad variable, OPML, protección de descargas con candado (`🔒`), soporte para tarjeta SD externa y descriptor para Android Auto.
- **`garmin/`**: Proveedor de audio en **Monkey C (`AudioContentProviderApp`)** para **Garmin Forerunner 970 (`fr970`)** y 23 relojes Garmin Music adicionales. Incluye pantalla AMOLED redonda estilo *Playrun*, vinculación por código de 6 dígitos, descarga directa de episodios por Wi‑Fi (máx. 12 episodios por defecto en «Correr»), controles `-15s`/`+30s` en carrera, reporte de posición `Garmin → Android` y borrado automático al completar un episodio.
- **`backend/`**: Servicio HTTP/HTTPS en Node.js (`node backend/server.js`, sin dependencias externas) que gestiona revisiones de listas, códigos temporales de emparejamiento Garmin y proxy RSS.
- **`docs/`**: Contrato técnico de sincronización ([`docs/sync-contract.md`](docs/sync-contract.md)).
