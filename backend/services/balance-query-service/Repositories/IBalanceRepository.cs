using BalanceQueryService.Models;

namespace BalanceQueryService.Repositories;

public interface IBalanceRepository
{
    Task<Balance?> GetByAccountNumberAsync(string accountNumber);
    Task<IEnumerable<Balance>> GetAllBalancesAsync();
}
