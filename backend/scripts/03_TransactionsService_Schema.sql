-- ============================================
-- Script: Schema do Transactions Service
-- Descrição: Event Store para transações (Event Sourcing)
-- Database: TransactionsDB
-- ============================================

USE TransactionsDB;
GO

-- Event Store para Transactions (Event Sourcing Principal)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'EventStore_Transactions')
BEGIN
    CREATE TABLE EventStore_Transactions (
        EventId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        AggregateId UNIQUEIDENTIFIER NOT NULL, -- TransactionId
        AccountId UNIQUEIDENTIFIER NOT NULL,
        EventType NVARCHAR(256) NOT NULL,
        EventData NVARCHAR(MAX) NOT NULL, -- JSON com detalhes da transação
        Amount DECIMAL(18, 2) NOT NULL,
        TransactionType NVARCHAR(50) NOT NULL, -- 'Credit', 'Debit'
        Timestamp DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        Version INT NOT NULL,
        ProcessedBy NVARCHAR(256) NULL,
        
        CONSTRAINT UQ_EventStore_Transactions_Aggregate_Version 
            UNIQUE (AggregateId, Version),
        CONSTRAINT CK_EventStore_TransactionType 
            CHECK (TransactionType IN ('Credit', 'Debit'))
    );
    
    CREATE INDEX IX_EventStore_Transactions_AggregateId 
        ON EventStore_Transactions(AggregateId);
    CREATE INDEX IX_EventStore_Transactions_AccountId 
        ON EventStore_Transactions(AccountId);
    CREATE INDEX IX_EventStore_Transactions_Timestamp 
        ON EventStore_Transactions(Timestamp);
    CREATE INDEX IX_EventStore_Transactions_EventType 
        ON EventStore_Transactions(EventType);
    CREATE INDEX IX_EventStore_Transactions_TransactionType 
        ON EventStore_Transactions(TransactionType);
    
    PRINT 'Tabela EventStore_Transactions criada com sucesso!';
END
GO

-- Tabela de Snapshots para otimização (opcional, mas recomendado)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'TransactionSnapshots')
BEGIN
    CREATE TABLE TransactionSnapshots (
        SnapshotId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        AccountId UNIQUEIDENTIFIER NOT NULL,
        CurrentBalance DECIMAL(18, 2) NOT NULL,
        LastEventVersion INT NOT NULL,
        SnapshotTimestamp DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        
        CONSTRAINT UQ_TransactionSnapshots_AccountId UNIQUE (AccountId)
    );
    
    CREATE INDEX IX_TransactionSnapshots_AccountId 
        ON TransactionSnapshots(AccountId);
    
    PRINT 'Tabela TransactionSnapshots criada com sucesso!';
END
GO

-- Outbox Pattern para garantir entrega de eventos
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'OutboxEvents')
BEGIN
    CREATE TABLE OutboxEvents (
        OutboxId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        EventType NVARCHAR(256) NOT NULL,
        EventData NVARCHAR(MAX) NOT NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        ProcessedAt DATETIME2 NULL,
        IsProcessed BIT NOT NULL DEFAULT 0,
        RetryCount INT NOT NULL DEFAULT 0,
        
        CONSTRAINT CK_OutboxEvents_RetryCount CHECK (RetryCount >= 0)
    );
    
    CREATE INDEX IX_OutboxEvents_IsProcessed 
        ON OutboxEvents(IsProcessed);
    CREATE INDEX IX_OutboxEvents_CreatedAt 
        ON OutboxEvents(CreatedAt);
    
    PRINT 'Tabela OutboxEvents criada com sucesso!';
END
GO

PRINT '==============================================';
PRINT 'Schema do Transactions Service criado com sucesso!';
PRINT '==============================================';
GO
