using Microsoft.EntityFrameworkCore;
using BalanceQueryService.Data;
using BalanceQueryService.Models;

namespace BalanceQueryService.Repositories;

public class BalanceRepository : IBalanceRepository
{
    private readonly BalanceQueryDbContext _context;
    
    public BalanceRepository(BalanceQueryDbContext context)
    {
        _context = context;
    }
    
    public async Task<Balance?> GetByAccountNumberAsync(string accountNumber)
    {
        return await _context.Balances
            .FirstOrDefaultAsync(b => b.AccountNumber == accountNumber);
    }
    
    public async Task<IEnumerable<Balance>> GetAllBalancesAsync()
    {
        return await _context.Balances.ToListAsync();
    }
}
