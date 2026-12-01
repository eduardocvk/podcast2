import Toybox.Application;
import Toybox.Application.Properties;
import Toybox.Application.Storage;
import Toybox.Lang;
import Toybox.Math;
import Toybox.Media;

module Podcast2Store {
    const KEY_PLAYLISTS = "p2_playlists";
    const KEY_EPISODES = "p2_episodes";
    const KEY_CACHED_REFS = "p2_cached_refs";   // episodeId -> contentRefId
    const KEY_RESUME_POS = "p2_resume_pos";     // episodeId -> seconds
    const KEY_REPORTS = "p2_pending_reports";   // Array of Dictionaries
    const KEY_ACTIVE_PL = "p2_active_pl";
    const KEY_PAIR_CODE = "p2_pair_code";
    const KEY_DEVICE_TOKEN = "p2_dev_token";
    const KEY_LAST_SYNC = "p2_last_sync";

    function ensureDefaults() as Void {
        if (Storage.getValue(KEY_PLAYLISTS) == null) {
            var defaultPls = [
                {
                    "id" => "pl-correr",
                    "name" => "Correr",
                    "maxEpisodes" => 12,
                    "episodeIds" => ["ep-running-focus-01", "ep-historia-maraton-02"]
                }
            ];
            Storage.setValue(KEY_PLAYLISTS, defaultPls);
        }
        if (Storage.getValue(KEY_EPISODES) == null) {
            var defaultEps = {
                "ep-running-focus-01" => {
                    "id" => "ep-running-focus-01",
                    "title" => "Foco mental en tiradas largas",
                    "podcast" => "Entiende Tu Mente",
                    "durationSec" => 1260,
                    "audioUrl" => "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
                },
                "ep-historia-maraton-02" => {
                    "id" => "ep-historia-maraton-02",
                    "title" => "De Filipides al GPS moderno",
                    "podcast" => "La ContraCronica",
                    "durationSec" => 2140,
                    "audioUrl" => "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
                }
            };
            Storage.setValue(KEY_EPISODES, defaultEps);
        }
        if (Storage.getValue(KEY_CACHED_REFS) == null) {
            Storage.setValue(KEY_CACHED_REFS, {});
        }
        if (Storage.getValue(KEY_RESUME_POS) == null) {
            Storage.setValue(KEY_RESUME_POS, {});
        }
        if (Storage.getValue(KEY_REPORTS) == null) {
            Storage.setValue(KEY_REPORTS, []);
        }
        if (Storage.getValue(KEY_ACTIVE_PL) == null) {
            Storage.setValue(KEY_ACTIVE_PL, "pl-correr");
        }
        if (Storage.getValue(KEY_PAIR_CODE) == null) {
            generateLocalPairCode();
        }
    }

    function generateLocalPairCode() as String {
        var n = 100000 + (Math.rand() % 900000);
        if (n < 100000) { n = n + 100000; }
        var code = n.format("%06d");
        Storage.setValue(KEY_PAIR_CODE, code);
        return code;
    }

    function getServerUrl() as String {
        try {
            var v = Properties.getValue("ServerUrl");
            if (v instanceof String && v.length() > 0) {
                return v;
            }
        } catch (e) {}
        return "https://eduardocvk.github.io/podcast2";
    }

    function getSyncKey() as String {
        try {
            var v = Properties.getValue("SyncKey");
            if (v instanceof String && v.length() > 0) {
                return v;
            }
        } catch (e) {}
        return "demo-edu-970";
    }

    function getMaxEpisodes() as Number {
        try {
            var v = Properties.getValue("MaxEpisodes");
            if (v instanceof Number && v > 0) {
                return v;
            }
        } catch (e) {}
        return 12;
    }

    function getPlaylists() as Array {
        ensureDefaults();
        var pls = Storage.getValue(KEY_PLAYLISTS);
        if (pls instanceof Array) {
            return pls;
        }
        return [];
    }

    function getEpisodesMap() as Dictionary {
        ensureDefaults();
        var eps = Storage.getValue(KEY_EPISODES);
        if (eps instanceof Dictionary) {
            return eps;
        }
        return {};
    }

    function getCachedRefs() as Dictionary {
        var refs = Storage.getValue(KEY_CACHED_REFS);
        if (refs instanceof Dictionary) {
            return refs;
        }
        return {};
    }

    function getActivePlaylist() as Dictionary? {
        var pls = getPlaylists();
        var activeId = Storage.getValue(KEY_ACTIVE_PL);
        for (var i = 0; i < pls.size(); i++) {
            var pl = pls[i] as Dictionary;
            if (pl["id"] != null && pl["id"].equals(activeId)) {
                return pl;
            }
        }
        if (pls.size() > 0) {
            return pls[0] as Dictionary;
        }
        return null;
    }

    function getPendingDownloadIds() as Array<String> {
        var pls = getPlaylists();
        var refs = getCachedRefs();
        var maxEp = getMaxEpisodes();
        var pending = [] as Array<String>;

        for (var i = 0; i < pls.size(); i++) {
            var pl = pls[i] as Dictionary;
            var ids = pl["episodeIds"] as Array;
            if (ids != null) {
                var limit = ids.size();
                if (limit > maxEp) { limit = maxEp; }
                for (var j = 0; j < limit; j++) {
                    var epId = ids[j] as String;
                    if (refs[epId] == null && pending.indexOf(epId) < 0) {
                        pending.add(epId);
                    }
                }
            }
        }
        return pending;
    }

    function findEpisodeIdByRefId(refId as Object) as String? {
        var refs = getCachedRefs();
        var keys = refs.keys();
        for (var i = 0; i < keys.size(); i++) {
            var epId = keys[i] as String;
            if (refs[epId] != null && refs[epId].equals(refId)) {
                return epId;
            }
        }
        return null;
    }

    function recordProgress(epId as String, positionSec as Number, completed as Boolean) as Void {
        var posMap = Storage.getValue(KEY_RESUME_POS);
        if (!(posMap instanceof Dictionary)) { posMap = {}; }
        posMap[epId] = completed ? 0 : positionSec;
        Storage.setValue(KEY_RESUME_POS, posMap);

        var reports = Storage.getValue(KEY_REPORTS);
        if (!(reports instanceof Array)) { reports = []; }
        reports.add({
            "episodeId" => epId,
            "positionSec" => completed ? 0 : positionSec,
            "completed" => completed
        });
        Storage.setValue(KEY_REPORTS, reports);

        if (completed) {
            removeAndDeleteEpisode(epId);
        }
    }

    // Rule Row 23: Al terminar un episodio -> Quitar de la playlist y borrar si esta descargado
    function removeAndDeleteEpisode(epId as String) as Void {
        var pls = getPlaylists();
        for (var i = 0; i < pls.size(); i++) {
            var pl = pls[i] as Dictionary;
            var ids = pl["episodeIds"] as Array;
            if (ids != null) {
                var filtered = [];
                for (var j = 0; j < ids.size(); j++) {
                    if (!ids[j].equals(epId)) {
                        filtered.add(ids[j]);
                    }
                }
                pl["episodeIds"] = filtered;
            }
        }
        Storage.setValue(KEY_PLAYLISTS, pls);

        var refs = getCachedRefs();
        var refId = refs[epId];
        if (refId != null) {
            try {
                var cref = new Media.ContentRef(refId, Media.CONTENT_TYPE_AUDIO);
                Media.deleteCachedItem(cref);
            } catch (e) {}
            refs.remove(epId);
            Storage.setValue(KEY_CACHED_REFS, refs);
        }
    }
}
