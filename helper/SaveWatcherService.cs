namespace helper;

public sealed class SaveWatcherService : BackgroundService
{
    private static readonly TimeSpan DebounceDelay = TimeSpan.FromSeconds(1.5);
    private static readonly TimeSpan RetryDelay = TimeSpan.FromMilliseconds(400);
    private static readonly TimeSpan StallRetryDelay = TimeSpan.FromSeconds(5);
    private const int MaxRetries = 6;

    private readonly SaveLocator _locator;
    private readonly SaveEventHub _hub;
    private readonly ILogger<SaveWatcherService> _logger;
    private readonly object _gate = new();
    private Timer? _debounce;
    private Timer? _stallRetry;
    private SaveLocation? _lastAnnounced;

    public SaveWatcherService(SaveLocator locator, SaveEventHub hub, ILogger<SaveWatcherService> logger)
    {
        _locator = locator;
        _hub = hub;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        var folder = _locator.SavesFolder;
        while (!Directory.Exists(folder) && !ct.IsCancellationRequested)
        {
            _logger.LogWarning("Saves folder not found: {Folder}", folder);
            await Task.Delay(TimeSpan.FromSeconds(5), ct);
        }
        if (ct.IsCancellationRequested) return;

        _lastAnnounced = _locator.FindLatestSave();

        using var watcher = new FileSystemWatcher(folder)
        {
            IncludeSubdirectories = true,
            NotifyFilter = NotifyFilters.LastWrite | NotifyFilters.FileName | NotifyFilters.Size,
            EnableRaisingEvents = true
        };
        watcher.Created += (_, _) => ScheduleCheck();
        watcher.Changed += (_, _) => ScheduleCheck();
        watcher.Renamed += (_, _) => ScheduleCheck();
        watcher.Error += (_, e) =>
        {
            _logger.LogWarning(e.GetException(), "FileSystemWatcher error; re-checking in case an event was missed");
            ScheduleCheck();
        };

        try { await Task.Delay(Timeout.Infinite, ct); } catch (OperationCanceledException) { }
    }

    private void ScheduleCheck()
    {
        lock (_gate)
        {
            _stallRetry?.Dispose();
            _stallRetry = null;
            _debounce?.Dispose();
            _debounce = new Timer(_ => _ = AttemptAnnounceAsync(), null, DebounceDelay, Timeout.InfiniteTimeSpan);
        }
    }

    private async Task AttemptAnnounceAsync()
    {
        for (var attempt = 0; attempt < MaxRetries; attempt++)
        {
            var latest = _locator.FindLatestSave();
            if (latest is null)
                return;
            if (_lastAnnounced is not null && latest.FilePath == _lastAnnounced.FilePath && latest.LastWriteUtc == _lastAnnounced.LastWriteUtc)
                return;
            if (SaveReader.IsValidSaveXml(latest.FilePath))
            {
                _lastAnnounced = latest;
                _hub.Publish(latest);
                return;
            }
            await Task.Delay(RetryDelay);
        }
        _logger.LogDebug("Gave up waiting for the save file to settle this round; scheduling another look without waiting for a new write event.");
        lock (_gate)
        {
            _stallRetry?.Dispose();
            _stallRetry = new Timer(_ => _ = AttemptAnnounceAsync(), null, StallRetryDelay, Timeout.InfiniteTimeSpan);
        }
    }
}
