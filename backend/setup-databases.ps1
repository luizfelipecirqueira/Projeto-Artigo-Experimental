# Script para executar os scripts SQL em ordem
# Uso: .\setup-databases.ps1

param(
    [string]$ServerInstance = "localhost",
    [switch]$UseTrustedConnection = $true,
    [string]$Username = "",
    [string]$Password = ""
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup de Banco de Dados - Backend" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verifica se o módulo SqlServer está instalado
Write-Host "Verificando módulo SqlServer..." -ForegroundColor Yellow
if (-not (Get-Module -ListAvailable -Name SqlServer)) {
    Write-Host "Módulo SqlServer não encontrado. Tentando instalar..." -ForegroundColor Yellow
    try {
        Install-Module -Name SqlServer -Force -AllowClobber -Scope CurrentUser
        Write-Host "✓ Módulo SqlServer instalado com sucesso" -ForegroundColor Green
    } catch {
        Write-Host "⚠ Não foi possível instalar o módulo SqlServer automaticamente." -ForegroundColor Yellow
        Write-Host "  Você pode executar os scripts manualmente no SQL Server Management Studio." -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Scripts localizados em: backend\scripts\" -ForegroundColor White
        Write-Host ""
        Write-Host "Pressione qualquer tecla para abrir a pasta de scripts..." -ForegroundColor Cyan
        $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
        
        $scriptsPath = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) "scripts"
        explorer $scriptsPath
        exit 0
    }
}

Import-Module SqlServer

Write-Host ""

# Define o diretório de scripts
$scriptsPath = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) "scripts"

# Scripts em ordem de execução
$scripts = @(
    "01_CreateDatabases.sql",
    "02_AccountsService_Schema.sql",
    "03_TransactionsService_Schema.sql",
    "04_BalanceQueryService_Schema.sql"
)

# Monta a string de conexão
if ($UseTrustedConnection) {
    $connectionString = "Server=$ServerInstance;Integrated Security=True;TrustServerCertificate=True;"
} else {
    if ([string]::IsNullOrEmpty($Username) -or [string]::IsNullOrEmpty($Password)) {
        Write-Host "✗ Username e Password são obrigatórios quando não usa Trusted Connection" -ForegroundColor Red
        exit 1
    }
    $connectionString = "Server=$ServerInstance;User Id=$Username;Password=$Password;TrustServerCertificate=True;"
}

Write-Host "Configuração:" -ForegroundColor Yellow
Write-Host "  Servidor: $ServerInstance" -ForegroundColor White
Write-Host "  Autenticação: $(if ($UseTrustedConnection) { 'Windows (Trusted)' } else { 'SQL Server' })" -ForegroundColor White
Write-Host ""

# Testa a conexão
Write-Host "Testando conexão com o SQL Server..." -ForegroundColor Yellow
try {
    $testQuery = "SELECT @@VERSION"
    $result = Invoke-Sqlcmd -Query $testQuery -ServerInstance $ServerInstance -TrustServerCertificate
    Write-Host "✓ Conexão estabelecida com sucesso" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "✗ Erro ao conectar ao SQL Server:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host ""
    Write-Host "Verifique se:" -ForegroundColor Yellow
    Write-Host "  1. O SQL Server está em execução" -ForegroundColor White
    Write-Host "  2. O nome do servidor está correto" -ForegroundColor White
    Write-Host "  3. Suas credenciais estão corretas" -ForegroundColor White
    exit 1
}

# Executa cada script
foreach ($script in $scripts) {
    $scriptPath = Join-Path $scriptsPath $script
    
    Write-Host "----------------------------------------" -ForegroundColor Cyan
    Write-Host "Executando: $script" -ForegroundColor Yellow
    Write-Host "----------------------------------------" -ForegroundColor Cyan
    
    if (-not (Test-Path $scriptPath)) {
        Write-Host "✗ Script não encontrado: $scriptPath" -ForegroundColor Red
        continue
    }
    
    try {
        # Lê o conteúdo do script
        $sqlContent = Get-Content $scriptPath -Raw
        
        # Executa o script
        Invoke-Sqlcmd -Query $sqlContent -ServerInstance $ServerInstance -TrustServerCertificate -Verbose
        
        Write-Host "✓ Script executado com sucesso" -ForegroundColor Green
        Write-Host ""
    } catch {
        Write-Host "✗ Erro ao executar script:" -ForegroundColor Red
        Write-Host $_.Exception.Message -ForegroundColor Red
        Write-Host ""
        
        Write-Host "Deseja continuar com os próximos scripts? (S/N)" -ForegroundColor Yellow
        $continue = Read-Host
        if ($continue -ne "S" -and $continue -ne "s") {
            Write-Host "Execução cancelada." -ForegroundColor Red
            exit 1
        }
        Write-Host ""
    }
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup de Banco de Dados Concluído!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verifica os bancos criados
Write-Host "Verificando bancos de dados criados..." -ForegroundColor Yellow
try {
    $query = "SELECT name FROM sys.databases WHERE name IN ('AccountsDB', 'TransactionsDB', 'BalanceQueryDB') ORDER BY name"
    $databases = Invoke-Sqlcmd -Query $query -ServerInstance $ServerInstance -TrustServerCertificate
    
    Write-Host ""
    Write-Host "Bancos de Dados Criados:" -ForegroundColor Green
    foreach ($db in $databases) {
        Write-Host "  ✓ $($db.name)" -ForegroundColor White
    }
    Write-Host ""
} catch {
    Write-Host "⚠ Não foi possível verificar os bancos de dados" -ForegroundColor Yellow
}

Write-Host "Próximo passo: Execute run-all-services.ps1 para iniciar os microserviços" -ForegroundColor Cyan
Write-Host ""
