using AccountsService.Models;

namespace AccountsService.Repositories;

public interface IAccountRepository
{
    Task<Account?> GetByIdAsync(Guid accountId);
    Task<Account?> GetByAccountNumberAsync(string accountNumber);
    Task<IEnumerable<Account>> GetByUserIdAsync(Guid userId);
    Task<bool> ExistsByAccountNumberAsync(string accountNumber);
    Task<Account> CreateAsync(Account account);
    Task<Account> UpdateAsync(Account account);
}
