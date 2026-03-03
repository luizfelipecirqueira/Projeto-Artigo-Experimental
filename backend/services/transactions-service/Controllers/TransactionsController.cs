using Microsoft.AspNetCore.Mvc;
using TransactionsService.Services;
using Backend.Shared.DTOs;

namespace TransactionsService.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TransactionsController : ControllerBase
{
    private readonly ITransactionService _transactionService;
    private readonly ILogger<TransactionsController> _logger;
    
    public TransactionsController(
        ITransactionService transactionService,
        ILogger<TransactionsController> logger)
    {
        _transactionService = transactionService;
        _logger = logger;
    }
    
    /// <summary>
    /// Processa um crédito na conta
    /// </summary>
    [HttpPost("credit")]
    public async Task<ActionResult<TransactionDto>> ProcessCredit(ProcessTransactionDto dto)
    {
        try
        {
            var createDto = new CreateTransactionDto
            {
                AccountNumber = dto.AccountNumber,
                Type = "Credit",
                Amount = dto.Amount,
                Description = dto.Description
            };
            
            var result = await _transactionService.CreateTransactionAsync(createDto);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao processar crédito");
            return StatusCode(500, "Erro ao processar crédito");
        }
    }
    
    /// <summary>
    /// Processa um débito na conta
    /// </summary>
    [HttpPost("debit")]
    public async Task<ActionResult<TransactionDto>> ProcessDebit(ProcessTransactionDto dto)
    {
        try
        {
            var createDto = new CreateTransactionDto
            {
                AccountNumber = dto.AccountNumber,
                Type = "Debit",
                Amount = dto.Amount,
                Description = dto.Description
            };
            
            var result = await _transactionService.CreateTransactionAsync(createDto);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao processar débito");
            return StatusCode(500, "Erro ao processar débito");
        }
    }
    
    /// <summary>
    /// Obtém histórico de transações de uma conta
    /// </summary>
    [HttpGet("account/{accountNumber}")]
    public async Task<ActionResult<IEnumerable<TransactionDto>>> GetAccountTransactions(string accountNumber)
    {
        try
        {
            var transactions = await _transactionService.GetTransactionsByAccountAsync(accountNumber);
            return Ok(transactions);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao obter transações");
            return StatusCode(500, "Erro ao obter transações");
        }
    }
    
    /// <summary>
    /// Obtém uma transação específica
    /// </summary>
    [HttpGet("{transactionId}")]
    public async Task<ActionResult<TransactionDto>> GetTransaction(Guid transactionId)
    {
        try
        {
            var transaction = await _transactionService.GetTransactionByIdAsync(transactionId);
            
            if (transaction == null)
            {
                return NotFound();
            }
            
            return Ok(transaction);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao obter transação");
            return StatusCode(500, "Erro ao obter transação");
        }
    }
    
    /// <summary>
    /// Obtém saldo atual de uma conta
    /// </summary>
    [HttpGet("balance/{accountNumber}")]
    public async Task<ActionResult<BalanceDto>> GetBalance(string accountNumber)
    {
        try
        {
            var balance = await _transactionService.GetBalanceAsync(accountNumber);
            return Ok(balance);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao obter saldo");
            return StatusCode(500, "Erro ao obter saldo");
        }
    }
}
