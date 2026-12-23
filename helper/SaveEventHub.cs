using System.Collections.Concurrent;
using System.Threading.Channels;

namespace helper;

public sealed class SaveEventHub
{
    private readonly ConcurrentDictionary<Guid, Channel<SaveLocation>> _subscribers = new();

    public ChannelReader<SaveLocation> Subscribe(out Guid id)
    {
        id = Guid.NewGuid();
        var channel = Channel.CreateBounded<SaveLocation>(new BoundedChannelOptions(4) { FullMode = BoundedChannelFullMode.DropOldest });
        _subscribers[id] = channel;
        return channel.Reader;
    }

    public void Unsubscribe(Guid id)
    {
        if (_subscribers.TryRemove(id, out var channel))
            channel.Writer.TryComplete();
    }

    public void Publish(SaveLocation save)
    {
        foreach (var channel in _subscribers.Values)
            channel.Writer.TryWrite(save);
    }
}
