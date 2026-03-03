using Backend.Shared.DTOs;

namespace BalanceQueryService.Services;

public interface IBalanceService
{
    Task<BalanceDto?> GetBalanceAsync(string accountNumber);
    Task<IEnumerable<BalanceDto>> GetAllBalancesAsync();
}
