using Backend.Shared.DTOs;

namespace TransactionsService.Services;

public interface ITransactionService
{
    Task<TransactionDto> CreateTransactionAsync(CreateTransactionDto dto);
    Task<TransactionDto?> GetTransactionByIdAsync(Guid transactionId);
    Task<IEnumerable<TransactionDto>> GetTransactionsByAccountAsync(string accountNumber);
    Task<BalanceDto> GetBalanceAsync(string accountNumber);
}
