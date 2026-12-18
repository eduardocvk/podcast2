import Toybox.Application;
import Toybox.Application.Storage;
import Toybox.Communications;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Media;
import Toybox.WatchUi;

// High-fidelity AMOLED UI matching the interactive Mockup & Playrun aesthetic
// Supports both 5-button navigation (UP/DOWN/START) and Touchscreen (Tap & Swipe) on Forerunner 970!
class Podcast2HomeView extends WatchUi.View {
    public var selectedIdx as Number;
    public var rows as Array<Dictionary>;
    private var _cardTopY as Array<Number>;
    private var _cardBotY as Array<Number>;
    private var _visibleIndices as Array<Number>;

    public function initialize() {
        View.initialize();
        Podcast2Store.ensureDefaults();
        selectedIdx = 0;
        rows = [] as Array<Dictionary>;
        _cardTopY = [] as Array<Number>;
        _cardBotY = [] as Array<Number>;
        _visibleIndices = [] as Array<Number>;
        rebuildRows();
    }

    public function rebuildRows() as Void {
        rows = [] as Array<Dictionary>;
        var pl = Podcast2Store.getActivePlaylist();
        var eps = Podcast2Store.getEpisodesMap();
        var refs = Podcast2Store.getCachedRefs();
        var posMap = Storage.getValue(Podcast2Store.KEY_RESUME_POS);
        if (!(posMap instanceof Dictionary)) { posMap = {}; }

        var plName = "Correr";
        var totalInPl = 0;
        var readyCount = 0;
        var epIds = [] as Array;

        if (pl != null) {
            if (pl["name"] != null) { plName = pl["name"] as String; }
            var rawIds = pl["episodeIds"] as Array?;
            if (rawIds != null) {
                epIds = rawIds;
                totalInPl = epIds.size();
                var maxEp = Podcast2Store.getMaxEpisodes();
                if (totalInPl > maxEp) { totalInPl = maxEp; }
                for (var i = 0; i < totalInPl; i++) {
                    if (refs[epIds[i]] != null) {
                        readyCount = readyCount + 1;
                    }
                }
            }
        }

        // Action 0: Primary Orange Pill Button (identical to Mockup!)
        rows.add({
            "kind" => "pill_play",
            "id" => "play",
            "title" => "▶ Escuchar " + plName,
            "sub" => (readyCount > 0) ? ("Reproductor Garmin (" + readyCount.toString() + " listos)") : "Sincroniza primero por Wi-Fi"
        });

        // Action 1: Wi-Fi Sync Card (identical to Mockup!)
        var lastSync = Storage.getValue(Podcast2Store.KEY_LAST_SYNC);
        var syncSub = (lastSync instanceof String) ? lastSync : "Sube progreso y descarga MP3";
        rows.add({
            "kind" => "card_sync",
            "id" => "sync",
            "title" => "Sincronizar por Wi-Fi",
            "sub" => syncSub
        });

        // Episode Cards right on the main scrollable canvas (identical to Mockup!)
        for (var j = 0; j < totalInPl; j++) {
            var epId = epIds[j] as String;
            var info = eps[epId] as Dictionary?;
            var epTitle = (info != null && info["title"] != null) ? (info["title"] as String) : ("Episodio " + (j + 1).toString());
            var durSec = (info != null && info["durationSec"] instanceof Number) ? (info["durationSec"] as Number) : 1200;
            var durMin = (durSec / 60);
            if (durMin < 1) { durMin = 1; }
            var isReady = (refs[epId] != null);
            var resumeSec = (posMap[epId] instanceof Number) ? (posMap[epId] as Number) : 0;

            var statusTag = isReady ? "[Listo]" : "[Wi-Fi]";
            var subText = durMin.toString() + "m · " + statusTag;
            if (resumeSec > 0) {
                var rm = resumeSec / 60;
                var rs = resumeSec % 60;
                subText = durMin.toString() + "m · En " + rm.toString() + ":" + rs.format("%02d") + " " + statusTag;
            }

            rows.add({
                "kind" => "episode",
                "id" => "ep:" + epId,
                "title" => (j + 1).toString() + ". " + epTitle,
                "sub" => subText,
                "ready" => isReady
            });
        }

        // Switch Playlist Card (if user has multiple playlists)
        var allPls = Podcast2Store.getPlaylists();
        if (allPls.size() > 1) {
            rows.add({
                "kind" => "card",
                "id" => "switch_pl",
                "title" => "Cambiar lista (" + allPls.size().toString() + ")",
                "sub" => "Activa: " + plName
            });
        }

        // 6-Digit Sync Code Card (identical to Mockup!)
        var code = Podcast2Store.getSyncKey();
        var formattedCode = (code.length() == 6) ? (code.substring(0, 3) + " - " + code.substring(3, 6)) : code;
        rows.add({
            "kind" => "card_code",
            "id" => "pair",
            "title" => "Codigo: " + formattedCode,
            "sub" => "Vincular con PC y Android"
        });

        if (selectedIdx >= rows.size()) {
            selectedIdx = rows.size() - 1;
        }
        if (selectedIdx < 0) {
            selectedIdx = 0;
        }
    }

    public function moveCursor(delta as Number) as Void {
        rebuildRows();
        if (rows.size() == 0) { return; }
        selectedIdx = selectedIdx + delta;
        if (selectedIdx >= rows.size()) { selectedIdx = 0; }
        if (selectedIdx < 0) { selectedIdx = rows.size() - 1; }
        WatchUi.requestUpdate();
    }

    public function findTappedRow(tapY as Number) as Number {
        for (var i = 0; i < _visibleIndices.size(); i++) {
            if (tapY >= _cardTopY[i] && tapY <= _cardBotY[i]) {
                return _visibleIndices[i];
            }
        }
        return -1;
    }

    private function truncateText(str as String, maxChars as Number) as String {
        if (str.length() <= maxChars) {
            return str;
        }
        return str.substring(0, maxChars - 2) + "..";
    }

    public function onUpdate(dc as Graphics.Dc) as Void {
        rebuildRows();
        var w = dc.getWidth();
        var h = dc.getHeight();
        var cx = w / 2;

        if (dc has :setAntiAlias) {
            dc.setAntiAlias(true);
        }

        // Pure AMOLED Black Canvas
        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_BLACK);
        dc.clear();

        // Compute playlist stats for Hero Card & Outer Bezel Progress Ring
        var pl = Podcast2Store.getActivePlaylist();
        var refs = Podcast2Store.getCachedRefs();
        var plName = "Correr";
        var totalInPl = 0;
        var readyCount = 0;
        var maxEp = Podcast2Store.getMaxEpisodes();

        if (pl != null) {
            if (pl["name"] != null) { plName = pl["name"] as String; }
            var ids = pl["episodeIds"] as Array?;
            if (ids != null) {
                totalInPl = ids.size();
                if (totalInPl > maxEp) { totalInPl = maxEp; }
                for (var i = 0; i < totalInPl; i++) {
                    if (refs[ids[i]] != null) {
                        readyCount = readyCount + 1;
                    }
                }
            }
        }

        // 1. Outer Circular Bezel Track + Progress Arc (Playrun signature look!)
        var radius = (w / 2) - 5;
        dc.setPenWidth(5);
        dc.setColor(0x1E293B, Graphics.COLOR_TRANSPARENT);
        dc.drawCircle(cx, h / 2, radius);

        if (totalInPl > 0 && readyCount > 0) {
            var sweepDeg = (360 * readyCount) / totalInPl;
            if (sweepDeg < 12) { sweepDeg = 12; }
            var endDeg = 90 - sweepDeg;
            if (endDeg < 0) { endDeg = endDeg + 360; }
            var arcColor = (readyCount == totalInPl) ? 0x22C55E : 0x00B4D8;
            dc.setColor(arcColor, Graphics.COLOR_TRANSPARENT);
            if (sweepDeg >= 360) {
                dc.drawCircle(cx, h / 2, radius);
            } else {
                dc.drawArc(cx, h / 2, radius, Graphics.ARC_CLOCKWISE, 90, endDeg);
            }
        }
        dc.setPenWidth(1);

        // 2. Top Header: PODCAST 2 · FR970 (matching Mockup top line)
        var code = Podcast2Store.getSyncKey();
        dc.setColor(0x00B4D8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 6) / 100, Graphics.FONT_XTINY, "PODCAST 2 · COD " + code, Graphics.TEXT_JUSTIFY_CENTER);

        // 3. Hero Card: Active Playlist + Ready Ratio + Offline Badge (matching Mockup Hero box!)
        var heroX = (w * 14) / 100;
        var heroY = (h * 15) / 100;
        var heroW = (w * 72) / 100;
        var heroH = (h * 20) / 100;

        dc.setColor(0x111827, Graphics.COLOR_TRANSPARENT);
        dc.fillRoundedRectangle(heroX, heroY, heroW, heroH, 14);
        dc.setPenWidth(2);
        dc.setColor(0x00B4D8, Graphics.COLOR_TRANSPARENT);
        dc.drawRoundedRectangle(heroX, heroY, heroW, heroH, 14);
        dc.setPenWidth(1);

        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        var heroTitle = truncateText(plName, 14) + " (" + readyCount.toString() + "/" + totalInPl.toString() + ")";
        dc.drawText(cx, heroY + (heroH * 12) / 100, Graphics.FONT_SMALL, heroTitle, Graphics.TEXT_JUSTIFY_CENTER);

        var pendingCount = totalInPl - readyCount;
        if (totalInPl > 0 && pendingCount == 0) {
            dc.setColor(0x22C55E, Graphics.COLOR_TRANSPARENT);
            dc.drawText(cx, heroY + (heroH * 56) / 100, Graphics.FONT_XTINY, "✓ Offline OK (max " + maxEp.toString() + ")", Graphics.TEXT_JUSTIFY_CENTER);
        } else if (totalInPl == 0) {
            dc.setColor(0xF97316, Graphics.COLOR_TRANSPARENT);
            dc.drawText(cx, heroY + (heroH * 56) / 100, Graphics.FONT_XTINY, "Pulsa Sincronizar Wi-Fi", Graphics.TEXT_JUSTIFY_CENTER);
        } else {
            dc.setColor(0xF97316, Graphics.COLOR_TRANSPARENT);
            dc.drawText(cx, heroY + (heroH * 56) / 100, Graphics.FONT_XTINY, pendingCount.toString() + " ep. pendientes Wi-Fi", Graphics.TEXT_JUSTIFY_CENTER);
        }

        // 4. Two Visible Interactive Cards / Pills in the central viewport (Mockup stacked layout!)
        _cardTopY = [] as Array<Number>;
        _cardBotY = [] as Array<Number>;
        _visibleIndices = [] as Array<Number>;

        var windowStart = selectedIdx;
        if (windowStart > 0 && windowStart == rows.size() - 1 && rows.size() >= 2) {
            windowStart = rows.size() - 2;
        }

        var cardX = (w * 11) / 100;
        var cardW = (w * 78) / 100;
        var cardH = (h * 21) / 100;
        var gapY = (h * 3) / 100;
        var startY = (h * 38) / 100;

        for (var slot = 0; slot < 2; slot++) {
            var idx = windowStart + slot;
            if (idx >= rows.size()) { break; }

            var item = rows[idx];
            var isFocused = (idx == selectedIdx);
            var y = startY + (slot * (cardH + gapY));
            var kind = item["kind"] as String;
            var isPill = "pill_play".equals(kind);
            var cornerR = isPill ? (cardH / 2) : 12;

            // Card Fill & Border matching Mockup colors (#3B1D0A / #F97316 for Play pill; #161F33 / #26334D for rows)
            if (isPill) {
                dc.setColor(isFocused ? 0x431407 : 0x1E1B18, Graphics.COLOR_TRANSPARENT);
                dc.fillRoundedRectangle(cardX, y, cardW, cardH, cornerR);
                dc.setPenWidth(isFocused ? 3 : 1);
                dc.setColor(isFocused ? 0xF97316 : 0x7C2D12, Graphics.COLOR_TRANSPARENT);
                dc.drawRoundedRectangle(cardX, y, cardW, cardH, cornerR);
            } else {
                dc.setColor(isFocused ? 0x161F33 : 0x0F172A, Graphics.COLOR_TRANSPARENT);
                dc.fillRoundedRectangle(cardX, y, cardW, cardH, cornerR);
                dc.setPenWidth(isFocused ? 2 : 1);
                var borderCol = isFocused ? 0xF97316 : 0x26334D;
                if ("card_sync".equals(kind) && isFocused) { borderCol = 0x00B4D8; }
                dc.setColor(borderCol, Graphics.COLOR_TRANSPARENT);
                dc.drawRoundedRectangle(cardX, y, cardW, cardH, cornerR);
            }
            dc.setPenWidth(1);

            // Title & Subtitle inside card
            var titleCol = Graphics.COLOR_WHITE;
            if (isPill && isFocused) { titleCol = 0xFDBA74; }
            dc.setColor(titleCol, Graphics.COLOR_TRANSPARENT);
            dc.drawText(cx, y + (cardH * 12) / 100, Graphics.FONT_TINY, truncateText(item["title"] as String, 21), Graphics.TEXT_JUSTIFY_CENTER);

            var subCol = 0x94A3B8;
            if ("episode".equals(kind)) {
                subCol = (item["ready"] == true) ? 0x4ADE80 : 0xFB923C;
            } else if ("card_sync".equals(kind) && isFocused) {
                subCol = 0x67E8F9;
            }
            dc.setColor(subCol, Graphics.COLOR_TRANSPARENT);
            dc.drawText(cx, y + (cardH * 55) / 100, Graphics.FONT_XTINY, truncateText(item["sub"] as String, 26), Graphics.TEXT_JUSTIFY_CENTER);

            _cardTopY.add(y);
            _cardBotY.add(y + cardH);
            _visibleIndices.add(idx);
        }

        // 5. Bottom Footer Hint + Scroll Indicator (matching Mockup footer!)
        var posLabel = (selectedIdx + 1).toString() + "/" + rows.size().toString() + " · ▲/▼ · START";
        dc.setColor(0x94A3B8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 86) / 100, Graphics.FONT_XTINY, posLabel, Graphics.TEXT_JUSTIFY_CENTER);
    }
}

class Podcast2HomeDelegate extends WatchUi.BehaviorDelegate {
    private var _view as Podcast2HomeView;

    public function initialize(view as Podcast2HomeView) {
        BehaviorDelegate.initialize();
        _view = view;
    }

    public function onPreviousPage() as Boolean {
        _view.moveCursor(-1);
        return true;
    }

    public function onNextPage() as Boolean {
        _view.moveCursor(1);
        return true;
    }

    public function onSwipe(evt as WatchUi.SwipeEvent) as Boolean {
        var dir = evt.getDirection();
        if (dir == WatchUi.SWIPE_UP) {
            _view.moveCursor(1);
            return true;
        } else if (dir == WatchUi.SWIPE_DOWN) {
            _view.moveCursor(-1);
            return true;
        }
        return false;
    }

    public function onTap(evt as WatchUi.ClickEvent) as Boolean {
        var coords = evt.getCoordinates();
        var tappedIdx = _view.findTappedRow(coords[1]);
        if (tappedIdx >= 0) {
            _view.selectedIdx = tappedIdx;
            WatchUi.requestUpdate();
            executeSelectedRow();
            return true;
        }
        return false;
    }

    public function onSelect() as Boolean {
        executeSelectedRow();
        return true;
    }

    public function onMenu() as Boolean {
        var pView = new Podcast2CodeEditorView();
        WatchUi.pushView(pView, new Podcast2CodeEditorDelegate(pView), WatchUi.SLIDE_LEFT);
        return true;
    }

    private function startWifiSync() as Void {
        if (Communications has :startSync2) {
            Communications.startSync2({ :message => "Sincronizando Correr..." });
        } else {
            Communications.startSync();
        }
    }

    private function executeSelectedRow() as Void {
        _view.rebuildRows();
        if (_view.rows.size() == 0) { return; }
        var item = _view.rows[_view.selectedIdx];
        var rawId = item["id"] as String;

        if ("play".equals(rawId)) {
            var refs = Podcast2Store.getCachedRefs();
            if (refs.keys().size() == 0) {
                startWifiSync();
            } else {
                var pl = Podcast2Store.getActivePlaylist();
                var plId = (pl != null && pl["id"] != null) ? pl["id"] : "pl-correr";
                Media.startPlayback(plId as Application.PersistableType);
            }
        } else if ("sync".equals(rawId)) {
            startWifiSync();
        } else if ("pair".equals(rawId)) {
            var pView = new Podcast2CodeEditorView();
            WatchUi.pushView(pView, new Podcast2CodeEditorDelegate(pView), WatchUi.SLIDE_LEFT);
        } else if ("switch_pl".equals(rawId)) {
            cycleActivePlaylist();
        } else if (rawId.find("ep:") == 0) {
            var epId = rawId.substring(3, rawId.length());
            var refs = Podcast2Store.getCachedRefs();
            if (refs[epId] != null) {
                Media.startPlayback(epId as Application.PersistableType);
            } else {
                startWifiSync();
            }
        }
    }

    private function cycleActivePlaylist() as Void {
        var pls = Podcast2Store.getPlaylists();
        if (pls.size() <= 1) { return; }
        var current = Storage.getValue(Podcast2Store.KEY_ACTIVE_PL);
        var nextIdx = 0;
        for (var i = 0; i < pls.size(); i++) {
            var p = pls[i] as Dictionary;
            if (p["id"] != null && p["id"].equals(current)) {
                nextIdx = (i + 1) % pls.size();
                break;
            }
        }
        var nextPl = pls[nextIdx] as Dictionary;
        Storage.setValue(Podcast2Store.KEY_ACTIVE_PL, nextPl["id"]);
        _view.selectedIdx = 0;
        WatchUi.requestUpdate();
    }
}

// Visual Mockup Screen #4: 6-Digit Pairing Card with Rounded Digit Boxes!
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
            var c = chars[i].toNumber() - 48;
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

        if (dc has :setAntiAlias) {
            dc.setAntiAlias(true);
        }

        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_BLACK);
        dc.clear();

        // Outer Cyan Ring
        dc.setPenWidth(4);
        dc.setColor(0x00B4D8, Graphics.COLOR_TRANSPARENT);
        dc.drawCircle(cx, h / 2, (w / 2) - 6);
        dc.setPenWidth(1);

        dc.drawText(cx, (h * 11) / 100, Graphics.FONT_XTINY, "PODCAST 2 · FR970", Graphics.TEXT_JUSTIFY_CENTER);

        // Info Card (#111827 rounded box from Mockup #4)
        var topBoxX = (w * 15) / 100;
        var topBoxY = (h * 20) / 100;
        var topBoxW = (w * 70) / 100;
        var topBoxH = (h * 16) / 100;
        dc.setColor(0x111827, Graphics.COLOR_TRANSPARENT);
        dc.fillRoundedRectangle(topBoxX, topBoxY, topBoxW, topBoxH, 10);
        dc.setColor(0x26334D, Graphics.COLOR_TRANSPARENT);
        dc.drawRoundedRectangle(topBoxX, topBoxY, topBoxW, topBoxH, 10);

        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, topBoxY + (topBoxH * 14) / 100, Graphics.FONT_XTINY, "Introduce en Web o Android:", Graphics.TEXT_JUSTIFY_CENTER);
        dc.setColor(0x94A3B8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, topBoxY + (topBoxH * 54) / 100, Graphics.FONT_XTINY, "Vincular Forerunner 970", Graphics.TEXT_JUSTIFY_CENTER);

        // Hero Code Card (#111827 with #00B4D8 border + orange highlighted active digit box!)
        var heroX = (w * 10) / 100;
        var heroY = (h * 40) / 100;
        var heroW = (w * 80) / 100;
        var heroH = (h * 30) / 100;
        dc.setColor(0x111827, Graphics.COLOR_TRANSPARENT);
        dc.fillRoundedRectangle(heroX, heroY, heroW, heroH, 14);
        dc.setPenWidth(2);
        dc.setColor(0x00B4D8, Graphics.COLOR_TRANSPARENT);
        dc.drawRoundedRectangle(heroX, heroY, heroW, heroH, 14);
        dc.setPenWidth(1);

        var slotW = (heroW - 24) / 6;
        var baseX = heroX + 12;
        var digitY = heroY + (heroH * 8) / 100;

        for (var i = 0; i < 6; i++) {
            var sx = baseX + (i * slotW);
            if (i == cursor) {
                dc.setColor(0x431407, Graphics.COLOR_TRANSPARENT);
                dc.fillRoundedRectangle(sx + 2, heroY + 10, slotW - 4, heroH - 36, 8);
                dc.setPenWidth(2);
                dc.setColor(0xF97316, Graphics.COLOR_TRANSPARENT);
                dc.drawRoundedRectangle(sx + 2, heroY + 10, slotW - 4, heroH - 36, 8);
                dc.setPenWidth(1);
                dc.setColor(0xFDBA74, Graphics.COLOR_TRANSPARENT);
            } else {
                dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
            }
            dc.drawText(sx + (slotW / 2), digitY, Graphics.FONT_MEDIUM, digits[i].toString(), Graphics.TEXT_JUSTIFY_CENTER);
        }

        dc.setColor(0x94A3B8, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, heroY + (heroH * 72) / 100, Graphics.FONT_XTINY, "Codigo de 6 digitos", Graphics.TEXT_JUSTIFY_CENTER);

        var hint = (cursor < 5) ? ("▲/▼ Cambiar · START Digito " + (cursor + 2).toString()) : "▲/▼ Cambiar · START Guardar";
        dc.setColor(0x4ADE80, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx, (h * 77) / 100, Graphics.FONT_XTINY, hint, Graphics.TEXT_JUSTIFY_CENTER);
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

    public function onSwipe(evt as WatchUi.SwipeEvent) as Boolean {
        var dir = evt.getDirection();
        if (dir == WatchUi.SWIPE_UP) {
            _view.adjustDigit(1);
            return true;
        } else if (dir == WatchUi.SWIPE_DOWN) {
            _view.adjustDigit(-1);
            return true;
        }
        return false;
    }

    public function onSelect() as Boolean {
        var done = _view.nextOrSave();
        if (done) {
            WatchUi.popView(WatchUi.SLIDE_RIGHT);
        }
        return true;
    }
}
