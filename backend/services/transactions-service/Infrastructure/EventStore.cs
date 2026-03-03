using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TransactionsService.Data;
using TransactionsService.Models;
using Backend.Shared.Interfaces;

namespace TransactionsService.Infrastructure;

public class EventStore : IEventStore
{
    private readonly TransactionsDbContext _context;
    
    public EventStore(TransactionsDbContext context)
    {
        _context = context;
    }
    
    public async Task SaveEventAsync<T>(Guid aggregateId, T @event, int version) where T : class
    {
        var eventData = JsonSerializer.Serialize(@event);
        var eventType = typeof(T).Name;
        
        // Extrair informações do evento
        var eventJson = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(eventData);
        var accountId = eventJson!.ContainsKey("AccountId") 
            ? eventJson["AccountId"].GetGuid() 
            : Guid.Empty;
        var amount = eventJson.ContainsKey("Amount") 
            ? eventJson["Amount"].GetDecimal() 
            : 0;
        
        // Determinar o tipo de transação baseado no tipo do evento ou propriedade
        string transactionType;
        if (eventJson.ContainsKey("TransactionType"))
        {
            transactionType = eventJson["TransactionType"].GetString() ?? "Credit";
        }
        else if (eventJson.ContainsKey("Type"))
        {
            transactionType = eventJson["Type"].GetString() ?? "Credit";
        }
        else if (eventType.Contains("Credit"))
        {
            transactionType = "Credit";
        }
        else if (eventType.Contains("Debit"))
        {
            transactionType = "Debit";
        }
        else
        {
            transactionType = "Credit"; // Default seguro
        }
        
        var eventStore = new EventStoreTransaction
        {
            EventId = Guid.NewGuid(),
            AggregateId = aggregateId,
            AccountId = accountId,
            EventType = eventType,
            EventData = eventData,
            Amount = amount,
            TransactionType = transactionType,
            Timestamp = DateTime.UtcNow,
            Version = version
        };
        
        _context.EventStore_Transactions.Add(eventStore);
        await _context.SaveChangesAsync();
    }
    
    public async Task<IEnumerable<T>> GetEventsAsync<T>(Guid aggregateId) where T : class
    {
        var events = await _context.EventStore_Transactions
            .Where(e => e.AggregateId == aggregateId)
            .OrderBy(e => e.Version)
            .ToListAsync();
        
        return events.Select(e => JsonSerializer.Deserialize<T>(e.EventData)!);
    }
}
