namespace Backend.Shared.DTOs;

public class CreateTransactionDto
{
    public string AccountNumber { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // "Credit" ou "Debit"
    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;
}

public class ProcessTransactionDto
{
    public string AccountNumber { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;
}

public class TransactionDto
{
    public Guid TransactionId { get; set; }
    public string AccountNumber { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
