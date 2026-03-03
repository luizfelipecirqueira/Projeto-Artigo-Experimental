using Microsoft.EntityFrameworkCore;

namespace BalanceQueryService.Models;

public class Balance
{
    public string AccountNumber { get; set; } = string.Empty;
    public decimal CurrentBalance { get; set; }
    public string Currency { get; set; } = "BRL";
    public DateTime LastUpdated { get; set; }
    public decimal TotalCredits { get; set; }
    public decimal TotalDebits { get; set; }
    public int TransactionCount { get; set; }
}

public class BalanceProjection
{
    public Guid AccountId { get; set; }
    public string AccountNumber { get; set; } = string.Empty;
    public Guid UserId { get; set; }
    public decimal CurrentBalance { get; set; }
    public string Currency { get; set; } = "BRL";
    public Guid? LastTransactionId { get; set; }
    public DateTime LastUpdated { get; set; }
    public decimal TotalCredits { get; set; }
    public decimal TotalDebits { get; set; }
    public int TransactionCount { get; set; }
    
    public ICollection<TransactionHistory> TransactionHistories { get; set; } = new List<TransactionHistory>();
}

public class TransactionHistory
{
    public Guid TransactionHistoryId { get; set; }
    public Guid TransactionId { get; set; }
    public Guid AccountId { get; set; }
    public string TransactionType { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public decimal BalanceAfter { get; set; }
    public string Description { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
    public DateTime ProcessedAt { get; set; }
    
    public BalanceProjection BalanceProjection { get; set; } = null!;
}

public class ProcessedEvent
{
    public Guid EventId { get; set; }
    public string EventType { get; set; } = string.Empty;
    public DateTime ProcessedAt { get; set; }
    public Guid? AccountId { get; set; }
}
