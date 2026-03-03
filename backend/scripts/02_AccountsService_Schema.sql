-- ============================================
-- Script: Schema do Accounts Service
-- Descrição: Cria tabelas de usuários e contas
-- Database: AccountsDB
-- ============================================

USE AccountsDB;
GO

-- Tabela de Usuários
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Users')
BEGIN
    CREATE TABLE Users (
        UserId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        Email NVARCHAR(256) NOT NULL UNIQUE,
        PasswordHash NVARCHAR(512) NOT NULL,
        FullName NVARCHAR(256) NOT NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        UpdatedAt DATETIME2 NULL,
        IsActive BIT NOT NULL DEFAULT 1,
        
        CONSTRAINT CK_Users_Email CHECK (Email LIKE '%@%.%')
    );
    
    CREATE INDEX IX_Users_Email ON Users(Email);
    CREATE INDEX IX_Users_CreatedAt ON Users(CreatedAt);
    
    PRINT 'Tabela Users criada com sucesso!';
END
GO

-- Tabela de Contas Financeiras
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Accounts')
BEGIN
    CREATE TABLE Accounts (
        AccountId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        UserId UNIQUEIDENTIFIER NOT NULL,
        AccountNumber NVARCHAR(20) NOT NULL UNIQUE,
        AccountType NVARCHAR(50) NOT NULL, -- 'Checking', 'Savings'
        Currency NVARCHAR(3) NOT NULL DEFAULT 'BRL',
        CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        UpdatedAt DATETIME2 NULL,
        IsActive BIT NOT NULL DEFAULT 1,
        
        CONSTRAINT FK_Accounts_Users FOREIGN KEY (UserId) 
            REFERENCES Users(UserId) ON DELETE CASCADE,
        CONSTRAINT CK_Accounts_AccountType 
            CHECK (AccountType IN ('Checking', 'Savings'))
    );
    
    CREATE INDEX IX_Accounts_UserId ON Accounts(UserId);
    CREATE INDEX IX_Accounts_AccountNumber ON Accounts(AccountNumber);
    CREATE INDEX IX_Accounts_CreatedAt ON Accounts(CreatedAt);
    
    PRINT 'Tabela Accounts criada com sucesso!';
END
GO

-- Event Store para Accounts Service (Event Sourcing)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'EventStore_Accounts')
BEGIN
    CREATE TABLE EventStore_Accounts (
        EventId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        AggregateId UNIQUEIDENTIFIER NOT NULL, -- AccountId ou UserId
        EventType NVARCHAR(256) NOT NULL,
        EventData NVARCHAR(MAX) NOT NULL, -- JSON
        Timestamp DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        Version INT NOT NULL,
        
        CONSTRAINT UQ_EventStore_Accounts_Aggregate_Version 
            UNIQUE (AggregateId, Version)
    );
    
    CREATE INDEX IX_EventStore_Accounts_AggregateId ON EventStore_Accounts(AggregateId);
    CREATE INDEX IX_EventStore_Accounts_Timestamp ON EventStore_Accounts(Timestamp);
    CREATE INDEX IX_EventStore_Accounts_EventType ON EventStore_Accounts(EventType);
    
    PRINT 'Tabela EventStore_Accounts criada com sucesso!';
END
GO

PRINT '==============================================';
PRINT 'Schema do Accounts Service criado com sucesso!';
PRINT '==============================================';
GO
