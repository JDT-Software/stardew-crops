namespace helper.Tests;

public class SaveReaderTests : IDisposable
{
    private readonly string _path = Path.Combine(Path.GetTempPath(), "savereader-tests-" + Guid.NewGuid());

    public void Dispose()
    {
        if (File.Exists(_path))
            File.Delete(_path);
    }

    [Fact]
    public void IsValidSaveXml_True_ForWellFormedXml()
    {
        File.WriteAllText(_path, "<SaveGame><player/></SaveGame>");

        Assert.True(SaveReader.IsValidSaveXml(_path));
    }

    [Fact]
    public void IsValidSaveXml_False_ForTruncatedXml()
    {
        File.WriteAllText(_path, "<SaveGame><player>");

        Assert.False(SaveReader.IsValidSaveXml(_path));
    }

    [Fact]
    public void IsValidSaveXml_False_WhileFileIsExclusivelyLocked()
    {
        File.WriteAllText(_path, "<SaveGame><player/></SaveGame>");

        using var lockHandle = new FileStream(_path, FileMode.Open, FileAccess.Read, FileShare.None);

        Assert.False(SaveReader.IsValidSaveXml(_path));
    }
}
