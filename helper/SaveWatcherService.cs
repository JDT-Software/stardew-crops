namespace helper;

public sealed class SaveWatcherService : BackgroundService
{
    private static readonly TimeSpan DebounceDelay = TimeSpan.FromSeconds(1.5);
    private static readonly TimeSpan RetryDelay = TimeSpan.FromMilliseconds(400);
    private static readonly TimeSpan PollInterval = TimeSpan.FromSeconds(60);
    private const int MaxRetries = 6;

    private readonly SaveLocator _locator;
    private readonly SaveEventHub _hub;
    private readonly ILogger<SaveWatcherService> _logger;
    private readonly object _gate = new();
    private Timer? _debounce;
    private SaveLocation? _lastAnnounced;

    public SaveWatcherService(SaveLocator locator, SaveEventHub hub, ILogger<SaveWatcherService> logger)
    {
        _locator = locator;
        _hub = hub;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        var poll = RunPeriodicPollAsync(ct);
        await RunWatchLoopAsync(ct);
        await poll;
    }

    private async Task RunPeriodicPollAsync(CancellationToken ct)
    {
        try
        {
            using var timer = new PeriodicTimer(PollInterval);
            while (await timer.WaitForNextTickAsync(ct))
                await AttemptAnnounceAsync();
        }
        catch (OperationCanceledException) { }
    }

    private async Task RunWatchLoopAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            var folder = _locator.SavesFolder;
            while (!Directory.Exists(folder) && !ct.IsCancellationRequested)
            {
                _logger.LogWarning("Saves folder not found: {Folder}", folder);
                await Task.Delay(TimeSpan.FromSeconds(5), ct);
            }
            if (ct.IsCancellationRequested) return;

            _lastAnnounced ??= _locator.FindLatestSave();

            var restart = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
            using var reg = ct.Register(() => restart.TrySetResult());

            FileSystemWatcher watcher;
            try
            {
                watcher = CreateWatcher(folder, () => restart.TrySetResult());
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Could not start watching {Folder}; will retry", folder);
                await Task.Delay(TimeSpan.FromSeconds(5), ct);
                continue;
            }

            try { await restart.Task; }
            finally { watcher.Dispose(); }

            if (!ct.IsCancellationRequested) ScheduleCheck();
        }
    }

    private FileSystemWatcher CreateWatcher(string folder, Action onError)
    {
        var watcher = new FileSystemWatcher(folder)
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
            _logger.LogWarning(e.GetException(), "FileSystemWatcher error; replacing the watcher and re-checking");
            onError();
        };
        return watcher;
    }

    private void ScheduleCheck()
    {
        lock (_gate)
        {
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
        _logger.LogDebug("Gave up waiting for the save file to settle this round; the 60-second background check will try again.");
    }
}
