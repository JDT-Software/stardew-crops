using System.Text.Json;
using helper;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<SaveLocator>();
builder.Services.AddSingleton<SaveEventHub>();
builder.Services.AddHostedService<SaveWatcherService>();

// appsettings.json's "Urls" key and the ASPNETCORE_URLS env var don't compete in the same
// configuration slot (ASPNETCORE_URLS isn't remapped to "urls" by the plain, unprefixed
// AddEnvironmentVariables() the default host uses), so only fall back to our default when
// nothing has set ASPNETCORE_URLS — that keeps the Docker image's ENV ASPNETCORE_URLS in charge.
if (Environment.GetEnvironmentVariable("ASPNETCORE_URLS") is null)
    builder.WebHost.UseUrls("http://localhost:5249");

var app = builder.Build();

var repoRoot = Path.GetFullPath(Path.Combine(app.Environment.ContentRootPath, ".."));
app.MapGet("/", () =>
{
    var html = File.ReadAllText(Path.Combine(repoRoot, "index.html"));
    html = html.Replace("<head>", "<head>\n<meta name=\"stardew-helper\" content=\"1\">", StringComparison.OrdinalIgnoreCase);
    return Results.Content(html, "text/html");
});
app.MapGet("/workshop.js", () => Results.File(Path.Combine(repoRoot, "workshop.js"), "text/javascript"));
app.MapGet("/today.js", () => Results.File(Path.Combine(repoRoot, "today.js"), "text/javascript"));
app.MapGet("/villagers.js", () => Results.File(Path.Combine(repoRoot, "villagers.js"), "text/javascript"));
app.MapGet("/people.js", () => Results.File(Path.Combine(repoRoot, "people.js"), "text/javascript"));
app.MapGet("/gear-data.js", () => Results.File(Path.Combine(repoRoot, "gear-data.js"), "text/javascript"));
app.MapGet("/folk.js", () => Results.File(Path.Combine(repoRoot, "folk.js"), "text/javascript"));
app.MapGet("/people-data.js", () => Results.File(Path.Combine(repoRoot, "people-data.js"), "text/javascript"));
app.MapGet("/farm-data.js", () => Results.File(Path.Combine(repoRoot, "farm-data.js"), "text/javascript"));
app.MapGet("/fishing.js", () => Results.File(Path.Combine(repoRoot, "fishing.js"), "text/javascript"));
app.MapGet("/mines.js", () => Results.File(Path.Combine(repoRoot, "mines.js"), "text/javascript"));
app.MapGet("/hall.js", () => Results.File(Path.Combine(repoRoot, "hall.js"), "text/javascript"));
app.MapGet("/hall-data.js", () => Results.File(Path.Combine(repoRoot, "hall-data.js"), "text/javascript"));
app.MapGet("/tavern.js", () => Results.File(Path.Combine(repoRoot, "tavern.js"), "text/javascript"));
app.MapGet("/tavern-data.js", () => Results.File(Path.Combine(repoRoot, "tavern-data.js"), "text/javascript"));
app.MapGet("/fish-data.js", () => Results.File(Path.Combine(repoRoot, "fish-data.js"), "text/javascript"));
app.MapGet("/scenery-data.js", () => Results.File(Path.Combine(repoRoot, "scenery-data.js"), "text/javascript"));
app.MapGet("/crop-data.js", () => Results.File(Path.Combine(repoRoot, "crop-data.js"), "text/javascript"));

app.MapGet("/save/info", (SaveLocator locator) =>
{
    var save = locator.FindLatestSave();
    return save is null
        ? Results.NotFound(new { message = $"No Stardew Valley save was found in {locator.SavesFolder}." })
        : Results.Ok(new { farm = save.FarmName, lastWriteUtc = save.LastWriteUtc });
});

app.MapGet("/save", (HttpContext ctx, SaveLocator locator) =>
{
    var save = locator.FindLatestSave();
    if (save is null) return Results.NotFound(new { message = "No Stardew Valley save was found." });
    ctx.Response.Headers.CacheControl = "no-store";
    try
    {
        var stream = new FileStream(save.FilePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
        return Results.Stream(stream, "application/xml");
    }
    catch (IOException)
    {
        return Results.Json(new { message = "The save is being written right now. Try again in a moment." }, statusCode: StatusCodes.Status503ServiceUnavailable);
    }
});

app.MapGet("/save/events", async (HttpContext ctx, SaveEventHub hub) =>
{
    ctx.Response.Headers.CacheControl = "no-cache";
    ctx.Response.ContentType = "text/event-stream";
    await ctx.Response.WriteAsync(":connected\n\n", ctx.RequestAborted); // an SSE comment opens the stream immediately, so EventSource sees it as open instead of waiting for the first save
    await ctx.Response.Body.FlushAsync(ctx.RequestAborted);
    var reader = hub.Subscribe(out var id);
    try
    {
        await foreach (var save in reader.ReadAllAsync(ctx.RequestAborted))
        {
            var json = JsonSerializer.Serialize(new { farm = save.FarmName, lastWriteUtc = save.LastWriteUtc });
            await ctx.Response.WriteAsync($"data: {json}\n\n", ctx.RequestAborted);
            await ctx.Response.Body.FlushAsync(ctx.RequestAborted);
        }
    }
    finally { hub.Unsubscribe(id); }
});

app.Run();
