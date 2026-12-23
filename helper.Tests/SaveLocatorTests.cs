using Microsoft.Extensions.Configuration;

namespace helper.Tests;

public class SaveLocatorTests : IDisposable
{
    private readonly string _root = Path.Combine(Path.GetTempPath(), "savelocator-tests", Guid.NewGuid().ToString());

    public void Dispose()
    {
        if (Directory.Exists(_root))
            Directory.Delete(_root, recursive: true);
    }

    private static IConfiguration ConfigWith(string? savesFolder) =>
        new ConfigurationBuilder()
            .AddInMemoryCollection(savesFolder is null
                ? []
                : new Dictionary<string, string?> { ["Stardew:SavesFolder"] = savesFolder })
            .Build();

    [Fact]
    public void ResolveSavesFolder_UsesOverride_WhenConfigured()
    {
        var config = ConfigWith("C:\\temp\\x");

        var result = SaveLocator.ResolveSavesFolder(config);

        Assert.Equal("C:\\temp\\x", result);
    }

    [Fact]
    public void ResolveSavesFolder_DefaultsUnderAppData_WhenNotConfigured()
    {
        var config = ConfigWith(null);

        var result = SaveLocator.ResolveSavesFolder(config);

        var expected = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "StardewValley", "Saves");
        Assert.Equal(expected, result);
    }

    [Fact]
    public void FindLatestSave_ReturnsNull_WhenFolderMissing()
    {
        var locator = new SaveLocator(ConfigWith(Path.Combine(_root, "does-not-exist")));

        Assert.Null(locator.FindLatestSave());
    }

    [Fact]
    public void FindLatestSave_ReturnsNull_WhenNoFarmHasASave()
    {
        Directory.CreateDirectory(_root);

        var locator = new SaveLocator(ConfigWith(_root));

        Assert.Null(locator.FindLatestSave());
    }

    [Fact]
    public void FindLatestSave_PicksMostRecentlyWrittenAcrossSeveralFarms()
    {
        var farmA = Path.Combine(_root, "Farm_A");
        var farmB = Path.Combine(_root, "Farm_B");
        Directory.CreateDirectory(farmA);
        Directory.CreateDirectory(farmB);
        var fileA = Path.Combine(farmA, "Farm_A");
        var fileB = Path.Combine(farmB, "Farm_B");
        File.WriteAllText(fileA, "<SaveGame/>");
        File.WriteAllText(fileB, "<SaveGame/>");
        File.SetLastWriteTimeUtc(fileA, new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc));
        File.SetLastWriteTimeUtc(fileB, new DateTime(2026, 6, 1, 0, 0, 0, DateTimeKind.Utc));

        var locator = new SaveLocator(ConfigWith(_root));
        var result = locator.FindLatestSave();

        Assert.NotNull(result);
        Assert.Equal("Farm_B", result!.FarmName);
        Assert.Equal(fileB, result.FilePath);
    }

    [Fact]
    public void FindLatestSave_IgnoresSaveGameInfoAndOldFiles()
    {
        var farmX = Path.Combine(_root, "Farm_X");
        Directory.CreateDirectory(farmX);
        File.WriteAllText(Path.Combine(farmX, "SaveGameInfo"), "<Farmer/>");
        File.WriteAllText(Path.Combine(farmX, "Farm_X_old"), "<SaveGame/>");
        File.WriteAllText(Path.Combine(farmX, "Farm_X"), "<SaveGame/>");

        var locator = new SaveLocator(ConfigWith(_root));
        var result = locator.FindLatestSave();

        Assert.NotNull(result);
        Assert.Equal(Path.Combine(farmX, "Farm_X"), result!.FilePath);
    }
}
