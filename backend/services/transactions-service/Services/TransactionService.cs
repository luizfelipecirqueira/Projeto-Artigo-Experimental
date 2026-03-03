using TransactionsService.Models;
using TransactionsService.Repositories;
using Backend.Shared.DTOs;
using Backend.Shared.Events;
using Backend.Shared.Interfaces;

namespace TransactionsService.Services;

public class TransactionService : ITransactionService
{
    private readonly ITransactionRepository _transactionRepository;
    private readonly IEventStore _eventStore;
    private readonly IEventPublisher _eventPublisher;
    private readonly ILogger<TransactionService> _logger;
    
    public TransactionService(
        ITransactionRepository transactionRepository,
        IEventStore eventStore,
        IEventPublisher eventPublisher,
        ILogger<TransactionService> logger)
    {
        _transactionRepository = transactionRepository;
        _eventStore = eventStore;
        _eventPublisher = eventPublisher;
        _logger = logger;
    }
    
    public async Task<TransactionDto> CreateTransactionAsync(CreateTransactionDto dto)
    {
        // Validar valores
        if (dto.Amount <= 0)
        {
            throw new InvalidOperationException("Valor deve ser positivo");
        }
        
        if (dto.Type != "Credit" && dto.Type != "Debit")
        {
            throw new InvalidOperationException("Tipo deve ser 'Credit' ou 'Debit'");
        }
        
        // Para débitos, verificar saldo disponível
        if (dto.Type == "Debit")
        {
            var currentBalance = await _transactionRepository.GetBalanceAsync(dto.AccountNumber);
            
            if (currentBalance < dto.Amount)
            {
                throw new InvalidOperationException("Saldo insuficiente");
            }
        }
        
        // Criar transação
        var transaction = new Transaction
        {
            TransactionId = Guid.NewGuid(),
            AccountNumber = dto.AccountNumber,
            Type = dto.Type,
            Amount = dto.Amount,
            Description = dto.Description,
            CreatedAt = DateTime.UtcNow
        };
        
        await _transactionRepository.CreateAsync(transaction);
        
        // Event Sourcing
        var transactionEvent = new TransactionCreatedEvent
        {
            TransactionId = transaction.TransactionId,
            AccountNumber = transaction.AccountNumber,
            Type = transaction.Type,
            Amount = transaction.Amount,
            Description = transaction.Description,
            Timestamp = transaction.CreatedAt
        };
        
        await _eventStore.SaveEventAsync(transaction.TransactionId, transactionEvent, 1);
        await _eventPublisher.PublishAsync(transactionEvent);
        
        _logger.LogInformation("Transação criada: {TransactionId} - {Type} {Amount}", 
            transaction.TransactionId, transaction.Type, transaction.Amount);
        
        return MapToDto(transaction);
    }
    
    public async Task<TransactionDto?> GetTransactionByIdAsync(Guid transactionId)
    {
        var transaction = await _transactionRepository.GetByIdAsync(transactionId);
        
        if (transaction == null)
        {
            return null;
        }
        
        return MapToDto(transaction);
    }
    
    public async Task<IEnumerable<TransactionDto>> GetTransactionsByAccountAsync(string accountNumber)
    {
        var transactions = await _transactionRepository.GetByAccountNumberAsync(accountNumber);
        
        return transactions.Select(MapToDto).ToList();
    }
    
    public async Task<BalanceDto> GetBalanceAsync(string accountNumber)
    {
        var balance = await _transactionRepository.GetBalanceAsync(accountNumber);
        
        return new BalanceDto
        {
            AccountNumber = accountNumber,
            CurrentBalance = balance,
            LastUpdated = DateTime.UtcNow
        };
    }
    
    private TransactionDto MapToDto(Transaction transaction)
    {
        return new TransactionDto
        {
            TransactionId = transaction.TransactionId,
            AccountNumber = transaction.AccountNumber,
            Type = transaction.Type,
            Amount = transaction.Amount,
            Description = transaction.Description,
            CreatedAt = transaction.CreatedAt
        };
    }
}
