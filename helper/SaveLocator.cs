namespace helper;

public sealed record SaveLocation(string FarmName, string FilePath, DateTime LastWriteUtc);

public sealed class SaveLocator
{
    public SaveLocator(IConfiguration config)
    {
        SavesFolder = ResolveSavesFolder(config);
    }

    public string SavesFolder { get; }

    public static string ResolveSavesFolder(IConfiguration config)
    {
        var overridePath = config["Stardew:SavesFolder"];
        if (!string.IsNullOrWhiteSpace(overridePath))
            return overridePath;

        return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "StardewValley", "Saves");
    }

    public SaveLocation? FindLatestSave()
    {
        if (!Directory.Exists(SavesFolder))
            return null;

        SaveLocation? best = null;
        foreach (var farmDir in Directory.EnumerateDirectories(SavesFolder))
        {
            var farmName = Path.GetFileName(farmDir);
            var candidate = Path.Combine(farmDir, farmName);
            if (!File.Exists(candidate))
                continue;

            var lastWriteUtc = File.GetLastWriteTimeUtc(candidate);
            if (best is null || lastWriteUtc > best.LastWriteUtc)
                best = new SaveLocation(farmName, candidate, lastWriteUtc);
        }

        return best;
    }
}
