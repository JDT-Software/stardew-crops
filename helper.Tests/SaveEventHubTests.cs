namespace helper.Tests;

public class SaveEventHubTests
{
    [Fact]
    public async Task Publish_DeliversToEverySubscriber()
    {
        var hub = new SaveEventHub();
        var reader1 = hub.Subscribe(out _);
        var reader2 = hub.Subscribe(out _);
        var save = new SaveLocation("Farm_1", "C:\\somewhere\\Farm_1", DateTime.UtcNow);

        hub.Publish(save);

        using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(2));
        var received1 = await reader1.ReadAsync(cts.Token);
        var received2 = await reader2.ReadAsync(cts.Token);

        Assert.Equal(save, received1);
        Assert.Equal(save, received2);
    }

    [Fact]
    public void Unsubscribe_CompletesThatSubscribersChannel()
    {
        var hub = new SaveEventHub();
        var reader = hub.Subscribe(out var id);

        hub.Unsubscribe(id);

        Assert.True(reader.Completion.IsCompleted);
    }
}
