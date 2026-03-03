using AccountsService.Models;
using AccountsService.Repositories;
using Backend.Shared.DTOs;
using Backend.Shared.Events;
using Backend.Shared.Interfaces;

namespace AccountsService.Services;

public class AccountService : IAccountService
{
    private readonly IAccountRepository _accountRepository;
    private readonly IUserRepository _userRepository;
    private readonly IEventStore _eventStore;
    private readonly IEventPublisher _eventPublisher;
    private readonly ILogger<AccountService> _logger;
    
    public AccountService(
        IAccountRepository accountRepository,
        IUserRepository userRepository,
        IEventStore eventStore,
        IEventPublisher eventPublisher,
        ILogger<AccountService> logger)
    {
        _accountRepository = accountRepository;
        _userRepository = userRepository;
        _eventStore = eventStore;
        _eventPublisher = eventPublisher;
        _logger = logger;
    }
    
    public async Task<AccountDto> CreateAccountAsync(CreateAccountDto dto)
    {
        // Validar se usuário existe
        var user = await _userRepository.GetByIdAsync(dto.UserId);
        if (user == null)
        {
            throw new InvalidOperationException("Usuário não encontrado");
        }
        
        // Gerar número de conta único
        var accountNumber = await GenerateUniqueAccountNumberAsync();
        
        var account = new Account
        {
            AccountId = Guid.NewGuid(),
            UserId = dto.UserId,
            AccountNumber = accountNumber,
            AccountType = dto.AccountType,
            Currency = dto.Currency,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        };
        
        await _accountRepository.CreateAsync(account);
        
        // Event Sourcing
        var accountEvent = new AccountCreatedEvent
        {
            AccountId = account.AccountId,
            UserId = account.UserId,
            AccountNumber = account.AccountNumber,
            AccountType = account.AccountType,
            Currency = account.Currency
        };
        
        await _eventStore.SaveEventAsync(account.AccountId, accountEvent, 1);
        await _eventPublisher.PublishAsync(accountEvent);
        
        _logger.LogInformation("Conta criada: {AccountId}", account.AccountId);
        
        return MapToDto(account);
    }
    
    public async Task<AccountDto?> GetAccountByIdAsync(Guid accountId)
    {
        var account = await _accountRepository.GetByIdAsync(accountId);
        return account != null ? MapToDto(account) : null;
    }
    
    public async Task<IEnumerable<AccountDto>> GetAccountsByUserIdAsync(Guid userId)
    {
        var accounts = await _accountRepository.GetByUserIdAsync(userId);
        return accounts.Select(MapToDto);
    }
    
    private async Task<string> GenerateUniqueAccountNumberAsync()
    {
        string accountNumber;
        var random = new Random();
        
        do
        {
            accountNumber = $"{random.Next(1000, 9999)}-{random.Next(1000, 9999)}-{random.Next(1000, 9999)}-{random.Next(1000, 9999)}";
        }
        while (await _accountRepository.ExistsByAccountNumberAsync(accountNumber));
        
        return accountNumber;
    }
    
    private AccountDto MapToDto(Account account)
    {
        return new AccountDto
        {
            AccountId = account.AccountId,
            UserId = account.UserId,
            AccountNumber = account.AccountNumber,
            AccountType = account.AccountType,
            Currency = account.Currency,
            CreatedAt = account.CreatedAt,
            IsActive = account.IsActive
        };
    }
}
