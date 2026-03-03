using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using AccountsService.Data;
using AccountsService.Models;
using Backend.Shared.Interfaces;

namespace AccountsService.Infrastructure;

public class EventStore : IEventStore
{
    private readonly AccountsDbContext _context;
    
    public EventStore(AccountsDbContext context)
    {
        _context = context;
    }
    
    public async Task SaveEventAsync<T>(Guid aggregateId, T @event, int version) where T : class
    {
        var eventData = JsonSerializer.Serialize(@event);
        var eventType = typeof(T).Name;
        
        var eventStore = new EventStoreAccount
        {
            EventId = Guid.NewGuid(),
            AggregateId = aggregateId,
            EventType = eventType,
            EventData = eventData,
            Timestamp = DateTime.UtcNow,
            Version = version
        };
        
        _context.EventStore_Accounts.Add(eventStore);
        await _context.SaveChangesAsync();
    }
    
    public async Task<IEnumerable<T>> GetEventsAsync<T>(Guid aggregateId) where T : class
    {
        var events = await _context.EventStore_Accounts
            .Where(e => e.AggregateId == aggregateId)
            .OrderBy(e => e.Version)
            .ToListAsync();
        
        return events.Select(e => JsonSerializer.Deserialize<T>(e.EventData)!);
    }
}
