import Toybox.Application;
import Toybox.Lang;
import Toybox.Media;

class Podcast2ContentDelegate extends Media.ContentDelegate {
    private var _iterator as Podcast2ContentIterator?;
    private var _startArg as Application.PersistableType;

    public function initialize(args as Application.PersistableType) {
        ContentDelegate.initialize();
        _startArg = args;
    }

    public function getContentIterator() as Media.ContentIterator? {
        if (_iterator == null) {
            _iterator = new Podcast2ContentIterator(_startArg);
        }
        return _iterator;
    }

    public function resetContentIterator() as Media.ContentIterator? {
        _iterator = new Podcast2ContentIterator(_startArg);
        return _iterator;
    }

    public function onSong(contentRefId as Object, songEvent as Media.SongEvent, playbackPosition as Number or Media.PlaybackPosition) as Void {
        var epId = Podcast2Store.findEpisodeIdByRefId(contentRefId);
        if (epId == null) {
            return;
        }
        var posSec = 0;
        if (playbackPosition instanceof Number) {
            posSec = playbackPosition;
        }

        if (songEvent == Media.SONG_EVENT_COMPLETE) {
            Podcast2Store.recordProgress(epId, 0, true);
        } else if (songEvent == Media.SONG_EVENT_PAUSE || songEvent == Media.SONG_EVENT_STOP || songEvent == Media.SONG_EVENT_SKIP_NEXT) {
            Podcast2Store.recordProgress(epId, posSec, false);
        }
    }

    public function onShuffle() as Void {
        if (_iterator != null) {
            _iterator.toggleShuffle();
        }
    }

    public function onRepeat() as Void {
        if (_iterator != null) {
            _iterator.cycleRepeat();
        }
    }
}

class Podcast2ContentIterator extends Media.ContentIterator {
    private var _refIds as Array;
    private var _index as Number;
    private var _shuffle as Boolean;
    private var _repeatMode as Media.RepeatMode;

    public function initialize(args as Application.PersistableType) {
        ContentIterator.initialize();
        _refIds = [];
        _index = 0;
        _shuffle = false;
        _repeatMode = Media.REPEAT_MODE_OFF;

        var refs = Podcast2Store.getCachedRefs();
        var pl = Podcast2Store.getActivePlaylist();
        if (pl != null) {
            var ids = pl["episodeIds"] as Array;
            if (ids != null) {
                for (var i = 0; i < ids.size(); i++) {
                    var epId = ids[i] as String;
                    if (refs[epId] != null) {
                        _refIds.add(refs[epId]);
                        if (args instanceof String && args.equals(epId)) {
                            _index = _refIds.size() - 1;
                        }
                    }
                }
            }
        }

        // Fallback to any cached audio on device if active list has none ready yet
        if (_refIds.size() == 0) {
            var iter = Media.getContentRefIter({ :contentType => Media.CONTENT_TYPE_AUDIO, :shuffle => false });
            if (iter != null) {
                var cref = iter.next();
                while (cref != null) {
                    _refIds.add(cref.getId());
                    cref = iter.next();
                }
            }
        }
    }

    public function getPlaybackProfile() as Media.PlaybackProfile? {
        var profile = new Media.PlaybackProfile();
        profile.playbackControls = [
            Media.PLAYBACK_CONTROL_SKIP_BACKWARD,
            Media.PLAYBACK_CONTROL_PLAYBACK,
            Media.PLAYBACK_CONTROL_SKIP_FORWARD,
            Media.PLAYBACK_CONTROL_NEXT,
            Media.PLAYBACK_CONTROL_PREVIOUS,
            Media.PLAYBACK_CONTROL_SHUFFLE,
            Media.PLAYBACK_CONTROL_REPEAT,
            Media.PLAYBACK_CONTROL_LIBRARY
        ];
        profile.skipBackwardTimeDelta = 15;
        profile.skipForwardTimeDelta = 30;
        profile.skipPreviousThreshold = 5;
        profile.requirePlaybackNotification = true;
        profile.playbackNotificationThreshold = 15;

        if (Media has :PlayerColors) {
            var colors = new Media.PlayerColors();
            colors.backgroundColor = 0x000000;
            colors.textColor = 0xFFFFFF;
            colors.foregroundColor = 0x00B4D8;
            colors.highlightFillColor = 0x431407;
            colors.highlightBorderColor = 0xF97316;
            colors.progressBarBackgroundColor = 0x1E293B;
            colors.progressBarForegroundColor = 0xF97316;
            profile.playerColors = colors;
        }
        return profile;
    }

    public function canSkip() as Boolean {
        return true;
    }

    public function shuffling() as Boolean {
        return _shuffle;
    }

    public function repeatMode() as Media.RepeatMode? {
        return _repeatMode;
    }

    public function toggleShuffle() as Void {
        _shuffle = !_shuffle;
    }

    public function cycleRepeat() as Void {
        if (_repeatMode == Media.REPEAT_MODE_OFF) {
            _repeatMode = Media.REPEAT_MODE_ALL;
        } else if (_repeatMode == Media.REPEAT_MODE_ALL) {
            _repeatMode = Media.REPEAT_MODE_ONE;
        } else {
            _repeatMode = Media.REPEAT_MODE_OFF;
        }
    }

    private function loadAt(idx as Number) as Media.Content? {
        if (_refIds.size() == 0 || idx < 0 || idx >= _refIds.size()) {
            return null;
        }
        try {
            var cref = new Media.ContentRef(_refIds[idx], Media.CONTENT_TYPE_AUDIO);
            var content = Media.getCachedContentObj(cref);
            var epId = Podcast2Store.findEpisodeIdByRefId(_refIds[idx]);
            if (epId != null) {
                var eps = Podcast2Store.getEpisodesMap();
                var metaInfo = eps[epId] as Dictionary?;
                if (metaInfo != null) {
                    var meta = content.getMetadata();
                    meta.title = metaInfo["title"] as String;
                    meta.artist = metaInfo["podcast"] as String;
                    content.setMetadata(meta);
                }
            }
            return content;
        } catch (e) {
            return null;
        }
    }

    public function get() as Media.Content? {
        return loadAt(_index);
    }

    public function next() as Media.Content? {
        if (_refIds.size() == 0) { return null; }
        if (_repeatMode == Media.REPEAT_MODE_ONE) {
            return loadAt(_index);
        }
        if (_index + 1 < _refIds.size()) {
            _index = _index + 1;
            return loadAt(_index);
        }
        if (_repeatMode == Media.REPEAT_MODE_ALL) {
            _index = 0;
            return loadAt(_index);
        }
        return null;
    }

    public function previous() as Media.Content? {
        if (_refIds.size() == 0) { return null; }
        if (_index > 0) {
            _index = _index - 1;
        }
        return loadAt(_index);
    }

    public function peekNext() as Media.Content? {
        if (_index + 1 < _refIds.size()) {
            return loadAt(_index + 1);
        }
        return null;
    }

    public function peekPrevious() as Media.Content? {
        if (_index > 0) {
            return loadAt(_index - 1);
        }
        return null;
    }
}
