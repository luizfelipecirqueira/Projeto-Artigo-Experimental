using Microsoft.EntityFrameworkCore;
using BalanceQueryService.Data;
using BalanceQueryService.Models;
using Backend.Shared.Events;

namespace BalanceQueryService.Services;

public class EventHandlerService
{
    private readonly BalanceQueryDbContext _context;
    private readonly ILogger<EventHandlerService> _logger;
    
    public EventHandlerService(BalanceQueryDbContext context, ILogger<EventHandlerService> logger)
    {
        _context = context;
        _logger = logger;
    }
    
    public async Task HandleAccountCreatedEventAsync(AccountCreatedEvent @event)
    {
        try
        {
            // Verificar idempotência
            if (await _context.ProcessedEvents.AnyAsync(e => e.EventId == @event.EventId))
            {
                _logger.LogInformation("Evento já processado: {EventId}", @event.EventId);
                return;
            }
            
            // Criar projeção de saldo
            var projection = new BalanceProjection
            {
                AccountId = @event.AccountId,
                AccountNumber = @event.AccountNumber,
                UserId = @event.UserId,
                CurrentBalance = 0,
                Currency = @event.Currency,
                LastUpdated = DateTime.UtcNow,
                TotalCredits = 0,
                TotalDebits = 0,
                TransactionCount = 0
            };
            
            _context.BalanceProjections.Add(projection);
            
            // Registrar evento como processado
            _context.ProcessedEvents.Add(new ProcessedEvent
            {
                EventId = @event.EventId,
                EventType = nameof(AccountCreatedEvent),
                ProcessedAt = DateTime.UtcNow,
                AccountId = @event.AccountId
            });
            
            await _context.SaveChangesAsync();
            _logger.LogInformation("Projeção de saldo criada: {AccountId}", @event.AccountId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao processar AccountCreatedEvent");
            throw;
        }
    }
    
    public async Task HandleCreditProcessedEventAsync(CreditProcessedEvent @event)
    {
        try
        {
            // Verificar idempotência
            if (await _context.ProcessedEvents.AnyAsync(e => e.EventId == @event.EventId))
            {
                _logger.LogInformation("Evento já processado: {EventId}", @event.EventId);
                return;
            }
            
            var projection = await _context.BalanceProjections.FindAsync(@event.AccountId);
            if (projection == null)
            {
                _logger.LogWarning("Projeção não encontrada para conta: {AccountId}", @event.AccountId);
                return;
            }
            
            // Atualizar projeção
            projection.CurrentBalance += @event.Amount;
            projection.TotalCredits += @event.Amount;
            projection.TransactionCount++;
            projection.LastTransactionId = @event.TransactionId;
            projection.LastUpdated = DateTime.UtcNow;
            
            // Adicionar ao histórico
            var history = new TransactionHistory
            {
                TransactionHistoryId = Guid.NewGuid(),
                TransactionId = @event.TransactionId,
                AccountId = @event.AccountId,
                TransactionType = "Credit",
                Amount = @event.Amount,
                BalanceAfter = projection.CurrentBalance,
                Description = @event.Description,
                Timestamp = @event.Timestamp,
                ProcessedAt = DateTime.UtcNow
            };
            
            _context.TransactionHistory.Add(history);
            
            // Registrar evento como processado
            _context.ProcessedEvents.Add(new ProcessedEvent
            {
                EventId = @event.EventId,
                EventType = nameof(CreditProcessedEvent),
                ProcessedAt = DateTime.UtcNow,
                AccountId = @event.AccountId
            });
            
            await _context.SaveChangesAsync();
            _logger.LogInformation("Crédito processado na projeção: {AccountId} - {Amount}", 
                @event.AccountId, @event.Amount);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao processar CreditProcessedEvent");
            throw;
        }
    }
    
    public async Task HandleDebitProcessedEventAsync(DebitProcessedEvent @event)
    {
        try
        {
            // Verificar idempotência
            if (await _context.ProcessedEvents.AnyAsync(e => e.EventId == @event.EventId))
            {
                _logger.LogInformation("Evento já processado: {EventId}", @event.EventId);
                return;
            }
            
            var projection = await _context.BalanceProjections.FindAsync(@event.AccountId);
            if (projection == null)
            {
                _logger.LogWarning("Projeção não encontrada para conta: {AccountId}", @event.AccountId);
                return;
            }
            
            // Atualizar projeção
            projection.CurrentBalance -= @event.Amount;
            projection.TotalDebits += @event.Amount;
            projection.TransactionCount++;
            projection.LastTransactionId = @event.TransactionId;
            projection.LastUpdated = DateTime.UtcNow;
            
            // Adicionar ao histórico
            var history = new TransactionHistory
            {
                TransactionHistoryId = Guid.NewGuid(),
                TransactionId = @event.TransactionId,
                AccountId = @event.AccountId,
                TransactionType = "Debit",
                Amount = @event.Amount,
                BalanceAfter = projection.CurrentBalance,
                Description = @event.Description,
                Timestamp = @event.Timestamp,
                ProcessedAt = DateTime.UtcNow
            };
            
            _context.TransactionHistory.Add(history);
            
            // Registrar evento como processado
            _context.ProcessedEvents.Add(new ProcessedEvent
            {
                EventId = @event.EventId,
                EventType = nameof(DebitProcessedEvent),
                ProcessedAt = DateTime.UtcNow,
                AccountId = @event.AccountId
            });
            
            await _context.SaveChangesAsync();
            _logger.LogInformation("Débito processado na projeção: {AccountId} - {Amount}", 
                @event.AccountId, @event.Amount);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao processar DebitProcessedEvent");
            throw;
        }
    }
}
