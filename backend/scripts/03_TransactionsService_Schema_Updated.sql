-- ============================================
-- Script: Schema Completo do Transactions Service
-- Descrição: Tabelas de transações + Event Store
-- Database: TransactionsDB
-- ============================================

USE TransactionsDB;
GO

-- Tabela de Transações (Read Model para CQRS)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Transactions')
BEGIN
    CREATE TABLE Transactions (
        TransactionId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        AccountNumber NVARCHAR(50) NOT NULL,
        Type NVARCHAR(50) NOT NULL, -- 'Credit', 'Debit'
        Amount DECIMAL(18, 2) NOT NULL,
        Description NVARCHAR(500) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        
        CONSTRAINT CK_Transactions_Type 
            CHECK (Type IN ('Credit', 'Debit')),
        CONSTRAINT CK_Transactions_Amount 
            CHECK (Amount > 0)
    );
    
    CREATE INDEX IX_Transactions_AccountNumber ON Transactions(AccountNumber);
    CREATE INDEX IX_Transactions_CreatedAt ON Transactions(CreatedAt);
    CREATE INDEX IX_Transactions_Type ON Transactions(Type);
    
    PRINT 'Tabela Transactions criada com sucesso!';
END
GO

-- Event Store para Transactions (Event Sourcing)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'EventStore_Transactions')
BEGIN
    CREATE TABLE EventStore_Transactions (
        EventId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        AggregateId UNIQUEIDENTIFIER NOT NULL, -- TransactionId
        AccountNumber NVARCHAR(50) NOT NULL,
        EventType NVARCHAR(256) NOT NULL,
        EventData NVARCHAR(MAX) NOT NULL, -- JSON
        Amount DECIMAL(18, 2) NOT NULL,
        TransactionType NVARCHAR(50) NOT NULL, -- 'Credit', 'Debit'
        Timestamp DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        Version INT NOT NULL,
        
        CONSTRAINT UQ_EventStore_Transactions_Aggregate_Version 
            UNIQUE (AggregateId, Version),
        CONSTRAINT CK_EventStore_TransactionType 
            CHECK (TransactionType IN ('Credit', 'Debit'))
    );
    
    CREATE INDEX IX_EventStore_Transactions_AggregateId ON EventStore_Transactions(AggregateId);
    CREATE INDEX IX_EventStore_Transactions_AccountNumber ON EventStore_Transactions(AccountNumber);
    CREATE INDEX IX_EventStore_Transactions_Timestamp ON EventStore_Transactions(Timestamp);
    CREATE INDEX IX_EventStore_Transactions_EventType ON EventStore_Transactions(EventType);
    
    PRINT 'Tabela EventStore_Transactions criada com sucesso!';
END
GO

PRINT '==============================================';
PRINT 'Schema do Transactions Service criado com sucesso!';
PRINT 'Tabelas: Transactions, EventStore_Transactions';
PRINT '==============================================';
GO
