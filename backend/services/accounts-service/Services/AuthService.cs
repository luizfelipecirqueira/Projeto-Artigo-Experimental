using AccountsService.Models;
using AccountsService.Repositories;
using Backend.Shared.DTOs;
using Backend.Shared.Events;
using Backend.Shared.Interfaces;

namespace AccountsService.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IEventStore _eventStore;
    private readonly IEventPublisher _eventPublisher;
    private readonly ILogger<AuthService> _logger;
    
    public AuthService(
        IUserRepository userRepository,
        IEventStore eventStore,
        IEventPublisher eventPublisher,
        ILogger<AuthService> logger)
    {
        _userRepository = userRepository;
        _eventStore = eventStore;
        _eventPublisher = eventPublisher;
        _logger = logger;
    }
    
    public async Task<LoginResponseDto> RegisterAsync(RegisterUserDto dto)
    {
        // Validar se usuário já existe
        if (await _userRepository.ExistsByEmailAsync(dto.Email))
        {
            throw new InvalidOperationException("Email já cadastrado");
        }
        
        // Criar usuário
        var user = new User
        {
            UserId = Guid.NewGuid(),
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            FullName = dto.FullName,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        };
        
        await _userRepository.CreateAsync(user);
        
        // Event Sourcing
        var userEvent = new UserRegisteredEvent
        {
            UserId = user.UserId,
            Email = user.Email,
            FullName = user.FullName
        };
        
        await _eventStore.SaveEventAsync(user.UserId, userEvent, 1);
        await _eventPublisher.PublishAsync(userEvent);
        
        _logger.LogInformation("Usuário registrado: {UserId}", user.UserId);
        
        return new LoginResponseDto
        {
            UserId = user.UserId,
            Email = user.Email,
            FullName = user.FullName,
            Token = "simulated-jwt-token"
        };
    }
    
    public async Task<LoginResponseDto> LoginAsync(LoginDto dto)
    {
        var user = await _userRepository.GetByEmailAsync(dto.Email);
        
        if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
        {
            throw new UnauthorizedAccessException("Credenciais inválidas");
        }
        
        if (!user.IsActive)
        {
            throw new UnauthorizedAccessException("Usuário inativo");
        }
        
        _logger.LogInformation("Login realizado: {UserId}", user.UserId);
        
        return new LoginResponseDto
        {
            UserId = user.UserId,
            Email = user.Email,
            FullName = user.FullName,
            Token = "simulated-jwt-token"
        };
    }
}
