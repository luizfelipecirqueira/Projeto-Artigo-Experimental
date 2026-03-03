namespace Backend.Shared.Events;

public class UserRegisteredEvent : BaseEvent
{
    public Guid UserId { get; set; }
    public string Email { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    
    public UserRegisteredEvent()
    {
        EventType = nameof(UserRegisteredEvent);
    }
}

public class AccountCreatedEvent : BaseEvent
{
    public Guid AccountId { get; set; }
    public Guid UserId { get; set; }
    public string AccountNumber { get; set; } = string.Empty;
    public string AccountType { get; set; } = string.Empty;
    public string Currency { get; set; } = "BRL";
    
    public AccountCreatedEvent()
    {
        EventType = nameof(AccountCreatedEvent);
    }
}
