using Microsoft.EntityFrameworkCore;
using AccountsService.Data;
using AccountsService.Models;

namespace AccountsService.Repositories;

public class AccountRepository : IAccountRepository
{
    private readonly AccountsDbContext _context;
    
    public AccountRepository(AccountsDbContext context)
    {
        _context = context;
    }
    
    public async Task<Account?> GetByIdAsync(Guid accountId)
    {
        return await _context.Accounts
            .Include(a => a.User)
            .FirstOrDefaultAsync(a => a.AccountId == accountId);
    }
    
    public async Task<Account?> GetByAccountNumberAsync(string accountNumber)
    {
        return await _context.Accounts
            .FirstOrDefaultAsync(a => a.AccountNumber == accountNumber);
    }
    
    public async Task<IEnumerable<Account>> GetByUserIdAsync(Guid userId)
    {
        return await _context.Accounts
            .Where(a => a.UserId == userId)
            .ToListAsync();
    }
    
    public async Task<bool> ExistsByAccountNumberAsync(string accountNumber)
    {
        return await _context.Accounts
            .AnyAsync(a => a.AccountNumber == accountNumber);
    }
    
    public async Task<Account> CreateAsync(Account account)
    {
        _context.Accounts.Add(account);
        await _context.SaveChangesAsync();
        return account;
    }
    
    public async Task<Account> UpdateAsync(Account account)
    {
        _context.Accounts.Update(account);
        await _context.SaveChangesAsync();
        return account;
    }
}
