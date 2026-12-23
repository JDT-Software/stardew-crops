using helper;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<SaveLocator>();
builder.Services.AddSingleton<SaveEventHub>();
builder.Services.AddHostedService<SaveWatcherService>();

var app = builder.Build();

app.MapGet("/", () => "Hello World!");

app.Run();
