import Toybox.Application;
import Toybox.Application.Properties;
import Toybox.Application.Storage;
import Toybox.Lang;
import Toybox.Media;

module Podcast2Store {
    const DEFAULT_CLOUD_URL = "https://script.google.com/macros/s/AKfycbweddy3UdaRMTtlG4gxtBGMGd43-OIdZN7S-H2DsF5G6M_SWNcTKnwWzWGpDX9gYqL_Mg/exec";
    const DEFAULT_SYNC_CODE = "970454";

    const KEY_PLAYLISTS = "p2_playlists";
    const KEY_EPISODES = "p2_episodes";
    const KEY_CACHED_REFS = "p2_cached_refs";   // episodeId -> contentRefId
    const KEY_RESUME_POS = "p2_resume_pos";     // episodeId -> seconds
    const KEY_REPORTS = "p2_pending_reports";   // Array of Dictionaries
    const KEY_ACTIVE_PL = "p2_active_pl";
    const KEY_SYNC_CODE = "p2_sync_code_v2";
    const KEY_LAST_SYNC = "p2_last_sync";

    function ensureDefaults() as Void {
        if (Storage.getValue(KEY_PLAYLISTS) == null) {
            var defaultPls = [
                {
                    "id" => "pl-correr",
                    "name" => "Correr",
                    "maxEpisodes" => 12,
                    "episodeIds" => []
                }
            ];
            Storage.setValue(KEY_PLAYLISTS, defaultPls);
        }
        if (Storage.getValue(KEY_EPISODES) == null) {
            Storage.setValue(KEY_EPISODES, {});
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
        if (Storage.getValue(KEY_LAST_SYNC) == null) {
            Storage.setValue(KEY_LAST_SYNC, "Pulsa Sincronizar Wi-Fi");
        }
    }

    function getServerUrl() as String {
        try {
            var v = Properties.getValue("ServerUrl");
            if (v instanceof String && v.length() > 8) {
                // Auto-migrate from v1.0 static github.io placeholder to real Cloud Sync URL
                if (v.find("github.io") == null) {
                    return v;
                }
            }
        } catch (e) {}
        return DEFAULT_CLOUD_URL;
    }

    function getSyncKey() as String {
        var localCode = Storage.getValue(KEY_SYNC_CODE);
        if (localCode instanceof String && localCode.length() >= 4) {
            return localCode;
        }
        try {
            var v = Properties.getValue("SyncKey");
            if (v instanceof String && v.length() >= 4 && !v.equals("demo-edu-970")) {
                return v;
            }
        } catch (e) {}
        return DEFAULT_SYNC_CODE;
    }

    function setSyncKey(newCode as String) as Void {
        Storage.setValue(KEY_SYNC_CODE, newCode);
        try {
            Properties.setValue("SyncKey", newCode);
        } catch (e) {}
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
        var eps = getEpisodesMap();
        var refs = getCachedRefs();
        var maxEp = getMaxEpisodes();
        var pending = [] as Array<String>;

        for (var i = 0; i < pls.size(); i++) {
            var pl = pls[i] as Dictionary;
            var ids = pl["episodeIds"] as Array?;
            if (ids != null) {
                var limit = ids.size();
                if (limit > maxEp) { limit = maxEp; }
                for (var j = 0; j < limit; j++) {
                    var epId = ids[j] as String;
                    if (refs[epId] == null && eps[epId] != null && pending.indexOf(epId) < 0) {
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

    function removeAndDeleteEpisode(epId as String) as Void {
        var pls = getPlaylists();
        for (var i = 0; i < pls.size(); i++) {
            var pl = pls[i] as Dictionary;
            var ids = pl["episodeIds"] as Array?;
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
