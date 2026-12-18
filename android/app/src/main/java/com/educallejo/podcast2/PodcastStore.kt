package com.educallejo.podcast2

import android.content.Context
import android.os.Environment
import android.util.Xml
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import org.xmlpull.v1.XmlPullParser
import java.io.File
import java.io.InputStream
import java.io.StringReader
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

data class ChapterItem(val title: String, val startSec: Int)
data class BookmarkItem(val id: String, val episodeId: String, val positionSec: Int, val note: String)

data class SubscriptionItem(
    val id: String,
    val title: String,
    val author: String,
    val feedUrl: String,
    val tags: List<String> = listOf("General"),
    val isPrivate: Boolean = false,
    val customSpeed: Float? = null,
    val lastEpisodeAt: String = "2026-12-01"
)

data class EpisodeItem(
    val id: String,
    val podcastId: String,
    val podcastTitle: String,
    val title: String,
    val pubDate: String,
    val durationSec: Int,
    val audioUrl: String,
    val isLocalUri: Boolean = false,
    val chapters: List<ChapterItem> = emptyList(),
    val transcript: String = ""
)

data class EpisodeProgress(
    val positionSec: Int = 0,
    val durationSec: Int = 0,
    val completed: Boolean = false,
    val protectedDownload: Boolean = false,
    val singleSendToGarmin: Boolean = false,
    val localFilePath: String? = null,
    val sourceDevice: String = "android"
)

data class PlaylistModel(
    val id: String,
    val name: String,
    val revision: Int = 1,
    val sendToGarmin: Boolean = false,
    val garminMaxEpisodes: Int = 12,
    val autoRemoveCompleted: Boolean = true,
    val episodeIds: List<String> = emptyList()
)

data class GarminDeviceModel(
    val id: String,
    val name: String,
    val pairedCode: String,
    val lastSyncAt: String,
    val maxEpisodes: Int = 12
)

const val DEFAULT_CLOUD_SYNC_URL = "https://script.google.com/macros/s/AKfycbweddy3UdaRMTtlG4gxtBGMGd43-OIdZN7S-H2DsF5G6M_SWNcTKnwWzWGpDX9gYqL_Mg/exec"

data class AppStateModel(
    val syncKey: String = "970454",
    val backendUrl: String = DEFAULT_CLOUD_SYNC_URL,
    val gistId: String = "",
    val githubToken: String = "",
    val defaultSpeed: Float = 1.0f,
    val useExternalSdStorage: Boolean = false,
    val librarySort: String = "recent",
    val subscriptions: List<SubscriptionItem> = defaultSubscriptions(),
    val episodes: List<EpisodeItem> = defaultEpisodes(),
    val playlists: List<PlaylistModel> = defaultPlaylists(),
    val episodeStates: Map<String, EpisodeProgress> = defaultStates(),
    val bookmarks: List<BookmarkItem> = emptyList(),
    val devices: List<GarminDeviceModel> = listOf(
        GarminDeviceModel("garmin-fr970", "Garmin Forerunner 970", "970454", "2026-12-01 16:10", 12)
    )
)

fun defaultSubscriptions() = listOf(
    SubscriptionItem(
        id = "pod-contracronica",
        title = "La ContraCrónica",
        author = "Fernando Díaz Villanueva",
        feedUrl = "https://feeds.ivoox.com/feed_fg_f1298862_filtro_1.xml",
        tags = listOf("Historia", "Actualidad"),
        lastEpisodeAt = "2026-11-30"
    ),
    SubscriptionItem(
        id = "pod-entiendetumente",
        title = "Entiende Tu Mente",
        author = "Molo Cebrián",
        feedUrl = "https://feeds.megaphone.fm/entiendetumente",
        tags = listOf("Psicología", "Correr"),
        lastEpisodeAt = "2026-11-29"
    ),
    SubscriptionItem(
        id = "pod-despejalax",
        title = "Despeja la X",
        author = "Xataka",
        feedUrl = "https://feeds.webedia.es/despeja-la-x",
        tags = listOf("Tecnología"),
        lastEpisodeAt = "2026-11-28"
    )
)

fun defaultEpisodes() = listOf(
    EpisodeItem(
        id = "ep-running-focus-01",
        podcastId = "pod-entiendetumente",
        podcastTitle = "Entiende Tu Mente",
        title = "Cómo mantener el foco mental en tiradas largas",
        pubDate = "2026-11-29",
        durationSec = 1260,
        audioUrl = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        chapters = listOf(
            ChapterItem("Introducción", 0),
            ChapterItem("El diálogo interno en el km 10", 240),
            ChapterItem("Tres anclas prácticas", 780)
        ),
        transcript = "[00:00] Episodio pensado para tus tiradas corriendo.\n[04:00] Estrategias cuando aparece la fatiga mental.\n[13:00] Respiración, cadencia y bloques cortos."
    ),
    EpisodeItem(
        id = "ep-historia-maraton-02",
        podcastId = "pod-contracronica",
        podcastTitle = "La ContraCrónica",
        title = "De Filípides a los relojes GPS modernos",
        pubDate = "2026-11-30",
        durationSec = 2140,
        audioUrl = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        chapters = listOf(
            ChapterItem("La llanura de Maratón", 0),
            ChapterItem("Londres 1908: 42.195 m", 690),
            ChapterItem("El GPS en la muñeca", 1520)
        ),
        transcript = "[00:00] La historia completa de la distancia de Maratón.\n[11:30] Cómo Londres 1908 fijó los 42.195 metros actuales."
    ),
    EpisodeItem(
        id = "ep-ia-audio-03",
        podcastId = "pod-despejalax",
        podcastTitle = "Despeja la X",
        title = "El futuro del audio offline en wearables deportivos",
        pubDate = "2026-11-28",
        durationSec = 1680,
        audioUrl = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        chapters = listOf(
            ChapterItem("Correr sin teléfono", 0),
            ChapterItem("Sincronización Wi-Fi inteligente", 540)
        ),
        transcript = "[00:00] Salir a entrenar únicamente con el reloj y auriculares Bluetooth."
    )
)

fun defaultPlaylists() = listOf(
    PlaylistModel(
        id = "pl-correr",
        name = "Correr",
        revision = 1,
        sendToGarmin = true,
        garminMaxEpisodes = 12,
        autoRemoveCompleted = true,
        episodeIds = listOf("ep-running-focus-01", "ep-historia-maraton-02", "ep-ia-audio-03")
    ),
    PlaylistModel(
        id = "pl-viajes",
        name = "Viajes",
        revision = 1,
        sendToGarmin = false,
        garminMaxEpisodes = 8,
        autoRemoveCompleted = true,
        episodeIds = listOf("ep-historia-maraton-02")
    ),
    PlaylistModel(
        id = "pl-pendientes",
        name = "Pendientes",
        revision = 1,
        sendToGarmin = false,
        garminMaxEpisodes = 10,
        autoRemoveCompleted = true,
        episodeIds = listOf("ep-ia-audio-03")
    )
)

fun defaultStates() = mapOf(
    "ep-running-focus-01" to EpisodeProgress(
        positionSec = 320,
        durationSec = 1260,
        completed = false,
        singleSendToGarmin = true,
        sourceDevice = "garmin-fr970"
    )
)

object PodcastRepository {
    private const val PREFS = "podcast2_prefs"
    private const val KEY_JSON = "state_json_v1"

    fun save(context: Context, state: AppStateModel) {
        val root = toJson(state)
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_JSON, root.toString())
            .apply()
    }

    fun load(context: Context): AppStateModel {
        val raw = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY_JSON, null)
            ?: return AppStateModel()
        return try {
            fromJson(JSONObject(raw))
        } catch (_: Exception) {
            AppStateModel()
        }
    }

    fun toJson(s: AppStateModel): JSONObject {
        val o = JSONObject()
        o.put("syncKey", s.syncKey)
        o.put("backendUrl", s.backendUrl)
        o.put("gistId", s.gistId)
        o.put("githubToken", s.githubToken)
        o.put("defaultSpeed", s.defaultSpeed.toDouble())
        o.put("useExternalSdStorage", s.useExternalSdStorage)
        o.put("librarySort", s.librarySort)

        val subsArr = JSONArray()
        s.subscriptions.forEach { sub ->
            subsArr.put(JSONObject().apply {
                put("id", sub.id)
                put("title", sub.title)
                put("author", sub.author)
                put("feedUrl", sub.feedUrl)
                put("tags", JSONArray(sub.tags))
                put("isPrivate", sub.isPrivate)
                if (sub.customSpeed != null) put("customSpeed", sub.customSpeed.toDouble())
                put("lastEpisodeAt", sub.lastEpisodeAt)
            })
        }
        o.put("subscriptions", subsArr)

        val epsArr = JSONArray()
        s.episodes.forEach { ep ->
            epsArr.put(JSONObject().apply {
                put("id", ep.id)
                put("podcastId", ep.podcastId)
                put("podcastTitle", ep.podcastTitle)
                put("title", ep.title)
                put("pubDate", ep.pubDate)
                put("durationSec", ep.durationSec)
                put("audioUrl", ep.audioUrl)
                put("isLocalUri", ep.isLocalUri)
                put("transcript", ep.transcript)
                val chArr = JSONArray()
                ep.chapters.forEach { ch ->
                    chArr.put(JSONObject().put("title", ch.title).put("startSec", ch.startSec))
                }
                put("chapters", chArr)
            })
        }
        o.put("episodes", epsArr)

        val plArr = JSONArray()
        s.playlists.forEach { pl ->
            plArr.put(JSONObject().apply {
                put("id", pl.id)
                put("name", pl.name)
                put("revision", pl.revision)
                put("sendToGarmin", pl.sendToGarmin)
                put("garminMaxEpisodes", pl.garminMaxEpisodes)
                put("autoRemoveCompleted", pl.autoRemoveCompleted)
                put("episodeIds", JSONArray(pl.episodeIds))
            })
        }
        o.put("playlists", plArr)

        val stObj = JSONObject()
        s.episodeStates.forEach { (k, v) ->
            stObj.put(k, JSONObject().apply {
                put("positionSec", v.positionSec)
                put("durationSec", v.durationSec)
                put("completed", v.completed)
                put("protectedDownload", v.protectedDownload)
                put("singleSendToGarmin", v.singleSendToGarmin)
                if (v.localFilePath != null) put("localFilePath", v.localFilePath)
                put("sourceDevice", v.sourceDevice)
            })
        }
        o.put("episodeStates", stObj)

        val bmArr = JSONArray()
        s.bookmarks.forEach { bm ->
            bmArr.put(JSONObject().put("id", bm.id).put("episodeId", bm.episodeId).put("positionSec", bm.positionSec).put("note", bm.note))
        }
        o.put("bookmarks", bmArr)

        val devArr = JSONArray()
        s.devices.forEach { d ->
            devArr.put(JSONObject().put("id", d.id).put("name", d.name).put("pairedCode", d.pairedCode).put("lastSyncAt", d.lastSyncAt).put("maxEpisodes", d.maxEpisodes))
        }
        o.put("devices", devArr)
        return o
    }

    fun fromJson(o: JSONObject): AppStateModel {
        val subs = mutableListOf<SubscriptionItem>()
        val subsArr = o.optJSONArray("subscriptions") ?: JSONArray()
        for (i in 0 until subsArr.length()) {
            val it = subsArr.getJSONObject(i)
            val tagsJson = it.optJSONArray("tags") ?: JSONArray()
            val tags = (0 until tagsJson.length()).map { idx -> tagsJson.getString(idx) }
            subs.add(
                SubscriptionItem(
                    id = it.optString("id"),
                    title = it.optString("title"),
                    author = it.optString("author"),
                    feedUrl = it.optString("feedUrl"),
                    tags = if (tags.isEmpty()) listOf("General") else tags,
                    isPrivate = it.optBoolean("isPrivate", false),
                    customSpeed = if (it.has("customSpeed")) it.optDouble("customSpeed", 1.0).toFloat() else null,
                    lastEpisodeAt = it.optString("lastEpisodeAt", "2026-12-01")
                )
            )
        }

        val eps = mutableListOf<EpisodeItem>()
        val epsArr = o.optJSONArray("episodes") ?: JSONArray()
        for (i in 0 until epsArr.length()) {
            val it = epsArr.getJSONObject(i)
            val chArr = it.optJSONArray("chapters") ?: JSONArray()
            val chapters = (0 until chArr.length()).map { idx ->
                val c = chArr.getJSONObject(idx)
                ChapterItem(c.optString("title"), c.optInt("startSec", 0))
            }
            eps.add(
                EpisodeItem(
                    id = it.optString("id"),
                    podcastId = it.optString("podcastId"),
                    podcastTitle = it.optString("podcastTitle"),
                    title = it.optString("title"),
                    pubDate = it.optString("pubDate"),
                    durationSec = it.optInt("durationSec", 1800),
                    audioUrl = it.optString("audioUrl"),
                    isLocalUri = it.optBoolean("isLocalUri", false),
                    chapters = chapters,
                    transcript = it.optString("transcript", "")
                )
            )
        }

        val pls = mutableListOf<PlaylistModel>()
        val plArr = o.optJSONArray("playlists") ?: JSONArray()
        for (i in 0 until plArr.length()) {
            val it = plArr.getJSONObject(i)
            val idArr = it.optJSONArray("episodeIds") ?: JSONArray()
            val ids = (0 until idArr.length()).map { idx -> idArr.getString(idx) }
            pls.add(
                PlaylistModel(
                    id = it.optString("id"),
                    name = it.optString("name"),
                    revision = it.optInt("revision", 1),
                    sendToGarmin = it.optBoolean("sendToGarmin", false),
                    garminMaxEpisodes = it.optInt("garminMaxEpisodes", 12),
                    autoRemoveCompleted = it.optBoolean("autoRemoveCompleted", true),
                    episodeIds = ids
                )
            )
        }

        val states = mutableMapOf<String, EpisodeProgress>()
        val stObj = o.optJSONObject("episodeStates") ?: JSONObject()
        stObj.keys().forEach { k ->
            val it = stObj.getJSONObject(k)
            states[k] = EpisodeProgress(
                positionSec = it.optInt("positionSec", 0),
                durationSec = it.optInt("durationSec", 0),
                completed = it.optBoolean("completed", false),
                protectedDownload = it.optBoolean("protectedDownload", false),
                singleSendToGarmin = it.optBoolean("singleSendToGarmin", false),
                localFilePath = it.optString("localFilePath").takeIf { p -> p.isNotEmpty() },
                sourceDevice = it.optString("sourceDevice", "android")
            )
        }

        val bms = mutableListOf<BookmarkItem>()
        val bmArr = o.optJSONArray("bookmarks") ?: JSONArray()
        for (i in 0 until bmArr.length()) {
            val it = bmArr.getJSONObject(i)
            bms.add(BookmarkItem(it.optString("id"), it.optString("episodeId"), it.optInt("positionSec"), it.optString("note")))
        }

        val devs = mutableListOf<GarminDeviceModel>()
        val devArr = o.optJSONArray("devices") ?: JSONArray()
        for (i in 0 until devArr.length()) {
            val it = devArr.getJSONObject(i)
            devs.add(GarminDeviceModel(it.optString("id"), it.optString("name"), it.optString("pairedCode"), it.optString("lastSyncAt"), it.optInt("maxEpisodes", 12)))
        }

        val rawKey = o.optString("syncKey", "970454")
        val migratedKey = if (rawKey.isBlank() || rawKey == "demo-edu-970") "970454" else rawKey
        val rawUrl = o.optString("backendUrl", DEFAULT_CLOUD_SYNC_URL)
        val migratedUrl = if (rawUrl.isBlank() || rawUrl.contains("10.0.2.2") || rawUrl.contains("localhost")) DEFAULT_CLOUD_SYNC_URL else rawUrl

        return AppStateModel(
            syncKey = migratedKey,
            backendUrl = migratedUrl,
            gistId = o.optString("gistId", ""),
            githubToken = o.optString("githubToken", ""),
            defaultSpeed = o.optDouble("defaultSpeed", 1.0).toFloat(),
            useExternalSdStorage = o.optBoolean("useExternalSdStorage", false),
            librarySort = o.optString("librarySort", "recent"),
            subscriptions = if (subs.isEmpty()) defaultSubscriptions() else subs,
            episodes = if (eps.isEmpty()) defaultEpisodes() else eps,
            playlists = if (pls.isEmpty()) defaultPlaylists() else pls,
            episodeStates = states,
            bookmarks = bms,
            devices = devs
        )
    }

    /** Storage root supporting Internal vs External / SD Card */
    fun resolveAudioStorageDir(context: Context, preferSdCard: Boolean): File {
        val dirs = context.getExternalFilesDirs(Environment.DIRECTORY_PODCASTS).filterNotNull()
        val chosen = if (preferSdCard && dirs.size > 1) dirs.last() else (dirs.firstOrNull() ?: context.filesDir)
        if (!chosen.exists()) chosen.mkdirs()
        return chosen
    }

    suspend fun downloadEpisodeMp3(context: Context, ep: EpisodeItem, preferSdCard: Boolean): String? = withContext(Dispatchers.IO) {
        try {
            val dir = resolveAudioStorageDir(context, preferSdCard)
            val outFile = File(dir, "${ep.id}.mp3")
            if (outFile.exists() && outFile.length() > 1024) return@withContext outFile.absolutePath

            val conn = (URL(ep.audioUrl).openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = true
                connectTimeout = 15_000
                readTimeout = 30_000
                setRequestProperty("User-Agent", "Podcast2-Android/1.0")
            }
            conn.inputStream.use { input ->
                outFile.outputStream().use { output -> input.copyTo(output) }
            }
            outFile.absolutePath
        } catch (_: Exception) {
            null
        }
    }

    suspend fun searchCatalogItunes(query: String): List<SubscriptionItem> = withContext(Dispatchers.IO) {
        val results = mutableListOf<SubscriptionItem>()
        try {
            val url = "https://itunes.apple.com/search?media=podcast&country=ES&limit=12&term=" + URLEncoder.encode(query, "UTF-8")
            val jsonText = URL(url).readText()
            val arr = JSONObject(jsonText).optJSONArray("results") ?: JSONArray()
            for (i in 0 until arr.length()) {
                val it = arr.getJSONObject(i)
                val feed = it.optString("feedUrl")
                if (feed.isNotBlank()) {
                    results.add(
                        SubscriptionItem(
                            id = "pod-" + feed.hashCode().toUInt().toString(16),
                            title = it.optString("collectionName", "Podcast"),
                            author = it.optString("artistName", ""),
                            feedUrl = feed,
                            tags = listOf(it.optString("primaryGenreName", "Podcast"))
                        )
                    )
                }
            }
        } catch (_: Exception) {}
        results
    }

    suspend fun fetchRssEpisodes(feedUrl: String, podcastId: String, fallbackTitle: String): Pair<String, List<EpisodeItem>> = withContext(Dispatchers.IO) {
        val list = mutableListOf<EpisodeItem>()
        var channelTitle = fallbackTitle
        try {
            val conn = (URL(feedUrl).openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = true
                connectTimeout = 12_000
                readTimeout = 15_000
                setRequestProperty("User-Agent", "Podcast2-Android/1.0")
            }
            val xml = conn.inputStream.bufferedReader().readText()
            val parser = Xml.newPullParser()
            parser.setInput(StringReader(xml))

            var insideItem = false
            var itemTitle = ""
            var itemGuid = ""
            var itemAudio = ""
            var itemPubDate = ""
            var itemDesc = ""
            var event = parser.eventType
            while (event != XmlPullParser.END_DOCUMENT && list.size < 12) {
                if (event == XmlPullParser.START_TAG) {
                    when (parser.name.lowercase()) {
                        "item" -> {
                            insideItem = true
                            itemTitle = ""; itemGuid = ""; itemAudio = ""; itemPubDate = ""; itemDesc = ""
                        }
                        "title" -> {
                            val txt = parser.nextText().trim()
                            if (insideItem) itemTitle = txt else if (channelTitle.isBlank() || channelTitle == feedUrl) channelTitle = txt
                        }
                        "guid" -> if (insideItem) itemGuid = parser.nextText().trim()
                        "pubdate" -> if (insideItem) itemPubDate = parser.nextText().trim().take(16)
                        "description" -> if (insideItem) itemDesc = parser.nextText().replace(Regex("<[^>]+>"), " ").trim().take(700)
                        "enclosure" -> if (insideItem) {
                            itemAudio = parser.getAttributeValue(null, "url") ?: ""
                        }
                    }
                } else if (event == XmlPullParser.END_TAG && parser.name.lowercase() == "item") {
                    insideItem = false
                    if (itemAudio.isNotBlank()) {
                        val idKey = (itemGuid.ifBlank { itemAudio }).hashCode().toUInt().toString(16)
                        list.add(
                            EpisodeItem(
                                id = "ep-$idKey",
                                podcastId = podcastId,
                                podcastTitle = channelTitle,
                                title = itemTitle.ifBlank { "Episodio" },
                                pubDate = itemPubDate,
                                durationSec = 1800,
                                audioUrl = itemAudio,
                                transcript = itemDesc
                            )
                        )
                    }
                }
                event = parser.next()
            }
        } catch (_: Exception) {}
        channelTitle to list
    }

    fun parseOpmlSubscriptions(inputStream: InputStream): List<SubscriptionItem> {
        val found = mutableListOf<SubscriptionItem>()
        try {
            val xml = inputStream.bufferedReader().readText()
            val parser = Xml.newPullParser()
            parser.setInput(StringReader(xml))
            var ev = parser.eventType
            while (ev != XmlPullParser.END_DOCUMENT) {
                if (ev == XmlPullParser.START_TAG && parser.name.equals("outline", ignoreCase = true)) {
                    val xmlUrl = parser.getAttributeValue(null, "xmlUrl")
                        ?: parser.getAttributeValue(null, "xmlurl")
                    val title = parser.getAttributeValue(null, "title")
                        ?: parser.getAttributeValue(null, "text")
                        ?: xmlUrl
                    if (!xmlUrl.isNullOrBlank()) {
                        found.add(
                            SubscriptionItem(
                                id = "pod-" + xmlUrl.hashCode().toUInt().toString(16),
                                title = title ?: "Podcast OPML",
                                author = "Importado OPML",
                                feedUrl = xmlUrl,
                                tags = listOf("OPML")
                            )
                        )
                    }
                }
                ev = parser.next()
            }
        } catch (_: Exception) {}
        return found
    }

    fun buildOpmlXml(subs: List<SubscriptionItem>): String {
        val sb = StringBuilder()
        sb.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<opml version=\"2.0\">\n<head><title>Podcast 2 OPML</title></head>\n<body>\n<outline text=\"Podcasts\">\n")
        subs.forEach { s ->
            val safeTitle = s.title.replace("\"", "&quot;").replace("&", "&amp;")
            val safeUrl = s.feedUrl.replace("\"", "&quot;").replace("&", "&amp;")
            sb.append("  <outline type=\"rss\" text=\"$safeTitle\" title=\"$safeTitle\" xmlUrl=\"$safeUrl\" />\n")
        }
        sb.append("</outline>\n</body>\n</opml>")
        return sb.toString()
    }

    suspend fun pullFromCloud(current: AppStateModel): Pair<AppStateModel?, String> = withContext(Dispatchers.IO) {
        val base = current.backendUrl.trim().ifBlank { DEFAULT_CLOUD_SYNC_URL }
        val code = current.syncKey.trim().ifBlank { "970454" }
        try {
            val reqUrl = "$base?action=state&code=${URLEncoder.encode(code, "UTF-8")}&t=${System.currentTimeMillis()}"
            val conn = (URL(reqUrl).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                instanceFollowRedirects = true
                connectTimeout = 10_000
                readTimeout = 12_000
            }
            val respCode = conn.responseCode
            if (respCode in 200..299) {
                val txt = conn.inputStream.bufferedReader().readText()
                val root = JSONObject(txt)
                val stateJson = root.optJSONObject("state") ?: root
                val remote = fromJson(stateJson)
                // Preserve local MP3 download paths and lock protection on this phone
                val mergedStates = remote.episodeStates.toMutableMap()
                current.episodeStates.forEach { (epId, localSt) ->
                    if (localSt.localFilePath != null || localSt.protectedDownload) {
                        val remSt = mergedStates[epId] ?: localSt
                        mergedStates[epId] = remSt.copy(
                            localFilePath = localSt.localFilePath,
                            protectedDownload = localSt.protectedDownload
                        )
                    }
                }
                val finalState = remote.copy(
                    syncKey = code,
                    backendUrl = base,
                    useExternalSdStorage = current.useExternalSdStorage,
                    episodeStates = mergedStates
                )
                return@withContext finalState to "✓ Sincronizado con PC/Reloj (Código $code)"
            }
            null to "Error HTTP $respCode al leer código $code"
        } catch (e: Exception) {
            null to "Sin red al leer código $code (${e.localizedMessage ?: "offline"})"
        }
    }

    suspend fun syncWithCloud(state: AppStateModel): Pair<Boolean, String> = withContext(Dispatchers.IO) {
        val base = state.backendUrl.trim().ifBlank { DEFAULT_CLOUD_SYNC_URL }
        val code = state.syncKey.trim().ifBlank { "970454" }
        try {
            val postUrl = if (base.contains("script.google.com")) {
                "$base?code=${URLEncoder.encode(code, "UTF-8")}"
            } else {
                "${base.trimEnd('/')}/api/v1/state"
            }
            val conn = (URL(postUrl).openConnection() as HttpURLConnection).apply {
                requestMethod = if (base.contains("script.google.com")) "POST" else "PUT"
                instanceFollowRedirects = false
                doOutput = true
                connectTimeout = 10_000
                readTimeout = 12_000
                setRequestProperty("Content-Type", "text/plain;charset=utf-8")
            }
            val body = JSONObject().put("code", code).put("state", toJson(state)).toString()
            conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val rc = conn.responseCode
            if (rc in 200..299 || rc in 301..303 || rc == 307 || rc == 308) {
                val loc = conn.getHeaderField("Location")
                if (!loc.isNullOrBlank()) {
                    try { URL(loc).readText() } catch (_: Exception) {}
                }
                return@withContext true to "✓ Subido a la nube (Código $code · listo para PC y Garmin)"
            }
            false to "Respuesta servidor $rc ($code)"
        } catch (e: Exception) {
            false to "Guardado local (${e.localizedMessage ?: "sin red"})"
        }
    }
}
