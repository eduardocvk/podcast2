import Toybox.Application.Storage;
import Toybox.Communications;
import Toybox.Lang;
import Toybox.Media;

class Podcast2SyncDelegate extends Communications.SyncDelegate {
    private var _queue as Array<String>;
    private var _reportIdx as Number;
    private var _totalToDownload as Number;
    private var _processedCount as Number;
    private var _successCount as Number;
    private var _failedCount as Number;
    private var _lastErrorCode as Number;
    private var _currentEpId as String?;
    private var _triedM4aFallback as Boolean;

    public function initialize() {
        SyncDelegate.initialize();
        _queue = [] as Array<String>;
        _reportIdx = 0;
        _totalToDownload = 0;
        _processedCount = 0;
        _successCount = 0;
        _failedCount = 0;
        _lastErrorCode = 0;
        _currentEpId = null;
        _triedM4aFallback = false;
    }

    public function isSyncNeeded() as Boolean {
        return true;
    }

    public function onStartSync() as Void {
        _reportIdx = 0;
        _processedCount = 0;
        _successCount = 0;
        _failedCount = 0;
        _lastErrorCode = 0;
        Storage.setValue(Podcast2Store.KEY_LAST_SYNC, "Conectando a nube...");
        Communications.notifySyncProgress(5);
        uploadNextReport();
    }

    public function onStopSync() as Void {
        Communications.cancelAllRequests();
        Communications.notifySyncComplete(null);
    }

    // Upload playback progress / completions via GET so 302 redirects work cleanly
    private function uploadNextReport() as Void {
        var reports = Storage.getValue(Podcast2Store.KEY_REPORTS);
        if (reports instanceof Array && _reportIdx < reports.size()) {
            var rep = reports[_reportIdx] as Dictionary;
            _reportIdx = _reportIdx + 1;
            var epId = rep["episodeId"] as String;
            var pos = rep["positionSec"] as Number;
            var done = (rep["completed"] == true) ? "1" : "0";
            var url = Podcast2Store.getServerUrl()
                + "?action=report&code=" + Podcast2Store.getSyncKey()
                + "&ep=" + Communications.encodeURL(epId)
                + "&pos=" + pos.toString()
                + "&done=" + done;
            Communications.makeWebRequest(
                url,
                null,
                {
                    :method => Communications.HTTP_REQUEST_METHOD_GET,
                    :responseType => Communications.HTTP_RESPONSE_CONTENT_TYPE_JSON
                },
                method(:onSingleReportSent)
            );
        } else {
            Storage.setValue(Podcast2Store.KEY_REPORTS, []);
            fetchRemoteManifest();
        }
    }

    public function onSingleReportSent(responseCode as Number, data as Dictionary or String or Null) as Void {
        uploadNextReport();
    }

    private function fetchRemoteManifest() as Void {
        Communications.notifySyncProgress(12);
        var code = Podcast2Store.getSyncKey();
        var serverUrl = Podcast2Store.getServerUrl();
        var reqUrl = serverUrl + "?action=garmin&code=" + Communications.encodeURL(code);

        var options = {
            :method => Communications.HTTP_REQUEST_METHOD_GET,
            :responseType => Communications.HTTP_RESPONSE_CONTENT_TYPE_JSON
        };
        Communications.makeWebRequest(reqUrl, null, options, method(:onManifestReceived));
    }

    public function onManifestReceived(responseCode as Number, data as Dictionary or String or Null) as Void {
        if (responseCode != 200 || !(data instanceof Dictionary)) {
            var errMsg = "Err nube (" + responseCode.toString() + ") Cod:" + Podcast2Store.getSyncKey();
            Storage.setValue(Podcast2Store.KEY_LAST_SYNC, errMsg);
            Communications.notifySyncComplete(errMsg);
            return;
        }

        var remotePls = data["playlists"];
        var remoteEps = data["episodes"];
        if (remotePls instanceof Array && remotePls.size() > 0) {
            Storage.setValue(Podcast2Store.KEY_PLAYLISTS, remotePls);
            var firstPl = remotePls[0] as Dictionary;
            if (firstPl["id"] != null) {
                Storage.setValue(Podcast2Store.KEY_ACTIVE_PL, firstPl["id"]);
            }
        }
        if (remoteEps instanceof Array) {
            var epMap = {} as Dictionary;
            for (var i = 0; i < remoteEps.size(); i++) {
                var item = remoteEps[i] as Dictionary;
                var id = item["id"] as String?;
                if (id != null) {
                    epMap[id] = item;
                }
            }
            Storage.setValue(Podcast2Store.KEY_EPISODES, epMap);
        }

        pruneOrphanedDownloads();

        _queue = Podcast2Store.getPendingDownloadIds();
        _totalToDownload = _queue.size();
        _processedCount = 0;

        if (_totalToDownload == 0) {
            var refs = Podcast2Store.getCachedRefs();
            Storage.setValue(Podcast2Store.KEY_LAST_SYNC, "Al dia (" + refs.keys().size().toString() + " listos)");
            Communications.notifySyncProgress(100);
            Communications.notifySyncComplete(null);
        } else {
            Communications.notifySyncProgress(20);
            downloadNextEpisode();
        }
    }

    private function pruneOrphanedDownloads() as Void {
        var pls = Podcast2Store.getPlaylists();
        var maxEp = Podcast2Store.getMaxEpisodes();
        var wanted = [] as Array<String>;

        for (var i = 0; i < pls.size(); i++) {
            var pl = pls[i] as Dictionary;
            var ids = pl["episodeIds"] as Array?;
            if (ids != null) {
                var limit = ids.size();
                if (limit > maxEp) { limit = maxEp; }
                for (var j = 0; j < limit; j++) {
                    var eid = ids[j] as String;
                    if (wanted.indexOf(eid) < 0) {
                        wanted.add(eid);
                    }
                }
            }
        }

        var refs = Podcast2Store.getCachedRefs();
        var existingKeys = refs.keys();
        for (var k = 0; k < existingKeys.size(); k++) {
            var key = existingKeys[k] as String;
            if (wanted.indexOf(key) < 0) {
                try {
                    var cref = new Media.ContentRef(refs[key], Media.CONTENT_TYPE_AUDIO);
                    Media.deleteCachedItem(cref);
                } catch (e) {}
                refs.remove(key);
            }
        }
        Storage.setValue(Podcast2Store.KEY_CACHED_REFS, refs);
    }

    private function downloadNextEpisode() as Void {
        if (_queue.size() == 0) {
            var refs = Podcast2Store.getCachedRefs();
            var readyTotal = refs.keys().size();
            if (_successCount == 0 && _failedCount > 0) {
                var failMsg = "Err MP3 (" + _lastErrorCode.toString() + ") Wi-Fi?";
                Storage.setValue(Podcast2Store.KEY_LAST_SYNC, failMsg);
                Communications.notifySyncComplete(failMsg);
            } else {
                Storage.setValue(Podcast2Store.KEY_LAST_SYNC, "Listos: " + readyTotal.toString() + " ep. offline");
                Communications.notifySyncProgress(100);
                Communications.notifySyncComplete(null);
            }
            return;
        }

        _currentEpId = _queue[0];
        _queue = _queue.slice(1, null) as Array<String>;
        _triedM4aFallback = false;

        requestAudioForCurrent(false);
    }

    private function requestAudioForCurrent(forceM4a as Boolean) as Void {
        var eps = Podcast2Store.getEpisodesMap();
        var info = eps[_currentEpId] as Dictionary?;
        if (info == null || info["audioUrl"] == null) {
            downloadNextEpisode();
            return;
        }

        var audioUrl = info["audioUrl"] as String;
        var fmt = info["fmt"] as String?;
        var encoding = Media.ENCODING_MP3;
        if (forceM4a || (fmt != null && fmt.equals("m4a"))) {
            encoding = Media.ENCODING_M4A;
        }

        var options = {
            :method => Communications.HTTP_REQUEST_METHOD_GET,
            :responseType => Communications.HTTP_RESPONSE_CONTENT_TYPE_AUDIO,
            :mediaEncoding => encoding
        };
        Communications.makeWebRequest(audioUrl, null, options, method(:onAudioDownloaded));
    }

    public function onAudioDownloaded(responseCode as Number, data as Media.ContentRef or Dictionary or String or Null) as Void {
        if (responseCode == 200 && data instanceof Media.ContentRef && _currentEpId != null) {
            var refs = Podcast2Store.getCachedRefs();
            refs[_currentEpId as String] = data.getId();
            Storage.setValue(Podcast2Store.KEY_CACHED_REFS, refs);
            _successCount = _successCount + 1;
        } else {
            // Automatic M4A fallback if publisher served AAC stream under generic URL
            if (!_triedM4aFallback && _currentEpId != null) {
                _triedM4aFallback = true;
                requestAudioForCurrent(true);
                return;
            }
            _failedCount = _failedCount + 1;
            _lastErrorCode = responseCode;
        }

        _processedCount = _processedCount + 1;
        if (_totalToDownload > 0) {
            var pct = 20 + ((78 * _processedCount) / _totalToDownload);
            if (pct > 99) { pct = 99; }
            Communications.notifySyncProgress(pct);
        }
        downloadNextEpisode();
    }
}
