using Backend.Shared.DTOs;

namespace AccountsService.Services;

public interface IAccountService
{
    Task<AccountDto> CreateAccountAsync(CreateAccountDto dto);
    Task<AccountDto?> GetAccountByIdAsync(Guid accountId);
    Task<IEnumerable<AccountDto>> GetAccountsByUserIdAsync(Guid userId);
}
