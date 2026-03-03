using Backend.Shared.Interfaces;

namespace TransactionsService.Infrastructure;

public class InMemoryEventPublisher : IEventPublisher
{
    private readonly ILogger<InMemoryEventPublisher> _logger;
    
    public InMemoryEventPublisher(ILogger<InMemoryEventPublisher> logger)
    {
        _logger = logger;
    }
    
    public Task PublishAsync<T>(T @event) where T : class
    {
        // Simulação de publicação de evento
        // Em produção, aqui seria usado RabbitMQ, Azure Service Bus, etc.
        _logger.LogInformation("Evento publicado: {EventType} - {Event}", 
            typeof(T).Name, 
            System.Text.Json.JsonSerializer.Serialize(@event));
        
        return Task.CompletedTask;
    }
}
