-- ============================================
-- Script: Criação de Databases
-- Descrição: Cria os bancos de dados para cada microserviço
-- Data: 2025-11-20
-- ============================================

USE master;
GO

-- Criar Database para Accounts Service
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'AccountsDB')
BEGIN
    CREATE DATABASE AccountsDB;
    PRINT 'Database AccountsDB criado com sucesso!';
END
ELSE
BEGIN
    PRINT 'Database AccountsDB já existe.';
END
GO

-- Criar Database para Transactions Service
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'TransactionsDB')
BEGIN
    CREATE DATABASE TransactionsDB;
    PRINT 'Database TransactionsDB criado com sucesso!';
END
ELSE
BEGIN
    PRINT 'Database TransactionsDB já existe.';
END
GO

-- Criar Database para Balance Query Service
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'BalanceQueryDB')
BEGIN
    CREATE DATABASE BalanceQueryDB;
    PRINT 'Database BalanceQueryDB criado com sucesso!';
END
ELSE
BEGIN
    PRINT 'Database BalanceQueryDB já existe.';
END
GO

PRINT '==============================================';
PRINT 'Todas as databases foram criadas com sucesso!';
PRINT '==============================================';
GO
