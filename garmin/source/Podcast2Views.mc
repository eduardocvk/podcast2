import Toybox.Application;
import Toybox.Application.Storage;
import Toybox.Communications;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Media;
import Toybox.WatchUi;

// Playrun-inspired round AMOLED view optimized for Garmin Forerunner 970 (454x454)
class Podcast2HomeView extends WatchUi.View {

    public function initialize() {
        View.initialize();
        Podcast2Store.ensureDefaults();
    }

    public function onUpdate(dc as Graphics.Dc) as Void {
        var w = dc.getWidth();
        var h = dc.getHeight();
        var cx = w / 2;

        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_BLACK);
        dc.clear();

        // Top Accent Header
        dc.setColor(0x00B4D8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 11) / 100, Graphics.FONT_XTINY, "PODCAST 2 · FR970", Graphics.TEXT_JUSTIFY_CENTER);

        var pl = Podcast2Store.getActivePlaylist();
        var plName = "Correr";
        var totalInPl = 0;
        var readyCount = 0;
        var refs = Podcast2Store.getCachedRefs();

        if (pl != null) {
            if (pl["name"] != null) { plName = pl["name"] as String; }
            var ids = pl["episodeIds"] as Array?;
            if (ids != null) {
                totalInPl = ids.size();
                var maxEp = Podcast2Store.getMaxEpisodes();
                if (totalInPl > maxEp) { totalInPl = maxEp; }
                for (var i = 0; i < totalInPl; i++) {
                    if (refs[ids[i]] != null) {
                        readyCount = readyCount + 1;
                    }
                }
            }
        }

        // Active Playlist Name (Playrun bold central focus)
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 26) / 100, Graphics.FONT_MEDIUM, plName, Graphics.TEXT_JUSTIFY_CENTER);

        // Ready vs Max Episodes pill
        var statusColor = (readyCount == totalInPl && totalInPl > 0) ? 0x22C55E : 0xF97316;
        dc.setColor(statusColor, Graphics.COLOR_TRANSPARENT);
        var readyStr = readyCount.toString() + "/" + totalInPl.toString() + " listos (max " + Podcast2Store.getMaxEpisodes().toString() + ")";
        dc.drawText(cx, (h * 43) / 100, Graphics.FONT_SMALL, readyStr, Graphics.TEXT_JUSTIFY_CENTER);

        // Pending warning if needed (Row 75: Aviso de episodios pendientes)
        var pending = Podcast2Store.getPendingDownloadIds();
        if (pending.size() > 0) {
            dc.setColor(0xF97316, Graphics.COLOR_TRANSPARENT);
            dc.drawText(cx, (h * 57) / 100, Graphics.FONT_XTINY, pending.size().toString() + " ep. pendientes Wi-Fi", Graphics.TEXT_JUSTIFY_CENTER);
        } else {
            dc.setColor(0x86EFAC, Graphics.COLOR_TRANSPARENT);
            dc.drawText(cx, (h * 57) / 100, Graphics.FONT_XTINY, "Todo sincronizado offline", Graphics.TEXT_JUSTIFY_CENTER);
        }

        // Divider line
        dc.setColor(0x26334D, Graphics.COLOR_TRANSPARENT);
        dc.drawLine((w * 20) / 100, (h * 69) / 100, (w * 80) / 100, (h * 69) / 100);

        // Action hint
        dc.setColor(0x00B4D8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 74) / 100, Graphics.FONT_TINY, "START: Opciones / Escuchar", Graphics.TEXT_JUSTIFY_CENTER);
    }
}

class Podcast2HomeDelegate extends WatchUi.BehaviorDelegate {
    private var _view as Podcast2HomeView;

    public function initialize(view as Podcast2HomeView) {
        BehaviorDelegate.initialize();
        _view = view;
    }

    public function onSelect() as Boolean {
        openMainMenu();
        return true;
    }

    public function onMenu() as Boolean {
        openMainMenu();
        return true;
    }

    private function openMainMenu() as Void {
        var menu = new WatchUi.Menu2({ :title => "Podcast 2" });
        menu.addItem(new WatchUi.MenuItem(WatchUi.loadResource(Rez.Strings.PlayActive) as String, "Reproductor Garmin", "play", null));
        menu.addItem(new WatchUi.MenuItem(WatchUi.loadResource(Rez.Strings.SyncWifi) as String, "Subir progreso y bajar MP3", "sync", null));
        menu.addItem(new WatchUi.MenuItem(WatchUi.loadResource(Rez.Strings.PlaylistsMenu) as String, "Elegir lista o episodio", "lists", null));
        menu.addItem(new WatchUi.MenuItem(WatchUi.loadResource(Rez.Strings.PairAccount) as String, "Codigo 6 digitos", "pair", null));
        WatchUi.pushView(menu, new Podcast2MainMenuDelegate(), WatchUi.SLIDE_UP);
    }
}

class Podcast2MainMenuDelegate extends WatchUi.Menu2InputDelegate {
    public function initialize() {
        Menu2InputDelegate.initialize();
    }

    public function onSelect(item as WatchUi.MenuItem) as Void {
        var id = item.getId();
        if ("play".equals(id)) {
            var pl = Podcast2Store.getActivePlaylist();
            var plId = (pl != null) ? pl["id"] : "pl-correr";
            Media.startPlayback(plId as Application.PersistableType);
        } else if ("sync".equals(id)) {
            WatchUi.popView(WatchUi.SLIDE_DOWN);
            Communications.startSync();
        } else if ("lists".equals(id)) {
            openPlaylistsSubMenu();
        } else if ("pair".equals(id)) {
            var pView = new Podcast2PairingView();
            WatchUi.pushView(pView, new Podcast2PairingDelegate(pView), WatchUi.SLIDE_LEFT);
        }
    }

    private function openPlaylistsSubMenu() as Void {
        var pls = Podcast2Store.getPlaylists();
        var eps = Podcast2Store.getEpisodesMap();
        var refs = Podcast2Store.getCachedRefs();
        var menu = new WatchUi.Menu2({ :title => "Listas" });

        for (var i = 0; i < pls.size(); i++) {
            var pl = pls[i] as Dictionary;
            var name = pl["name"] as String;
            var ids = pl["episodeIds"] as Array?;
            var count = (ids != null) ? ids.size() : 0;
            menu.addItem(new WatchUi.MenuItem("[Lista] " + name, count.toString() + " episodios", "pl:" + (pl["id"] as String), null));

            if (ids != null) {
                var maxEp = Podcast2Store.getMaxEpisodes();
                var limit = ids.size();
                if (limit > maxEp) { limit = maxEp; }
                for (var j = 0; j < limit; j++) {
                    var epId = ids[j] as String;
                    var info = eps[epId] as Dictionary?;
                    var epTitle = (info != null && info["title"] != null) ? (info["title"] as String) : epId;
                    var subLbl = (refs[epId] != null) ? "Listo offline" : "Pendiente Wi-Fi";
                    menu.addItem(new WatchUi.MenuItem(epTitle, subLbl, "ep:" + epId, null));
                }
            }
        }
        WatchUi.pushView(menu, new Podcast2PlaylistsSubDelegate(), WatchUi.SLIDE_LEFT);
    }
}

class Podcast2PlaylistsSubDelegate extends WatchUi.Menu2InputDelegate {
    public function initialize() {
        Menu2InputDelegate.initialize();
    }

    public function onSelect(item as WatchUi.MenuItem) as Void {
        var rawId = item.getId() as String;
        if (rawId.find("pl:") == 0) {
            var plId = rawId.substring(3, rawId.length());
            Storage.setValue(Podcast2Store.KEY_ACTIVE_PL, plId);
            WatchUi.popView(WatchUi.SLIDE_RIGHT);
            WatchUi.requestUpdate();
        } else if (rawId.find("ep:") == 0) {
            var epId = rawId.substring(3, rawId.length());
            var refs = Podcast2Store.getCachedRefs();
            if (refs[epId] != null) {
                Media.startPlayback(epId);
            } else {
                Communications.startSync();
            }
        }
    }
}

class Podcast2PairingView extends WatchUi.View {
    public function initialize() {
        View.initialize();
        requestRemoteCodeIfPossible();
    }

    public function requestRemoteCodeIfPossible() as Void {
        var serverUrl = Podcast2Store.getServerUrl();
        if (serverUrl.find("http") == 0) {
            var options = {
                :method => Communications.HTTP_REQUEST_METHOD_POST,
                :headers => { "Content-Type" => Communications.REQUEST_CONTENT_TYPE_JSON },
                :responseType => Communications.HTTP_RESPONSE_CONTENT_TYPE_JSON
            };
            Communications.makeWebRequest(
                serverUrl + "/api/v1/garmin/pair/request",
                { "model" => "Garmin Forerunner 970" },
                options,
                method(:onCodeReceived)
            );
        }
    }

    public function onCodeReceived(responseCode as Number, data as Dictionary or String or Null) as Void {
        if (responseCode == 200 && data instanceof Dictionary) {
            if (data["code"] != null) {
                Storage.setValue(Podcast2Store.KEY_PAIR_CODE, data["code"].toString());
            }
            if (data["deviceToken"] != null) {
                Storage.setValue(Podcast2Store.KEY_DEVICE_TOKEN, data["deviceToken"].toString());
            }
            WatchUi.requestUpdate();
        }
    }

    public function onUpdate(dc as Graphics.Dc) as Void {
        var w = dc.getWidth();
        var h = dc.getHeight();
        var cx = w / 2;

        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_BLACK);
        dc.clear();

        dc.setColor(0x00B4D8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 18) / 100, Graphics.FONT_TINY, "VINCULAR CUENTA", Graphics.TEXT_JUSTIFY_CENTER);

        dc.setColor(0x94A3B8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 33) / 100, Graphics.FONT_XTINY, "Introduce en Web o Android:", Graphics.TEXT_JUSTIFY_CENTER);

        var code = Storage.getValue(Podcast2Store.KEY_PAIR_CODE);
        var codeStr = (code != null) ? code.toString() : Podcast2Store.generateLocalPairCode();
        dc.setColor(0xF97316, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 47) / 100, Graphics.FONT_NUMBER_MEDIUM, codeStr, Graphics.TEXT_JUSTIFY_CENTER);

        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 74) / 100, Graphics.FONT_XTINY, "START: Nuevo codigo", Graphics.TEXT_JUSTIFY_CENTER);
    }
}

class Podcast2PairingDelegate extends WatchUi.BehaviorDelegate {
    private var _view as Podcast2PairingView;

    public function initialize(view as Podcast2PairingView) {
        BehaviorDelegate.initialize();
        _view = view;
    }

    public function onSelect() as Boolean {
        Podcast2Store.generateLocalPairCode();
        _view.requestRemoteCodeIfPossible();
        WatchUi.requestUpdate();
        return true;
    }
}
