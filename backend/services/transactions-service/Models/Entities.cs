using Microsoft.EntityFrameworkCore;

namespace TransactionsService.Models;

public class Transaction
{
    public Guid TransactionId { get; set; }
    public string AccountNumber { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // "Credit" ou "Debit"
    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class EventStoreTransaction
{
    public Guid EventId { get; set; }
    public Guid AggregateId { get; set; } // TransactionId
    public Guid AccountId { get; set; }
    public string EventType { get; set; } = string.Empty;
    public string EventData { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string TransactionType { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
    public int Version { get; set; }
    public string? ProcessedBy { get; set; }
}

public class TransactionSnapshot
{
    public Guid SnapshotId { get; set; }
    public Guid AccountId { get; set; }
    public decimal CurrentBalance { get; set; }
    public int LastEventVersion { get; set; }
    public DateTime SnapshotTimestamp { get; set; }
}

public class OutboxEvent
{
    public Guid OutboxId { get; set; }
    public string EventType { get; set; } = string.Empty;
    public string EventData { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? ProcessedAt { get; set; }
    public bool IsProcessed { get; set; }
    public int RetryCount { get; set; }
}
