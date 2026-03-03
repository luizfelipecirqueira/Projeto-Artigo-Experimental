using Microsoft.EntityFrameworkCore;
using TransactionsService.Models;

namespace TransactionsService.Data;

public class TransactionsDbContext : DbContext
{
    public TransactionsDbContext(DbContextOptions<TransactionsDbContext> options) : base(options)
    {
    }
    
    public DbSet<Transaction> Transactions { get; set; }
    public DbSet<EventStoreTransaction> EventStore_Transactions { get; set; }
    public DbSet<TransactionSnapshot> TransactionSnapshots { get; set; }
    public DbSet<OutboxEvent> OutboxEvents { get; set; }
    
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // Transaction configuration
        modelBuilder.Entity<Transaction>(entity =>
        {
            entity.HasKey(e => e.TransactionId);
            entity.Property(e => e.AccountNumber).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Type).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Amount).HasPrecision(18, 2);
            entity.Property(e => e.Description).HasMaxLength(500);
            entity.Property(e => e.CreatedAt).IsRequired();
            entity.HasIndex(e => e.AccountNumber);
            entity.HasIndex(e => e.CreatedAt);
        });
        
        // EventStore configuration
        modelBuilder.Entity<EventStoreTransaction>(entity =>
        {
            entity.HasKey(e => e.EventId);
            entity.Property(e => e.AggregateId).IsRequired();
            entity.Property(e => e.AccountId).IsRequired();
            entity.Property(e => e.EventType).IsRequired().HasMaxLength(256);
            entity.Property(e => e.EventData).IsRequired();
            entity.Property(e => e.Amount).HasPrecision(18, 2);
            entity.Property(e => e.TransactionType).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Timestamp).IsRequired();
            entity.Property(e => e.Version).IsRequired();
            entity.HasIndex(e => new { e.AggregateId, e.Version }).IsUnique();
            entity.HasIndex(e => e.AccountId);
            entity.HasIndex(e => e.Timestamp);
        });
        
        // Snapshot configuration
        modelBuilder.Entity<TransactionSnapshot>(entity =>
        {
            entity.HasKey(e => e.SnapshotId);
            entity.Property(e => e.AccountId).IsRequired();
            entity.Property(e => e.CurrentBalance).HasPrecision(18, 2);
            entity.Property(e => e.LastEventVersion).IsRequired();
            entity.Property(e => e.SnapshotTimestamp).IsRequired();
            entity.HasIndex(e => e.AccountId).IsUnique();
        });
        
        // Outbox configuration
        modelBuilder.Entity<OutboxEvent>(entity =>
        {
            entity.HasKey(e => e.OutboxId);
            entity.Property(e => e.EventType).IsRequired().HasMaxLength(256);
            entity.Property(e => e.EventData).IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();
            entity.Property(e => e.IsProcessed).IsRequired();
            entity.Property(e => e.RetryCount).IsRequired();
            entity.HasIndex(e => e.IsProcessed);
        });
    }
}
