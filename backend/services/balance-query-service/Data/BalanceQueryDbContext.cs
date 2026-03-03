using Microsoft.EntityFrameworkCore;
using BalanceQueryService.Models;

namespace BalanceQueryService.Data;

public class BalanceQueryDbContext : DbContext
{
    public BalanceQueryDbContext(DbContextOptions<BalanceQueryDbContext> options) : base(options)
    {
    }
    
    public DbSet<Balance> Balances { get; set; }
    public DbSet<BalanceProjection> BalanceProjections { get; set; }
    public DbSet<TransactionHistory> TransactionHistory { get; set; }
    public DbSet<ProcessedEvent> ProcessedEvents { get; set; }
    
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // Balance configuration (keyless for view)
        modelBuilder.Entity<Balance>()
            .HasNoKey()
            .ToView("vw_Balances"); // View que será criada no banco
        
        // BalanceProjection configuration
        modelBuilder.Entity<BalanceProjection>(entity =>
        {
            entity.HasKey(e => e.AccountId);
            entity.Property(e => e.AccountNumber).IsRequired().HasMaxLength(20);
            entity.Property(e => e.UserId).IsRequired();
            entity.Property(e => e.CurrentBalance).HasPrecision(18, 2);
            entity.Property(e => e.Currency).IsRequired().HasMaxLength(3);
            entity.Property(e => e.LastUpdated).IsRequired();
            entity.Property(e => e.TotalCredits).HasPrecision(18, 2);
            entity.Property(e => e.TotalDebits).HasPrecision(18, 2);
            entity.Property(e => e.TransactionCount).IsRequired();
            entity.HasIndex(e => e.UserId);
            entity.HasIndex(e => e.AccountNumber);
        });
        
        // TransactionHistory configuration
        modelBuilder.Entity<TransactionHistory>(entity =>
        {
            entity.HasKey(e => e.TransactionHistoryId);
            entity.Property(e => e.TransactionId).IsRequired();
            entity.Property(e => e.AccountId).IsRequired();
            entity.Property(e => e.TransactionType).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Amount).HasPrecision(18, 2);
            entity.Property(e => e.BalanceAfter).HasPrecision(18, 2);
            entity.Property(e => e.Description).HasMaxLength(512);
            entity.Property(e => e.Timestamp).IsRequired();
            entity.Property(e => e.ProcessedAt).IsRequired();
            entity.HasIndex(e => e.AccountId);
            entity.HasIndex(e => e.TransactionId);
            entity.HasIndex(e => e.Timestamp);
            
            entity.HasOne(e => e.BalanceProjection)
                .WithMany(b => b.TransactionHistories)
                .HasForeignKey(e => e.AccountId)
                .OnDelete(DeleteBehavior.Cascade);
        });
        
        // ProcessedEvent configuration
        modelBuilder.Entity<ProcessedEvent>(entity =>
        {
            entity.HasKey(e => e.EventId);
            entity.Property(e => e.EventType).IsRequired().HasMaxLength(256);
            entity.Property(e => e.ProcessedAt).IsRequired();
            entity.HasIndex(e => e.ProcessedAt);
            entity.HasIndex(e => e.AccountId);
        });
    }
}
