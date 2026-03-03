using BalanceQueryService.Models;
using BalanceQueryService.Repositories;
using Backend.Shared.DTOs;

namespace BalanceQueryService.Services;

public class BalanceService : IBalanceService
{
    private readonly IBalanceRepository _balanceRepository;
    
    public BalanceService(IBalanceRepository balanceRepository)
    {
        _balanceRepository = balanceRepository;
    }
    
    public async Task<BalanceDto?> GetBalanceAsync(string accountNumber)
    {
        var balance = await _balanceRepository.GetByAccountNumberAsync(accountNumber);
        
        if (balance == null)
        {
            return null;
        }
        
        return MapToDto(balance);
    }
    
    public async Task<IEnumerable<BalanceDto>> GetAllBalancesAsync()
    {
        var balances = await _balanceRepository.GetAllBalancesAsync();
        return balances.Select(MapToDto).ToList();
    }
    
    private BalanceDto MapToDto(Balance balance)
    {
        return new BalanceDto
        {
            AccountNumber = balance.AccountNumber,
            CurrentBalance = balance.CurrentBalance,
            Currency = balance.Currency,
            TotalCredits = balance.TotalCredits,
            TotalDebits = balance.TotalDebits,
            TransactionCount = balance.TransactionCount,
            LastUpdated = balance.LastUpdated
        };
    }
}
