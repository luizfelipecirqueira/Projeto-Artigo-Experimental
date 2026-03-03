using TransactionsService.Models;

namespace TransactionsService.Repositories;

public interface ITransactionRepository
{
    Task<Transaction?> GetByIdAsync(Guid transactionId);
    Task<IEnumerable<Transaction>> GetByAccountNumberAsync(string accountNumber);
    Task<decimal> GetBalanceAsync(string accountNumber);
    Task<Transaction> CreateAsync(Transaction transaction);
}
