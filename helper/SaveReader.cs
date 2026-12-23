using System.Xml;

namespace helper;

public static class SaveReader
{
    public static bool IsValidSaveXml(string path)
    {
        try
        {
            using var stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
            using var reader = XmlReader.Create(stream);
            while (reader.Read())
            {
            }
            return true;
        }
        catch (IOException)
        {
            return false;
        }
        catch (XmlException)
        {
            return false;
        }
        catch (UnauthorizedAccessException)
        {
            return false;
        }
    }
}
