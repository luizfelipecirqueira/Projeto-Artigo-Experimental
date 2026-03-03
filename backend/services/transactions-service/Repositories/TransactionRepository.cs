using Microsoft.EntityFrameworkCore;
using TransactionsService.Data;
using TransactionsService.Models;

namespace TransactionsService.Repositories;

public class TransactionRepository : ITransactionRepository
{
    private readonly TransactionsDbContext _context;
    
    public TransactionRepository(TransactionsDbContext context)
    {
        _context = context;
    }
    
    public async Task<Transaction?> GetByIdAsync(Guid transactionId)
    {
        return await _context.Transactions.FindAsync(transactionId);
    }
    
    public async Task<IEnumerable<Transaction>> GetByAccountNumberAsync(string accountNumber)
    {
        return await _context.Transactions
            .Where(t => t.AccountNumber == accountNumber)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();
    }
    
    public async Task<decimal> GetBalanceAsync(string accountNumber)
    {
        var transactions = await _context.Transactions
            .Where(t => t.AccountNumber == accountNumber)
            .ToListAsync();
        
        return transactions.Sum(t => t.Type == "Credit" ? t.Amount : -t.Amount);
    }
    
    public async Task<Transaction> CreateAsync(Transaction transaction)
    {
        _context.Transactions.Add(transaction);
        await _context.SaveChangesAsync();
        return transaction;
    }
}
