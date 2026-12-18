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

        // Top Header with active 6-digit Sync Code!
        dc.setColor(0x00B4D8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 11) / 100, Graphics.FONT_XTINY, "PODCAST 2 · COD " + Podcast2Store.getSyncKey(), Graphics.TEXT_JUSTIFY_CENTER);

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

        // Active Playlist Name
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 25) / 100, Graphics.FONT_MEDIUM, plName, Graphics.TEXT_JUSTIFY_CENTER);

        // Ready vs Total Episodes in Playlist
        var statusColor = (readyCount == totalInPl && totalInPl > 0) ? 0x22C55E : 0xF97316;
        dc.setColor(statusColor, Graphics.COLOR_TRANSPARENT);
        var readyStr = readyCount.toString() + "/" + totalInPl.toString() + " descargados";
        dc.drawText(cx, (h * 42) / 100, Graphics.FONT_SMALL, readyStr, Graphics.TEXT_JUSTIFY_CENTER);

        // Exact last sync status / diagnostic line
        var lastStatus = Storage.getValue(Podcast2Store.KEY_LAST_SYNC);
        var statusLine = (lastStatus instanceof String) ? lastStatus : "Pulsa Sincronizar Wi-Fi";
        dc.setColor(0x94A3B8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 56) / 100, Graphics.FONT_XTINY, statusLine, Graphics.TEXT_JUSTIFY_CENTER);

        dc.setColor(0x26334D, Graphics.COLOR_TRANSPARENT);
        dc.drawLine((w * 20) / 100, (h * 68) / 100, (w * 80) / 100, (h * 68) / 100);

        dc.setColor(0x00B4D8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 73) / 100, Graphics.FONT_TINY, "START: Sincronizar / Opciones", Graphics.TEXT_JUSTIFY_CENTER);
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
        var code = Podcast2Store.getSyncKey();
        var menu = new WatchUi.Menu2({ :title => "Cod: " + code });
        menu.addItem(new WatchUi.MenuItem(WatchUi.loadResource(Rez.Strings.SyncWifi) as String, "Traer lista Correr por Wi-Fi", "sync", null));
        menu.addItem(new WatchUi.MenuItem(WatchUi.loadResource(Rez.Strings.PlayActive) as String, "Abrir reproductor Garmin", "play", null));
        menu.addItem(new WatchUi.MenuItem(WatchUi.loadResource(Rez.Strings.PlaylistsMenu) as String, "Ver episodios descargados", "lists", null));
        menu.addItem(new WatchUi.MenuItem("Codigo Sync: " + code, "Cambiar codigo 6 digitos", "pair", null));
        WatchUi.pushView(menu, new Podcast2MainMenuDelegate(), WatchUi.SLIDE_UP);
    }
}

class Podcast2MainMenuDelegate extends WatchUi.Menu2InputDelegate {
    public function initialize() {
        Menu2InputDelegate.initialize();
    }

    public function onSelect(item as WatchUi.MenuItem) as Void {
        var id = item.getId();
        if ("sync".equals(id)) {
            // Launch Wi-Fi Sync Mode directly WITHOUT popView race condition!
            if (Communications has :startSync2) {
                Communications.startSync2({ :message => "Sincronizando Correr..." });
            } else {
                Communications.startSync();
            }
        } else if ("play".equals(id)) {
            var pl = Podcast2Store.getActivePlaylist();
            var plId = (pl != null && pl["id"] != null) ? pl["id"] : "pl-correr";
            Media.startPlayback(plId as Application.PersistableType);
        } else if ("lists".equals(id)) {
            openPlaylistsSubMenu();
        } else if ("pair".equals(id)) {
            var pView = new Podcast2CodeEditorView();
            WatchUi.pushView(pView, new Podcast2CodeEditorDelegate(pView), WatchUi.SLIDE_LEFT);
        }
    }

    private function openPlaylistsSubMenu() as Void {
        var pls = Podcast2Store.getPlaylists();
        var eps = Podcast2Store.getEpisodesMap();
        var refs = Podcast2Store.getCachedRefs();
        var menu = new WatchUi.Menu2({ :title => "Listas" });

        for (var i = 0; i < pls.size(); i++) {
            var pl = pls[i] as Dictionary;
            var name = (pl["name"] != null) ? (pl["name"] as String) : "Correr";
            var ids = pl["episodeIds"] as Array?;
            var count = (ids != null) ? ids.size() : 0;
            menu.addItem(new WatchUi.MenuItem("[Lista] " + name, count.toString() + " en la nube", "pl:" + (pl["id"] as String), null));

            if (ids != null) {
                var maxEp = Podcast2Store.getMaxEpisodes();
                var limit = ids.size();
                if (limit > maxEp) { limit = maxEp; }
                for (var j = 0; j < limit; j++) {
                    var epId = ids[j] as String;
                    var info = eps[epId] as Dictionary?;
                    var epTitle = (info != null && info["title"] != null) ? (info["title"] as String) : epId;
                    var subLbl = (refs[epId] != null) ? "Descargado OK (Tocar)" : "Falta sincronizar Wi-Fi";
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
                Media.startPlayback(epId as Application.PersistableType);
            } else {
                if (Communications has :startSync2) {
                    Communications.startSync2({ :message => "Descargando episodio..." });
                } else {
                    Communications.startSync();
                }
            }
        }
    }
}

// Interactive 6-digit Sync Code Editor right on the Garmin 970 watch!
// UP / DOWN changes current digit (0-9), START moves to next digit and saves!
class Podcast2CodeEditorView extends WatchUi.View {
    public var digits as Array<Number>;
    public var cursor as Number;

    public function initialize() {
        View.initialize();
        digits = [9, 7, 0, 4, 5, 4];
        cursor = 0;

        var current = Podcast2Store.getSyncKey();
        var chars = current.toCharArray();
        for (var i = 0; i < 6 && i < chars.size(); i++) {
            var c = chars[i].toNumber() - 48; // '0' == 48
            if (c >= 0 && c <= 9) {
                digits[i] = c;
            }
        }
    }

    public function adjustDigit(delta as Number) as Void {
        var v = digits[cursor] + delta;
        if (v > 9) { v = 0; }
        if (v < 0) { v = 9; }
        digits[cursor] = v;
        WatchUi.requestUpdate();
    }

    public function nextOrSave() as Boolean {
        if (cursor < 5) {
            cursor = cursor + 1;
            WatchUi.requestUpdate();
            return false;
        }
        var built = "";
        for (var i = 0; i < 6; i++) {
            built = built + digits[i].toString();
        }
        Podcast2Store.setSyncKey(built);
        Storage.setValue(Podcast2Store.KEY_LAST_SYNC, "Cod guardado: " + built);
        return true;
    }

    public function onUpdate(dc as Graphics.Dc) as Void {
        var w = dc.getWidth();
        var h = dc.getHeight();
        var cx = w / 2;

        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_BLACK);
        dc.clear();

        dc.setColor(0x00B4D8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 16) / 100, Graphics.FONT_TINY, "CODIGO SYNC (PC/MOVIL)", Graphics.TEXT_JUSTIFY_CENTER);

        dc.setColor(0x94A3B8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 30) / 100, Graphics.FONT_XTINY, "UP/DOWN: Numero · START: Sig.", Graphics.TEXT_JUSTIFY_CENTER);

        var startX = (w * 17) / 100;
        var stepX = (w * 13) / 100;
        var yPos = (h * 45) / 100;

        for (var i = 0; i < 6; i++) {
            var x = startX + (i * stepX);
            if (i == cursor) {
                dc.setColor(0xF97316, Graphics.COLOR_TRANSPARENT);
                dc.drawLine(x - 12, yPos + 48, x + 12, yPos + 48);
            } else {
                dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
            }
            dc.drawText(x, yPos, Graphics.FONT_NUMBER_MEDIUM, digits[i].toString(), Graphics.TEXT_JUSTIFY_CENTER);
        }

        var stepHint = (cursor < 5) ? ("Digito " + (cursor + 1).toString() + "/6") : "START: Guardar codigo";
        dc.setColor(0x86EFAC, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 74) / 100, Graphics.FONT_XTINY, stepHint, Graphics.TEXT_JUSTIFY_CENTER);
    }
}

class Podcast2CodeEditorDelegate extends WatchUi.BehaviorDelegate {
    private var _view as Podcast2CodeEditorView;

    public function initialize(view as Podcast2CodeEditorView) {
        BehaviorDelegate.initialize();
        _view = view;
    }

    public function onPreviousPage() as Boolean {
        _view.adjustDigit(1);
        return true;
    }

    public function onNextPage() as Boolean {
        _view.adjustDigit(-1);
        return true;
    }

    public function onSelect() as Boolean {
        var done = _view.nextOrSave();
        if (done) {
            WatchUi.popView(WatchUi.SLIDE_RIGHT);
        }
        return true;
    }
}
