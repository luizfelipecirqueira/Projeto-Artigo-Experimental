using Microsoft.AspNetCore.Mvc;
using AccountsService.Services;
using Backend.Shared.DTOs;

namespace AccountsService.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AccountsController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IAccountService _accountService;
    private readonly ILogger<AccountsController> _logger;
    
    public AccountsController(
        IAuthService authService,
        IAccountService accountService,
        ILogger<AccountsController> logger)
    {
        _authService = authService;
        _accountService = accountService;
        _logger = logger;
    }
    
    /// <summary>
    /// Registra um novo usuário
    /// </summary>
    [HttpPost("register")]
    public async Task<ActionResult<LoginResponseDto>> Register(RegisterUserDto dto)
    {
        try
        {
            var result = await _authService.RegisterAsync(dto);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao registrar usuário");
            return StatusCode(500, "Erro ao registrar usuário");
        }
    }
    
    /// <summary>
    /// Realiza login
    /// </summary>
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponseDto>> Login(LoginDto dto)
    {
        try
        {
            var result = await _authService.LoginAsync(dto);
            return Ok(result);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao fazer login");
            return StatusCode(500, "Erro ao fazer login");
        }
    }
    
    /// <summary>
    /// Cria uma nova conta financeira
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<AccountDto>> CreateAccount(CreateAccountDto dto)
    {
        try
        {
            var result = await _accountService.CreateAccountAsync(dto);
            return CreatedAtAction(nameof(GetAccount), new { id = result.AccountId }, result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao criar conta");
            return StatusCode(500, "Erro ao criar conta");
        }
    }
    
    /// <summary>
    /// Obtém uma conta por ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<AccountDto>> GetAccount(Guid id)
    {
        try
        {
            var result = await _accountService.GetAccountByIdAsync(id);
            
            if (result == null)
            {
                return NotFound();
            }
            
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao obter conta");
            return StatusCode(500, "Erro ao obter conta");
        }
    }
    
    /// <summary>
    /// Lista todas as contas de um usuário
    /// </summary>
    [HttpGet("user/{userId}")]
    public async Task<ActionResult<IEnumerable<AccountDto>>> GetUserAccounts(Guid userId)
    {
        try
        {
            var result = await _accountService.GetAccountsByUserIdAsync(userId);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao obter contas do usuário");
            return StatusCode(500, "Erro ao obter contas do usuário");
        }
    }
}
