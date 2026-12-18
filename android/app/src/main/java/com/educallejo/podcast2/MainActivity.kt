package com.educallejo.podcast2

import android.content.ComponentName
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.documentfile.provider.DocumentFile
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.google.common.util.concurrent.MoreExecutors
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.io.File

private val BgDark = Color(0xFF0B0F19)
private val SurfaceDark = Color(0xFF161F33)
private val CardBorder = Color(0xFF26334D)
private val OrangeAccent = Color(0xFFF97316)
private val GarminCyan = Color(0xFF00B4D8)
private val TextPrimary = Color(0xFFF1F5F9)
private val TextMuted = Color(0xFF94A3B8)

private val PodcastDarkScheme = darkColorScheme(
    primary = OrangeAccent,
    secondary = GarminCyan,
    background = BgDark,
    surface = SurfaceDark,
    onPrimary = Color.White,
    onBackground = TextPrimary,
    onSurface = TextPrimary
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(colorScheme = PodcastDarkScheme) {
                Surface(modifier = Modifier.fillMaxSize(), color = BgDark) {
                    Podcast2App()
                }
            }
        }
    }
}

fun formatTimeSec(sec: Int): String {
    val s = sec.coerceAtLeast(0)
    val h = s / 3600
    val m = (s % 3600) / 60
    val rem = s % 60
    return if (h > 0) "%d:%02d:%02d".format(h, m, rem) else "%02d:%02d".format(m, rem)
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun Podcast2App() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var appState by remember { mutableStateOf(PodcastRepository.load(context)) }
    var currentTab by remember { mutableIntStateOf(0) } // 0:Listas 1:Podcasts 2:Episodios 3:Descargas 4:Garmin
    var selectedPlaylistId by remember { mutableStateOf(appState.playlists.firstOrNull()?.id ?: "pl-correr") }
    var episodeFilter by remember { mutableStateOf("unplayed") }
    var syncBanner by remember { mutableStateOf("Código Sync: ${appState.syncKey}") }

    var activeEpisodeId by remember { mutableStateOf<String?>(null) }
    var activePlaylistId by remember { mutableStateOf<String?>(null) }
    var isPlaying by remember { mutableStateOf(false) }
    var currentPosSec by remember { mutableIntStateOf(0) }
    var currentDurSec by remember { mutableIntStateOf(0) }
    var shuffleOn by remember { mutableStateOf(false) }
    var repeatOne by remember { mutableStateOf(false) }
    var lastPauseAtMs by remember { mutableLongStateOf(0L) }
    var showFullPlayerSheet by remember { mutableStateOf(false) }
    var showAddRssDialog by remember { mutableStateOf(false) }
    var showNewPlaylistDialog by remember { mutableStateOf(false) }
    var showSyncCodeDialog by remember { mutableStateOf(false) }

    var mediaController by remember { mutableStateOf<MediaController?>(null) }

    fun saveLocalOnly(newState: AppStateModel) {
        appState = newState
        PodcastRepository.save(context, newState)
    }

    fun updateState(newState: AppStateModel) {
        appState = newState
        PodcastRepository.save(context, newState)
        scope.launch {
            val (_, msg) = PodcastRepository.syncWithCloud(newState)
            syncBanner = msg
        }
    }

    fun pullCloudNow(customCode: String? = null) {
        scope.launch {
            val targetState = if (!customCode.isNullOrBlank()) appState.copy(syncKey = customCode.trim()) else appState
            syncBanner = "📥 Descargando código ${targetState.syncKey}..."
            val (remote, msg) = PodcastRepository.pullFromCloud(targetState)
            if (remote != null) {
                saveLocalOnly(remote)
                if (remote.playlists.none { it.id == selectedPlaylistId }) {
                    selectedPlaylistId = remote.playlists.firstOrNull()?.id ?: "pl-correr"
                }
            }
            syncBanner = msg
        }
    }

    // Auto-pull from PC/Cloud on app startup
    LaunchedEffect(Unit) {
        pullCloudNow()
    }

    // Connect MediaController to PlaybackService (Media3 background + lockscreen + headphones)
    DisposableEffect(Unit) {
        val token = SessionToken(context, ComponentName(context, PlaybackService::class.java))
        val future = MediaController.Builder(context, token).buildAsync()
        future.addListener({
            try {
                val controller = future.get()
                mediaController = controller
                controller.addListener(object : Player.Listener {
                    override fun onIsPlayingChanged(playing: Boolean) {
                        isPlaying = playing
                        if (!playing) lastPauseAtMs = System.currentTimeMillis()
                    }

                    override fun onPlaybackStateChanged(playbackState: Int) {
                        if (playbackState == Player.STATE_ENDED) {
                            val finishedId = activeEpisodeId ?: return
                            if (repeatOne) {
                                controller.seekTo(0)
                                controller.play()
                                return
                            }
                            // Rule Row 23: Quitar de playlist y borrar descarga si no esta protegida
                            val oldProg = appState.episodeStates[finishedId] ?: EpisodeProgress()
                            if (oldProg.localFilePath != null && !oldProg.protectedDownload) {
                                try { File(oldProg.localFilePath).delete() } catch (_: Exception) {}
                            }
                            val updatedStates = appState.episodeStates.toMutableMap()
                            updatedStates[finishedId] = oldProg.copy(
                                completed = true,
                                positionSec = 0,
                                localFilePath = if (oldProg.protectedDownload) oldProg.localFilePath else null
                            )
                            val updatedPlaylists = appState.playlists.map { pl ->
                                if (pl.autoRemoveCompleted && pl.episodeIds.contains(finishedId)) {
                                    pl.copy(revision = pl.revision + 1, episodeIds = pl.episodeIds.filterNot { it == finishedId })
                                } else pl
                            }
                            updateState(appState.copy(episodeStates = updatedStates, playlists = updatedPlaylists))

                            // Play next in playlist if playing from playlist
                            val nextPl = updatedPlaylists.find { it.id == activePlaylistId }
                            if (nextPl != null && nextPl.episodeIds.isNotEmpty()) {
                                val nextId = if (shuffleOn) nextPl.episodeIds.random() else nextPl.episodeIds.first()
                                val nextEp = appState.episodes.find { it.id == nextId }
                                if (nextEp != null) {
                                    activeEpisodeId = nextEp.id
                                    val uri = updatedStates[nextEp.id]?.localFilePath?.let { Uri.fromFile(File(it)) } ?: Uri.parse(nextEp.audioUrl)
                                    controller.setMediaItem(
                                        MediaItem.Builder().setUri(uri).setMediaMetadata(
                                            MediaMetadata.Builder().setTitle(nextEp.title).setArtist(nextEp.podcastTitle).build()
                                        ).build()
                                    )
                                    controller.prepare()
                                    controller.play()
                                }
                            }
                        }
                    }
                })
            } catch (_: Exception) {}
        }, MoreExecutors.directExecutor())

        onDispose {
            MediaController.releaseFuture(future)
        }
    }

    // Track progress periodically
    LaunchedEffect(isPlaying, activeEpisodeId) {
        while (isPlaying && activeEpisodeId != null) {
            val ctrl = mediaController
            if (ctrl != null) {
                val pos = (ctrl.currentPosition / 1000L).toInt().coerceAtLeast(0)
                val dur = (ctrl.duration / 1000L).toInt().coerceAtLeast(0)
                currentPosSec = pos
                if (dur > 0) currentDurSec = dur
                val id = activeEpisodeId!!
                val prev = appState.episodeStates[id] ?: EpisodeProgress()
                val updated = appState.episodeStates.toMutableMap()
                updated[id] = prev.copy(positionSec = pos, durationSec = if (dur > 0) dur else prev.durationSec, sourceDevice = "android")
                saveLocalOnly(appState.copy(episodeStates = updated))
            }
            delay(2000L)
        }
    }

    fun startPlayback(ep: EpisodeItem, fromPlaylistId: String? = null) {
        val ctrl = mediaController ?: return
        activeEpisodeId = ep.id
        activePlaylistId = fromPlaylistId
        val st = appState.episodeStates[ep.id] ?: EpisodeProgress()
        currentDurSec = ep.durationSec

        val mediaUri = when {
            st.localFilePath != null && File(st.localFilePath).exists() -> Uri.fromFile(File(st.localFilePath))
            else -> Uri.parse(ep.audioUrl)
        }
        val subSpeed = appState.subscriptions.find { it.id == ep.podcastId }?.customSpeed ?: appState.defaultSpeed
        ctrl.setMediaItem(
            MediaItem.Builder()
                .setMediaId(ep.id)
                .setUri(mediaUri)
                .setMediaMetadata(
                    MediaMetadata.Builder()
                        .setTitle(ep.title)
                        .setArtist(ep.podcastTitle)
                        .build()
                )
                .build()
        )
        ctrl.prepare()
        ctrl.setPlaybackSpeed(subSpeed)

        // Smart rewind 10s if paused > 10 min ago
        var resumeSec = st.positionSec
        if (lastPauseAtMs > 0 && System.currentTimeMillis() - lastPauseAtMs > 600_000L) {
            resumeSec = (resumeSec - 10).coerceAtLeast(0)
        }
        if (resumeSec > 2) ctrl.seekTo(resumeSec * 1000L)
        ctrl.play()
    }

    // Launchers: Local audio files, Local audio folder, OPML Import, OPML Export
    val pickAudioFilesLauncher = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
        if (uris.isEmpty()) return@rememberLauncherForActivityResult
        val newEps = appState.episodes.toMutableList()
        val addedIds = mutableListOf<String>()
        uris.forEach { uri ->
            try { context.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION) } catch (_: Exception) {}
            val doc = DocumentFile.fromSingleUri(context, uri)
            val name = doc?.name?.substringBeforeLast('.') ?: "Audio local"
            val id = "local-${uri.toString().hashCode().toUInt().toString(16)}"
            if (newEps.none { it.id == id }) {
                newEps.add(0, EpisodeItem(id, "local", "Audio del móvil", name, "Local", 1800, uri.toString(), isLocalUri = true))
            }
            addedIds.add(id)
        }
        val newPls = appState.playlists.map { pl ->
            if (pl.id == selectedPlaylistId) pl.copy(revision = pl.revision + 1, episodeIds = (pl.episodeIds + addedIds).distinct()) else pl
        }
        updateState(appState.copy(episodes = newEps, playlists = newPls))
        Toast.makeText(context, "${addedIds.size} archivos añadidos a la playlist", Toast.LENGTH_SHORT).show()
    }

    val pickFolderLauncher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocumentTree()) { treeUri ->
        if (treeUri == null) return@rememberLauncherForActivityResult
        try { context.contentResolver.takePersistableUriPermission(treeUri, Intent.FLAG_GRANT_READ_URI_PERMISSION) } catch (_: Exception) {}
        val dir = DocumentFile.fromTreeUri(context, treeUri) ?: return@rememberLauncherForActivityResult
        val newEps = appState.episodes.toMutableList()
        val addedIds = mutableListOf<String>()
        dir.listFiles().filter { f ->
            val n = (f.name ?: "").lowercase()
            n.endsWith(".mp3") || n.endsWith(".m4a") || n.endsWith(".ogg") || n.endsWith(".wav")
        }.forEach { file ->
            val id = "folder-${file.uri.toString().hashCode().toUInt().toString(16)}"
            if (newEps.none { it.id == id }) {
                newEps.add(0, EpisodeItem(id, "local-folder", dir.name ?: "Carpeta móvil", (file.name ?: "Audio").substringBeforeLast('.'), "Carpeta", 1800, file.uri.toString(), isLocalUri = true))
            }
            addedIds.add(id)
        }
        val newPls = appState.playlists.map { pl ->
            if (pl.id == selectedPlaylistId) pl.copy(revision = pl.revision + 1, episodeIds = (pl.episodeIds + addedIds).distinct()) else pl
        }
        updateState(appState.copy(episodes = newEps, playlists = newPls))
        Toast.makeText(context, "${addedIds.size} audios cargados de la carpeta", Toast.LENGTH_SHORT).show()
    }

    val importOpmlLauncher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        context.contentResolver.openInputStream(uri)?.use { stream ->
            val imported = PodcastRepository.parseOpmlSubscriptions(stream)
            val merged = (appState.subscriptions + imported.filter { imp -> appState.subscriptions.none { it.feedUrl == imp.feedUrl } })
            updateState(appState.copy(subscriptions = merged))
            Toast.makeText(context, "OPML importado: ${imported.size} podcasts detectados", Toast.LENGTH_LONG).show()
        }
    }

    val exportOpmlLauncher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("text/xml")) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        context.contentResolver.openOutputStream(uri)?.use { out ->
            out.write(PodcastRepository.buildOpmlXml(appState.subscriptions).toByteArray())
            Toast.makeText(context, "Copia OPML exportada correctamente", Toast.LENGTH_SHORT).show()
        }
    }

    Scaffold(
        containerColor = BgDark,
        topBar = {
            TopAppBar(
                colors = TopAppBarDefaults.topAppBarColors(containerColor = SurfaceDark),
                title = {
                    Column {
                        Text("Podcast 2", fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
                        Text(syncBanner, fontSize = 11.sp, color = TextMuted, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                },
                actions = {
                    TextButton(onClick = { showSyncCodeDialog = true }) {
                        Text("🔑 ${appState.syncKey}", color = GarminCyan, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    }
                    IconButton(onClick = { showAddRssDialog = true }) {
                        Icon(Icons.Default.RssFeed, contentDescription = "Añadir RSS", tint = OrangeAccent)
                    }
                    IconButton(onClick = { pullCloudNow() }) {
                        Icon(Icons.Default.Sync, contentDescription = "Sincronizar con PC y Reloj", tint = GarminCyan)
                    }
                }
            )
        },
        bottomBar = {
            Column(modifier = Modifier.background(SurfaceDark)) {
                // Mini Player Bar (Podcast Addict compact style)
                val activeEp = appState.episodes.find { it.id == activeEpisodeId } ?: appState.episodes.firstOrNull()
                if (activeEp != null) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { showFullPlayerSheet = true }
                            .padding(horizontal = 12.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(activeEp.title, fontWeight = FontWeight.Bold, fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            Text(
                                "${activeEp.podcastTitle} · ${formatTimeSec(currentPosSec)} / ${formatTimeSec(if (currentDurSec > 0) currentDurSec else activeEp.durationSec)} · ${appState.defaultSpeed}x",
                                fontSize = 11.sp,
                                color = GarminCyan
                            )
                        }
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            IconButton(onClick = { mediaController?.seekBack() }) {
                                Icon(Icons.Default.Replay, contentDescription = "-15s")
                            }
                            IconButton(onClick = {
                                if (activeEpisodeId == null) startPlayback(activeEp, selectedPlaylistId)
                                else if (isPlaying) mediaController?.pause() else mediaController?.play()
                            }) {
                                Icon(if (isPlaying) Icons.Default.PauseCircleFilled else Icons.Default.PlayCircleFilled, contentDescription = "Play/Pause", tint = OrangeAccent, modifier = Modifier.size(34.dp))
                            }
                            IconButton(onClick = { mediaController?.seekForward() }) {
                                Icon(Icons.Default.Forward30, contentDescription = "+30s")
                            }
                        }
                    }
                    Divider(color = CardBorder)
                }

                NavigationBar(containerColor = SurfaceDark) {
                    val items = listOf(
                        Triple(0, "Listas", Icons.Default.QueueMusic),
                        Triple(1, "Podcasts", Icons.Default.Podcasts),
                        Triple(2, "Episodios", Icons.Default.FilterList),
                        Triple(3, "Descargas", Icons.Default.DownloadForOffline),
                        Triple(4, "Garmin 970", Icons.Default.Watch)
                    )
                    items.forEach { (idx, label, icon) ->
                        NavigationBarItem(
                            selected = currentTab == idx,
                            onClick = { currentTab = idx },
                            icon = { Icon(icon, contentDescription = label) },
                            label = { Text(label, fontSize = 10.sp, maxLines = 1) }
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        Box(modifier = Modifier.padding(innerPadding).fillMaxSize()) {
            when (currentTab) {
                0 -> PlaylistsTab(
                    appState = appState,
                    selectedPlaylistId = selectedPlaylistId,
                    shuffleOn = shuffleOn,
                    repeatOne = repeatOne,
                    onSelectPlaylist = { selectedPlaylistId = it },
                    onCreatePlaylist = { showNewPlaylistDialog = true },
                    onToggleShuffle = { shuffleOn = !shuffleOn },
                    onToggleRepeat = { repeatOne = !repeatOne },
                    onPickLocalFiles = { pickAudioFilesLauncher.launch(arrayOf("audio/*")) },
                    onPickLocalFolder = { pickFolderLauncher.launch(null) },
                    onDownloadPlaylist = { pl ->
                        scope.launch {
                            var count = 0
                            pl.episodeIds.forEach { id ->
                                val ep = appState.episodes.find { it.id == id }
                                if (ep != null && !ep.isLocalUri) {
                                    val path = PodcastRepository.downloadEpisodeMp3(context, ep, appState.useExternalSdStorage)
                                    if (path != null) {
                                        count++
                                        val m = appState.episodeStates.toMutableMap()
                                        m[id] = (m[id] ?: EpisodeProgress()).copy(localFilePath = path)
                                        updateState(appState.copy(episodeStates = m))
                                    }
                                }
                            }
                            Toast.makeText(context, "Playlist descargada ($count audios listos offline)", Toast.LENGTH_SHORT).show()
                        }
                    },
                    onUpdateState = ::updateState,
                    onPlay = ::startPlayback
                )
                1 -> SubscriptionsTab(
                    appState = appState,
                    onExportOpml = { exportOpmlLauncher.launch("podcast2-suscripciones.opml") },
                    onImportOpml = { importOpmlLauncher.launch(arrayOf("text/*", "application/xml", "*/*")) },
                    onUpdateState = ::updateState
                )
                2 -> EpisodesFilterTab(
                    appState = appState,
                    filter = episodeFilter,
                    onFilterChange = { episodeFilter = it },
                    onUpdateState = ::updateState,
                    onPlay = { ep -> startPlayback(ep, null) }
                )
                3 -> DownloadsTab(
                    appState = appState,
                    onUpdateState = ::updateState,
                    onPlay = { ep -> startPlayback(ep, null) }
                )
                4 -> GarminAndSyncTab(
                    appState = appState,
                    onUpdateState = ::updateState,
                    onPullCloud = { code -> pullCloudNow(code) },
                    onSyncCloud = {
                        scope.launch {
                            syncBanner = "☁️ Subiendo a la nube..."
                            val (_, msg) = PodcastRepository.syncWithCloud(appState)
                            syncBanner = msg
                        }
                    }
                )
            }
        }
    }

    // Full Player Bottom Sheet (Speed 0.75x-2.5x, Chapters, Bookmarks, Transcript)
    if (showFullPlayerSheet) {
        val ep = appState.episodes.find { it.id == activeEpisodeId } ?: appState.episodes.firstOrNull()
        if (ep != null) {
            ModalBottomSheet(onDismissRequest = { showFullPlayerSheet = false }, containerColor = SurfaceDark) {
                PlayerDetailSheet(
                    ep = ep,
                    currentPosSec = currentPosSec,
                    currentSpeed = appState.defaultSpeed,
                    bookmarks = appState.bookmarks.filter { it.episodeId == ep.id },
                    onSpeedChange = { spd ->
                        mediaController?.setPlaybackSpeed(spd)
                        updateState(appState.copy(defaultSpeed = spd))
                    },
                    onSeekSec = { sec -> mediaController?.seekTo(sec * 1000L) },
                    onAddBookmark = { note ->
                        val bm = BookmarkItem("bm-${System.currentTimeMillis()}", ep.id, currentPosSec, note)
                        updateState(appState.copy(bookmarks = listOf(bm) + appState.bookmarks))
                    }
                )
            }
        }
    }

    if (showAddRssDialog) {
        AddRssDialog(
            onDismiss = { showAddRssDialog = false },
            onAdd = { url, isPriv ->
                showAddRssDialog = false
                scope.launch {
                    val subId = "pod-${url.hashCode().toUInt().toString(16)}"
                    val (title, eps) = PodcastRepository.fetchRssEpisodes(url, subId, url)
                    val newSub = SubscriptionItem(subId, title, if (isPriv) "RSS Privado" else "RSS", url, listOf(if (isPriv) "Privado" else "RSS"), isPriv)
                    val mergedEps = (eps + appState.episodes).distinctBy { it.id }
                    updateState(appState.copy(subscriptions = listOf(newSub) + appState.subscriptions.filterNot { it.feedUrl == url }, episodes = mergedEps))
                    Toast.makeText(context, "Añadido «$title» (${eps.size} episodios)", Toast.LENGTH_SHORT).show()
                }
            }
        )
    }

    if (showSyncCodeDialog) {
        var codeField by remember { mutableStateOf(appState.syncKey) }
        AlertDialog(
            onDismissRequest = { showSyncCodeDialog = false },
            title = { Text("🔑 Sincronizar con PC y Garmin") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Escribe el mismo código de 6 dígitos que ves arriba en la Web de tu ordenador (por defecto 970454):", fontSize = 13.sp, color = TextMuted)
                    OutlinedTextField(
                        value = codeField,
                        onValueChange = { codeField = it },
                        label = { Text("Código de 6 dígitos") },
                        singleLine = true
                    )
                }
            },
            confirmButton = {
                Button(onClick = {
                    if (codeField.isNotBlank()) {
                        showSyncCodeDialog = false
                        pullCloudNow(codeField.trim())
                    }
                }) { Text("📥 Traer listas del PC") }
            },
            dismissButton = {
                TextButton(onClick = {
                    if (codeField.isNotBlank()) {
                        showSyncCodeDialog = false
                        updateState(appState.copy(syncKey = codeField.trim()))
                    }
                }) { Text("☁️ Subir mis listas") }
            }
        )
    }

    if (showNewPlaylistDialog) {
        var name by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showNewPlaylistDialog = false },
            title = { Text("Nueva Playlist") },
            text = { OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Nombre (ej. Gimnasio, Coche)") }) },
            confirmButton = {
                TextButton(onClick = {
                    if (name.isNotBlank()) {
                        val id = "pl-${System.currentTimeMillis()}"
                        updateState(appState.copy(playlists = appState.playlists + PlaylistModel(id, name.trim())))
                        selectedPlaylistId = id
                        showNewPlaylistDialog = false
                    }
                }) { Text("Crear") }
            },
            dismissButton = { TextButton(onClick = { showNewPlaylistDialog = false }) { Text("Cancelar") } }
        )
    }
}

@Composable
fun PlaylistsTab(
    appState: AppStateModel,
    selectedPlaylistId: String,
    shuffleOn: Boolean,
    repeatOne: Boolean,
    onSelectPlaylist: (String) -> Unit,
    onCreatePlaylist: () -> Unit,
    onToggleShuffle: () -> Unit,
    onToggleRepeat: () -> Unit,
    onPickLocalFiles: () -> Unit,
    onPickLocalFolder: () -> Unit,
    onDownloadPlaylist: (PlaylistModel) -> Unit,
    onUpdateState: (AppStateModel) -> Unit,
    onPlay: (EpisodeItem, String) -> Unit
) {
    val pl = appState.playlists.find { it.id == selectedPlaylistId } ?: appState.playlists.first()

    Column(modifier = Modifier.fillMaxSize().padding(12.dp)) {
        Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            appState.playlists.forEach { p ->
                FilterChip(
                    selected = p.id == pl.id,
                    onClick = { onSelectPlaylist(p.id) },
                    label = { Text("${p.name} (${p.episodeIds.size}${if (p.sendToGarmin) " · ⌚${p.garminMaxEpisodes}" else ""})") }
                )
            }
            AssistChip(onClick = onCreatePlaylist, label = { Text("+ Lista") })
        }

        Spacer(Modifier.height(8.dp))
        Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(
                            checked = pl.sendToGarmin,
                            onCheckedChange = { chk ->
                                val updated = appState.playlists.map { if (it.id == pl.id) it.copy(sendToGarmin = chk, revision = it.revision + 1) else it }
                                onUpdateState(appState.copy(playlists = updated))
                            }
                        )
                        Text("Enviar a Garmin 970 (máx ${pl.garminMaxEpisodes})", fontSize = 12.sp)
                    }
                    Row {
                        IconButton(onClick = onToggleShuffle) {
                            Icon(Icons.Default.Shuffle, contentDescription = "Aleatorio", tint = if (shuffleOn) OrangeAccent else TextMuted)
                        }
                        IconButton(onClick = onToggleRepeat) {
                            Icon(Icons.Default.Repeat, contentDescription = "Repetir", tint = if (repeatOne) OrangeAccent else TextMuted)
                        }
                        IconButton(onClick = { onDownloadPlaylist(pl) }) {
                            Icon(Icons.Default.Download, contentDescription = "Descargar lista", tint = GarminCyan)
                        }
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    OutlinedButton(onClick = onPickLocalFiles, contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)) {
                        Text("+ Audio móvil", fontSize = 12.sp)
                    }
                    OutlinedButton(onClick = onPickLocalFolder, contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)) {
                        Text("+ Carpeta audio", fontSize = 12.sp)
                    }
                }
            }
        }

        Spacer(Modifier.height(8.dp))
        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            itemsIndexed(pl.episodeIds) { idx, epId ->
                val ep = appState.episodes.find { it.id == epId } ?: return@itemsIndexed
                val st = appState.episodeStates[epId] ?: EpisodeProgress()
                Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), modifier = Modifier.fillMaxWidth()) {
                    Row(modifier = Modifier.padding(10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f).clickable { onPlay(ep, pl.id) }) {
                            Text(ep.title, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, maxLines = 2)
                            Text(
                                "${ep.podcastTitle} · ${formatTimeSec(ep.durationSec)}" +
                                    (if (st.localFilePath != null) " · ✓ Offline" else "") +
                                    (if (pl.sendToGarmin && idx < pl.garminMaxEpisodes) " · ⌚ Garmin" else ""),
                                fontSize = 11.sp,
                                color = TextMuted
                            )
                            if (st.positionSec > 0 && !st.completed) {
                                LinearProgressIndicator(
                                    progress = (st.positionSec.toFloat() / ep.durationSec.coerceAtLeast(1)).coerceIn(0f, 1f),
                                    modifier = Modifier.fillMaxWidth().padding(top = 4.dp),
                                    color = OrangeAccent
                                )
                            }
                        }
                        IconButton(onClick = {
                            if (idx > 0) {
                                val mut = pl.episodeIds.toMutableList()
                                val tmp = mut[idx - 1]; mut[idx - 1] = mut[idx]; mut[idx] = tmp
                                onUpdateState(appState.copy(playlists = appState.playlists.map { if (it.id == pl.id) it.copy(revision = it.revision + 1, episodeIds = mut) else it }))
                            }
                        }) { Icon(Icons.Default.KeyboardArrowUp, contentDescription = "Subir") }
                        IconButton(onClick = {
                            if (idx < pl.episodeIds.lastIndex) {
                                val mut = pl.episodeIds.toMutableList()
                                val tmp = mut[idx + 1]; mut[idx + 1] = mut[idx]; mut[idx] = tmp
                                onUpdateState(appState.copy(playlists = appState.playlists.map { if (it.id == pl.id) it.copy(revision = it.revision + 1, episodeIds = mut) else it }))
                            }
                        }) { Icon(Icons.Default.KeyboardArrowDown, contentDescription = "Bajar") }
                        IconButton(onClick = {
                            val mut = pl.episodeIds.filterNot { it == epId }
                            onUpdateState(appState.copy(playlists = appState.playlists.map { if (it.id == pl.id) it.copy(revision = it.revision + 1, episodeIds = mut) else it }))
                        }) { Icon(Icons.Default.Close, contentDescription = "Quitar") }
                    }
                }
            }
        }
    }
}

@Composable
fun SubscriptionsTab(
    appState: AppStateModel,
    onExportOpml: () -> Unit,
    onImportOpml: () -> Unit,
    onUpdateState: (AppStateModel) -> Unit
) {
    val scope = rememberCoroutineScope()
    var searchQuery by remember { mutableStateOf("") }
    var searchResults by remember { mutableStateOf<List<SubscriptionItem>>(emptyList()) }

    val sortedSubs = remember(appState.subscriptions, appState.librarySort) {
        if (appState.librarySort == "name") appState.subscriptions.sortedBy { it.title }
        else appState.subscriptions.sortedByDescending { it.lastEpisodeAt }
    }

    Column(modifier = Modifier.fillMaxSize().padding(12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                placeholder = { Text("Buscar podcasts o descubrir...", fontSize = 13.sp) },
                modifier = Modifier.weight(1f),
                singleLine = true
            )
            Button(onClick = {
                scope.launch { searchResults = PodcastRepository.searchCatalogItunes(searchQuery.ifBlank { "Running" }) }
            }) { Text("Buscar") }
        }

        Row(modifier = Modifier.padding(vertical = 8.dp).horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            AssistChip(
                onClick = { onUpdateState(appState.copy(librarySort = if (appState.librarySort == "name") "recent" else "name")) },
                label = { Text("Orden: ${if (appState.librarySort == "name") "Nombre A-Z" else "Último episodio"}") }
            )
            AssistChip(onClick = onImportOpml, label = { Text("Importar OPML") })
            AssistChip(onClick = onExportOpml, label = { Text("Exportar OPML") })
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (searchResults.isNotEmpty()) {
                item { Text("Resultados del catálogo:", fontWeight = FontWeight.Bold, color = OrangeAccent) }
                items(searchResults) { res ->
                    Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), modifier = Modifier.fillMaxWidth()) {
                        Row(modifier = Modifier.padding(10.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(res.title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                Text(res.author, fontSize = 12.sp, color = TextMuted)
                            }
                            Button(onClick = {
                                scope.launch {
                                    val (_, eps) = PodcastRepository.fetchRssEpisodes(res.feedUrl, res.id, res.title)
                                    onUpdateState(
                                        appState.copy(
                                            subscriptions = (listOf(res) + appState.subscriptions).distinctBy { it.feedUrl },
                                            episodes = (eps + appState.episodes).distinctBy { it.id }
                                        )
                                    )
                                    searchResults = emptyList()
                                }
                            }) { Text("Seguir") }
                        }
                    }
                }
            }

            item { Text("Tus suscripciones (${sortedSubs.size}):", fontWeight = FontWeight.Bold) }
            items(sortedSubs) { sub ->
                Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), modifier = Modifier.fillMaxWidth()) {
                    Row(modifier = Modifier.padding(12.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(sub.title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                            Text("${sub.author} · ${sub.tags.joinToString(", ")}", fontSize = 12.sp, color = TextMuted)
                        }
                        IconButton(onClick = {
                            onUpdateState(appState.copy(subscriptions = appState.subscriptions.filterNot { it.id == sub.id }))
                        }) { Icon(Icons.Default.DeleteOutline, contentDescription = "Dejar de seguir", tint = TextMuted) }
                    }
                }
            }
        }
    }
}

@Composable
fun EpisodesFilterTab(
    appState: AppStateModel,
    filter: String,
    onFilterChange: (String) -> Unit,
    onUpdateState: (AppStateModel) -> Unit,
    onPlay: (EpisodeItem) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    val filtered = appState.episodes.filter { ep ->
        val st = appState.episodeStates[ep.id] ?: EpisodeProgress()
        when (filter) {
            "unplayed" -> !st.completed && st.positionSec == 0
            "in_progress" -> !st.completed && st.positionSec > 0
            "completed" -> st.completed
            "downloaded" -> st.localFilePath != null
            else -> true
        }
    }

    Column(modifier = Modifier.fillMaxSize().padding(12.dp)) {
        Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("unplayed" to "Por escuchar", "in_progress" to "En curso", "completed" to "Escuchados", "downloaded" to "Descargados", "all" to "Todos").forEach { (k, lbl) ->
                FilterChip(selected = filter == k, onClick = { onFilterChange(k) }, label = { Text(lbl) })
            }
        }
        Spacer(Modifier.height(8.dp))
        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(filtered) { ep ->
                val st = appState.episodeStates[ep.id] ?: EpisodeProgress()
                Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), modifier = Modifier.fillMaxWidth()) {
                    Row(modifier = Modifier.padding(10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f).clickable { onPlay(ep) }) {
                            Text(ep.title, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                            Text("${ep.podcastTitle} · ${formatTimeSec(ep.durationSec)}", fontSize = 12.sp, color = TextMuted)
                        }
                        // Add to first playlist ("Correr")
                        IconButton(onClick = {
                            val firstId = appState.playlists.first().id
                            val pls = appState.playlists.map { if (it.id == firstId) it.copy(revision = it.revision + 1, episodeIds = (it.episodeIds + ep.id).distinct()) else it }
                            onUpdateState(appState.copy(playlists = pls))
                            Toast.makeText(context, "Añadido a «${appState.playlists.first().name}»", Toast.LENGTH_SHORT).show()
                        }) { Icon(Icons.Default.PlaylistAdd, contentDescription = "Añadir a lista") }
                        // Download offline
                        IconButton(onClick = {
                            scope.launch {
                                val path = PodcastRepository.downloadEpisodeMp3(context, ep, appState.useExternalSdStorage)
                                if (path != null) {
                                    val m = appState.episodeStates.toMutableMap()
                                    m[ep.id] = st.copy(localFilePath = path)
                                    onUpdateState(appState.copy(episodeStates = m))
                                    Toast.makeText(context, "Descargado para modo avión", Toast.LENGTH_SHORT).show()
                                }
                            }
                        }) { Icon(Icons.Default.Download, contentDescription = "Descargar", tint = if (st.localFilePath != null) GarminCyan else TextPrimary) }
                        // Toggle manual completed
                        IconButton(onClick = {
                            val m = appState.episodeStates.toMutableMap()
                            m[ep.id] = st.copy(completed = !st.completed)
                            onUpdateState(appState.copy(episodeStates = m))
                        }) { Icon(Icons.Default.CheckCircle, contentDescription = "Escuchado", tint = if (st.completed) OrangeAccent else TextMuted) }
                    }
                }
            }
        }
    }
}

@Composable
fun DownloadsTab(
    appState: AppStateModel,
    onUpdateState: (AppStateModel) -> Unit,
    onPlay: (EpisodeItem) -> Unit
) {
    val downloadedEps = appState.episodes.filter { appState.episodeStates[it.id]?.localFilePath != null }

    Column(modifier = Modifier.fillMaxSize().padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), modifier = Modifier.fillMaxWidth()) {
            Row(modifier = Modifier.padding(12.dp).fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("Guardar audio en tarjeta SD externa", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Text("Usa almacenamiento externo cuando el móvil disponga de microSD", fontSize = 11.sp, color = TextMuted)
                }
                Switch(
                    checked = appState.useExternalSdStorage,
                    onCheckedChange = { onUpdateState(appState.copy(useExternalSdStorage = it)) }
                )
            }
        }

        Text("Archivos descargados (${downloadedEps.size}) — Toca 🔒 para proteger del auto-borrado:", fontSize = 12.sp, color = TextMuted)
        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(downloadedEps) { ep ->
                val st = appState.episodeStates[ep.id] ?: EpisodeProgress()
                Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), modifier = Modifier.fillMaxWidth()) {
                    Row(modifier = Modifier.padding(10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f).clickable { onPlay(ep) }) {
                            Text(ep.title, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                            Text(if (st.protectedDownload) "🔒 Descarga protegida" else "Se borrará al terminar de escucharlo", fontSize = 11.sp, color = GarminCyan)
                        }
                        IconButton(onClick = {
                            val m = appState.episodeStates.toMutableMap()
                            m[ep.id] = st.copy(protectedDownload = !st.protectedDownload)
                            onUpdateState(appState.copy(episodeStates = m))
                        }) {
                            Icon(if (st.protectedDownload) Icons.Default.Lock else Icons.Default.LockOpen, contentDescription = "Proteger descarga", tint = if (st.protectedDownload) OrangeAccent else TextMuted)
                        }
                        IconButton(onClick = {
                            st.localFilePath?.let { try { File(it).delete() } catch (_: Exception) {} }
                            val m = appState.episodeStates.toMutableMap()
                            m[ep.id] = st.copy(localFilePath = null)
                            onUpdateState(appState.copy(episodeStates = m))
                        }) {
                            Icon(Icons.Default.Delete, contentDescription = "Borrar archivo")
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun GarminAndSyncTab(
    appState: AppStateModel,
    onUpdateState: (AppStateModel) -> Unit,
    onPullCloud: (String) -> Unit,
    onSyncCloud: () -> Unit
) {
    var syncKeyInput by remember(appState.syncKey) { mutableStateOf(appState.syncKey) }
    var backendInput by remember(appState.backendUrl) { mutableStateOf(appState.backendUrl) }

    LazyColumn(modifier = Modifier.fillMaxSize().padding(12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("🔑 Sincronizar Móvil ↔ Ordenador ↔ Garmin 970", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = GarminCyan)
                    Text("Usa el mismo Código de 6 dígitos en la Web del ordenador, aquí en el móvil y en tu Garmin 970:", fontSize = 12.sp, color = TextMuted)
                    OutlinedTextField(
                        value = syncKeyInput,
                        onValueChange = { syncKeyInput = it },
                        label = { Text("Código de Sincronización (6 dígitos)") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        Button(
                            onClick = { onPullCloud(syncKeyInput.trim()) },
                            modifier = Modifier.weight(1f)
                        ) { Text("📥 Traer del PC", fontSize = 12.sp) }
                        OutlinedButton(
                            onClick = {
                                onUpdateState(appState.copy(syncKey = syncKeyInput.trim(), backendUrl = backendInput.trim()))
                                onSyncCloud()
                            },
                            modifier = Modifier.weight(1f)
                        ) { Text("☁️ Subir a Nube", fontSize = 12.sp) }
                    }
                }
            }
        }

        item {
            Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("⌚ Relojes Vinculados y Servidor Cloud", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    appState.devices.forEach { d ->
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text("✓ ${d.name} (Código ${appState.syncKey}) · máx ${d.maxEpisodes} ep.", fontSize = 13.sp)
                            TextButton(onClick = { onUpdateState(appState.copy(devices = appState.devices.filterNot { it.id == d.id })) }) {
                                Text("Desvincular", color = Color(0xFFFCA5A5))
                            }
                        }
                    }
                    OutlinedTextField(value = backendInput, onValueChange = { backendInput = it }, label = { Text("URL Cloud Sync 24/7") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                }
            }
        }
    }
}

@Composable
fun PlayerDetailSheet(
    ep: EpisodeItem,
    currentPosSec: Int,
    currentSpeed: Float,
    bookmarks: List<BookmarkItem>,
    onSpeedChange: (Float) -> Unit,
    onSeekSec: (Int) -> Unit,
    onAddBookmark: (String) -> Unit
) {
    var noteText by remember { mutableStateOf("") }
    var transcriptSearch by remember { mutableStateOf("") }

    Column(modifier = Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(ep.title, fontWeight = FontWeight.Bold, fontSize = 16.sp)
        Text("Velocidad variable (confirmada en revisión):", fontSize = 12.sp, color = TextMuted)
        Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf(0.75f, 1.0f, 1.25f, 1.5f, 1.75f, 2.0f, 2.5f).forEach { spd ->
                FilterChip(selected = currentSpeed == spd, onClick = { onSpeedChange(spd) }, label = { Text("${spd}x") })
            }
        }

        if (ep.chapters.isNotEmpty()) {
            Text("Capítulos:", fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
            Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                ep.chapters.forEach { ch ->
                    AssistChip(onClick = { onSeekSec(ch.startSec) }, label = { Text("${ch.title} (${formatTimeSec(ch.startSec)})", fontSize = 11.sp) })
                }
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(value = noteText, onValueChange = { noteText = it }, placeholder = { Text("Nota en ${formatTimeSec(currentPosSec)}...") }, modifier = Modifier.weight(1f), singleLine = true)
            Button(onClick = { if (noteText.isNotBlank()) { onAddBookmark(noteText.trim()); noteText = "" } }) { Text("+ Nota") }
        }
        bookmarks.take(3).forEach { bm ->
            Text("🔖 [${formatTimeSec(bm.positionSec)}] ${bm.note}", fontSize = 12.sp, color = GarminCyan, modifier = Modifier.clickable { onSeekSec(bm.positionSec) })
        }

        if (ep.transcript.isNotBlank()) {
            OutlinedTextField(value = transcriptSearch, onValueChange = { transcriptSearch = it }, placeholder = { Text("Buscar en transcripción...") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
            val shown = if (transcriptSearch.isBlank()) ep.transcript else ep.transcript.lines().filter { it.contains(transcriptSearch, ignoreCase = true) }.joinToString("\n")
            Text(shown.ifBlank { "Sin coincidencias." }, fontSize = 12.sp, color = TextMuted, maxLines = 6)
        }
        Spacer(Modifier.height(16.dp))
    }
}

@Composable
fun AddRssDialog(onDismiss: () -> Unit, onAdd: (String, Boolean) -> Unit) {
    var url by remember { mutableStateOf("") }
    var priv by remember { mutableStateOf(false) }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Añadir Podcast por RSS") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = url, onValueChange = { url = it }, label = { Text("URL del feed RSS (público o privado)") }, singleLine = true)
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = priv, onCheckedChange = { priv = it })
                    Text("Feed privado / con token", fontSize = 12.sp)
                }
            }
        },
        confirmButton = { TextButton(onClick = { if (url.isNotBlank()) onAdd(url.trim(), priv) }) { Text("Suscribirse") } },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancelar") } }
    )
}
