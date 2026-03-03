using Backend.Shared.DTOs;

namespace AccountsService.Services;

public interface IAuthService
{
    Task<LoginResponseDto> RegisterAsync(RegisterUserDto dto);
    Task<LoginResponseDto> LoginAsync(LoginDto dto);
}
