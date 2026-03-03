namespace Backend.Shared.Interfaces;

public interface IEventStore
{
    Task SaveEventAsync<T>(Guid aggregateId, T @event, int version) where T : class;
    Task<IEnumerable<T>> GetEventsAsync<T>(Guid aggregateId) where T : class;
}
