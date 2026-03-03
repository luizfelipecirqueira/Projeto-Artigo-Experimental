using Microsoft.AspNetCore.Mvc;
using BalanceQueryService.Services;
using Backend.Shared.DTOs;
using Backend.Shared.Events;

namespace BalanceQueryService.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BalanceController : ControllerBase
{
    private readonly IBalanceService _balanceService;
    private readonly EventHandlerService _eventHandler;
    private readonly ILogger<BalanceController> _logger;
    
    public BalanceController(
        IBalanceService balanceService,
        EventHandlerService eventHandler,
        ILogger<BalanceController> logger)
    {
        _balanceService = balanceService;
        _eventHandler = eventHandler;
        _logger = logger;
    }
    
    /// <summary>
    /// Obtém o saldo atual de uma conta
    /// </summary>
    [HttpGet("{accountNumber}")]
    public async Task<ActionResult<BalanceDto>> GetBalance(string accountNumber)
    {
        try
        {
            var balance = await _balanceService.GetBalanceAsync(accountNumber);
            
            if (balance == null)
            {
                return NotFound("Conta não encontrada");
            }
            
            return Ok(balance);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao obter saldo");
            return StatusCode(500, "Erro ao obter saldo");
        }
    }
    
    /// <summary>
    /// Obtém todos os saldos
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<BalanceDto>>> GetAllBalances()
    {
        try
        {
            var balances = await _balanceService.GetAllBalancesAsync();
            return Ok(balances);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao obter saldos");
            return StatusCode(500, "Erro ao obter saldos");
        }
    }
    
    /// <summary>
    /// Endpoint para simular recebimento de eventos (normalmente viria de um message broker)
    /// </summary>
    [HttpPost("events/account-created")]
    public async Task<IActionResult> HandleAccountCreated([FromBody] AccountCreatedEvent @event)
    {
        try
        {
            await _eventHandler.HandleAccountCreatedEventAsync(@event);
            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao processar evento");
            return StatusCode(500, "Erro ao processar evento");
        }
    }
    
    /// <summary>
    /// Endpoint para simular recebimento de eventos (normalmente viria de um message broker)
    /// </summary>
    [HttpPost("events/credit-processed")]
    public async Task<IActionResult> HandleCreditProcessed([FromBody] CreditProcessedEvent @event)
    {
        try
        {
            await _eventHandler.HandleCreditProcessedEventAsync(@event);
            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao processar evento");
            return StatusCode(500, "Erro ao processar evento");
        }
    }
    
    /// <summary>
    /// Endpoint para simular recebimento de eventos (normalmente viria de um message broker)
    /// </summary>
    [HttpPost("events/debit-processed")]
    public async Task<IActionResult> HandleDebitProcessed([FromBody] DebitProcessedEvent @event)
    {
        try
        {
            await _eventHandler.HandleDebitProcessedEventAsync(@event);
            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao processar evento");
            return StatusCode(500, "Erro ao processar evento");
        }
    }
}
