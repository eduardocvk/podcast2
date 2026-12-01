import Toybox.Application;
import Toybox.Communications;
import Toybox.Lang;
import Toybox.Media;
import Toybox.WatchUi;

class Podcast2App extends Application.AudioContentProviderApp {

    public function initialize() {
        AudioContentProviderApp.initialize();
    }

    public function onStart(state as Dictionary?) as Void {
        Podcast2Store.ensureDefaults();
    }

    public function onStop(state as Dictionary?) as Void {
    }

    public function getContentDelegate(args as Application.PersistableType) as Media.ContentDelegate {
        return new Podcast2ContentDelegate(args);
    }

    public function getSyncDelegate() as Communications.SyncDelegate? {
        return new Podcast2SyncDelegate();
    }

    public function getPlaybackConfigurationView() as [WatchUi.Views] or [WatchUi.Views, WatchUi.InputDelegates] {
        var view = new Podcast2HomeView();
        return [view, new Podcast2HomeDelegate(view)];
    }

    public function getSyncConfigurationView() as [WatchUi.Views] or [WatchUi.Views, WatchUi.InputDelegates] {
        var view = new Podcast2HomeView();
        return [view, new Podcast2HomeDelegate(view)];
    }

    public function getProviderIconInfo() as Media.ProviderIconInfo? {
        return new Media.ProviderIconInfo(Rez.Drawables.LauncherIcon, 0x00B4D8);
    }
}
