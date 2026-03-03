namespace Backend.Shared.Events;

public class TransactionCreatedEvent : BaseEvent
{
    public Guid TransactionId { get; set; }
    public string AccountNumber { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // "Credit" or "Debit"
    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;
    
    public TransactionCreatedEvent()
    {
        EventType = nameof(TransactionCreatedEvent);
    }
}

public class TransactionProcessedEvent : BaseEvent
{
    public Guid TransactionId { get; set; }
    public Guid AccountId { get; set; }
    public decimal Amount { get; set; }
    public string TransactionType { get; set; } = string.Empty; // Credit or Debit
    public string Description { get; set; } = string.Empty;
    
    public TransactionProcessedEvent()
    {
        EventType = nameof(TransactionProcessedEvent);
    }
}

public class CreditProcessedEvent : BaseEvent
{
    public Guid TransactionId { get; set; }
    public Guid AccountId { get; set; }
    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;
    
    public CreditProcessedEvent()
    {
        EventType = nameof(CreditProcessedEvent);
    }
}

public class DebitProcessedEvent : BaseEvent
{
    public Guid TransactionId { get; set; }
    public Guid AccountId { get; set; }
    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;
    
    public DebitProcessedEvent()
    {
        EventType = nameof(DebitProcessedEvent);
    }
}
