-- ============================================
-- Script: Schema do Balance Query Service
-- Descrição: Read Models para consultas (CQRS)
-- Database: BalanceQueryDB
-- ============================================

USE BalanceQueryDB;
GO

-- Projeção de Saldos (Read Model otimizado)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'BalanceProjections')
BEGIN
    CREATE TABLE BalanceProjections (
        AccountId UNIQUEIDENTIFIER PRIMARY KEY,
        AccountNumber NVARCHAR(20) NOT NULL,
        UserId UNIQUEIDENTIFIER NOT NULL,
        CurrentBalance DECIMAL(18, 2) NOT NULL DEFAULT 0,
        Currency NVARCHAR(3) NOT NULL DEFAULT 'BRL',
        LastTransactionId UNIQUEIDENTIFIER NULL,
        LastUpdated DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        TotalCredits DECIMAL(18, 2) NOT NULL DEFAULT 0,
        TotalDebits DECIMAL(18, 2) NOT NULL DEFAULT 0,
        TransactionCount INT NOT NULL DEFAULT 0,
        
        CONSTRAINT CK_BalanceProjections_Balance CHECK (CurrentBalance >= 0)
    );
    
    CREATE INDEX IX_BalanceProjections_UserId 
        ON BalanceProjections(UserId);
    CREATE INDEX IX_BalanceProjections_AccountNumber 
        ON BalanceProjections(AccountNumber);
    CREATE INDEX IX_BalanceProjections_LastUpdated 
        ON BalanceProjections(LastUpdated);
    
    PRINT 'Tabela BalanceProjections criada com sucesso!';
END
GO

-- Histórico de Transações (Read Model para consultas)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'TransactionHistory')
BEGIN
    CREATE TABLE TransactionHistory (
        TransactionHistoryId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        TransactionId UNIQUEIDENTIFIER NOT NULL,
        AccountId UNIQUEIDENTIFIER NOT NULL,
        TransactionType NVARCHAR(50) NOT NULL, -- 'Credit', 'Debit'
        Amount DECIMAL(18, 2) NOT NULL,
        BalanceAfter DECIMAL(18, 2) NOT NULL,
        Description NVARCHAR(512) NULL,
        Timestamp DATETIME2 NOT NULL,
        ProcessedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        
        CONSTRAINT FK_TransactionHistory_BalanceProjections 
            FOREIGN KEY (AccountId) 
            REFERENCES BalanceProjections(AccountId) ON DELETE CASCADE,
        CONSTRAINT CK_TransactionHistory_TransactionType 
            CHECK (TransactionType IN ('Credit', 'Debit')),
        CONSTRAINT CK_TransactionHistory_Amount 
            CHECK (Amount > 0)
    );
    
    CREATE INDEX IX_TransactionHistory_AccountId 
        ON TransactionHistory(AccountId);
    CREATE INDEX IX_TransactionHistory_TransactionId 
        ON TransactionHistory(TransactionId);
    CREATE INDEX IX_TransactionHistory_Timestamp 
        ON TransactionHistory(Timestamp DESC);
    CREATE INDEX IX_TransactionHistory_TransactionType 
        ON TransactionHistory(TransactionType);
    
    PRINT 'Tabela TransactionHistory criada com sucesso!';
END
GO

-- Tabela de controle de eventos processados (idempotência)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ProcessedEvents')
BEGIN
    CREATE TABLE ProcessedEvents (
        EventId UNIQUEIDENTIFIER PRIMARY KEY,
        EventType NVARCHAR(256) NOT NULL,
        ProcessedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        AccountId UNIQUEIDENTIFIER NULL
    );
    
    CREATE INDEX IX_ProcessedEvents_ProcessedAt 
        ON ProcessedEvents(ProcessedAt);
    CREATE INDEX IX_ProcessedEvents_AccountId 
        ON ProcessedEvents(AccountId);
    
    PRINT 'Tabela ProcessedEvents criada com sucesso!';
END
GO

-- View para consultas consolidadas
IF NOT EXISTS (SELECT * FROM sys.views WHERE name = 'vw_AccountSummary')
BEGIN
    EXEC('
    CREATE VIEW vw_AccountSummary AS
    SELECT 
        bp.AccountId,
        bp.AccountNumber,
        bp.UserId,
        bp.CurrentBalance,
        bp.Currency,
        bp.TotalCredits,
        bp.TotalDebits,
        bp.TransactionCount,
        bp.LastUpdated,
        (SELECT COUNT(*) FROM TransactionHistory th 
         WHERE th.AccountId = bp.AccountId 
         AND th.Timestamp >= DATEADD(day, -30, GETUTCDATE())) AS Last30DaysTransactions,
        (SELECT TOP 1 Timestamp FROM TransactionHistory th 
         WHERE th.AccountId = bp.AccountId 
         ORDER BY Timestamp DESC) AS LastTransactionDate
    FROM BalanceProjections bp
    ');
    
    PRINT 'View vw_AccountSummary criada com sucesso!';
END
GO

PRINT '==============================================';
PRINT 'Schema do Balance Query Service criado com sucesso!';
PRINT '==============================================';
GO
