import Toybox.Application.Storage;
import Toybox.Communications;
import Toybox.Lang;
import Toybox.Media;
import Toybox.Time;

class Podcast2SyncDelegate extends Communications.SyncDelegate {
    private var _queue as Array<String>;
    private var _totalToDownload as Number;
    private var _downloadedCount as Number;
    private var _currentEpId as String?;

    public function initialize() {
        SyncDelegate.initialize();
        _queue = [] as Array<String>;
        _totalToDownload = 0;
        _downloadedCount = 0;
        _currentEpId = null;
    }

    public function isSyncNeeded() as Boolean {
        return true;
    }

    public function onStartSync() as Void {
        Communications.notifySyncProgress(5);
        uploadPendingReports();
    }

    public function onStopSync() as Void {
        Communications.cancelAllRequests();
        Communications.notifySyncComplete(null);
    }

    private function uploadPendingReports() as Void {
        var reports = Storage.getValue(Podcast2Store.KEY_REPORTS);
        var serverUrl = Podcast2Store.getServerUrl();
        if (reports instanceof Array && reports.size() > 0 && serverUrl.find("http") == 0) {
            var options = {
                :method => Communications.HTTP_REQUEST_METHOD_POST,
                :headers => {
                    "Content-Type" => Communications.REQUEST_CONTENT_TYPE_JSON,
                    "Authorization" => "Bearer " + Podcast2Store.getSyncKey()
                },
                :responseType => Communications.HTTP_RESPONSE_CONTENT_TYPE_JSON
            };
            Communications.makeWebRequest(
                serverUrl + "/api/v1/garmin/report",
                { "reports" => reports },
                options,
                method(:onReportsUploaded)
            );
        } else {
            fetchRemoteManifest();
        }
    }

    public function onReportsUploaded(responseCode as Number, data as Dictionary or String or Null) as Void {
        if (responseCode >= 200 && responseCode < 300) {
            Storage.setValue(Podcast2Store.KEY_REPORTS, []);
        }
        fetchRemoteManifest();
    }

    private function fetchRemoteManifest() as Void {
        Communications.notifySyncProgress(15);
        var serverUrl = Podcast2Store.getServerUrl();
        var options = {
            :method => Communications.HTTP_REQUEST_METHOD_GET,
            :headers => {
                "Authorization" => "Bearer " + Podcast2Store.getSyncKey()
            },
            :responseType => Communications.HTTP_RESPONSE_CONTENT_TYPE_JSON
        };
        Communications.makeWebRequest(
            serverUrl + "/api/v1/garmin/sync?syncKey=" + Podcast2Store.getSyncKey(),
            null,
            options,
            method(:onManifestReceived)
        );
    }

    public function onManifestReceived(responseCode as Number, data as Dictionary or String or Null) as Void {
        if (responseCode == 200 && data instanceof Dictionary) {
            var remotePls = data["playlists"];
            var remoteEps = data["episodes"];
            if (remotePls instanceof Array && remotePls.size() > 0) {
                Storage.setValue(Podcast2Store.KEY_PLAYLISTS, remotePls);
            }
            if (remoteEps instanceof Array) {
                var epMap = Podcast2Store.getEpisodesMap();
                for (var i = 0; i < remoteEps.size(); i++) {
                    var item = remoteEps[i] as Dictionary;
                    var id = item["id"] as String;
                    if (id != null) {
                        epMap[id] = item;
                    }
                }
                Storage.setValue(Podcast2Store.KEY_EPISODES, epMap);
            }
            pruneOrphanedDownloads();
        }

        _queue = Podcast2Store.getPendingDownloadIds();
        _totalToDownload = _queue.size();
        _downloadedCount = 0;

        if (_totalToDownload == 0) {
            Storage.setValue(Podcast2Store.KEY_LAST_SYNC, "OK");
            Communications.notifySyncProgress(100);
            Communications.notifySyncComplete(null);
        } else {
            downloadNextEpisode();
        }
    }

    // Free space on watch: delete cached items no longer in any selected playlist
    private function pruneOrphanedDownloads() as Void {
        var pls = Podcast2Store.getPlaylists();
        var maxEp = Podcast2Store.getMaxEpisodes();
        var wanted = [] as Array<String>;

        for (var i = 0; i < pls.size(); i++) {
            var pl = pls[i] as Dictionary;
            var ids = pl["episodeIds"] as Array;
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
            Storage.setValue(Podcast2Store.KEY_LAST_SYNC, "OK");
            Communications.notifySyncProgress(100);
            Communications.notifySyncComplete(null);
            return;
        }

        _currentEpId = _queue[0];
        _queue = _queue.slice(1, null) as Array<String>;

        var eps = Podcast2Store.getEpisodesMap();
        var info = eps[_currentEpId] as Dictionary?;
        if (info == null || info["audioUrl"] == null) {
            downloadNextEpisode();
            return;
        }

        var audioUrl = info["audioUrl"] as String;
        var options = {
            :method => Communications.HTTP_REQUEST_METHOD_GET,
            :responseType => Communications.HTTP_RESPONSE_CONTENT_TYPE_AUDIO,
            :mediaEncoding => Media.ENCODING_MP3
        };
        Communications.makeWebRequest(audioUrl, null, options, method(:onAudioDownloaded));
    }

    public function onAudioDownloaded(responseCode as Number, data as Media.ContentRef or Dictionary or String or Null) as Void {
        if (responseCode == 200 && data instanceof Media.ContentRef && _currentEpId != null) {
            var refs = Podcast2Store.getCachedRefs();
            refs[_currentEpId as String] = data.getId();
            Storage.setValue(Podcast2Store.KEY_CACHED_REFS, refs);
        }

        _downloadedCount = _downloadedCount + 1;
        if (_totalToDownload > 0) {
            var pct = 20 + ((78 * _downloadedCount) / _totalToDownload);
            Communications.notifySyncProgress(pct);
        }
        downloadNextEpisode();
    }
}
