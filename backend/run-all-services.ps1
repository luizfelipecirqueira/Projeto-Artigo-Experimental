# Script para executar todos os microservicos
# Uso: .\run-all-services.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Iniciando Microservicos - Backend" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verifica se o .NET 8 esta instalado
Write-Host "Verificando .NET SDK..." -ForegroundColor Yellow
try {
    $dotnetVersion = dotnet --version
    Write-Host "OK .NET SDK $dotnetVersion encontrado" -ForegroundColor Green
} catch {
    Write-Host "ERRO .NET SDK nao encontrado. Instale o .NET 8 SDK." -ForegroundColor Red
    exit 1
}

Write-Host ""

# Define o diretorio raiz do projeto
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

# Define os caminhos dos servicos
$accountsPath = Join-Path $projectRoot "services\accounts-service"
$transactionsPath = Join-Path $projectRoot "services\transactions-service"
$balancePath = Join-Path $projectRoot "services\balance-query-service"

# Funcao para restaurar e executar um servico
function Start-Service {
    param(
        [string]$ServicePath,
        [string]$ServiceName,
        [int]$Port
    )
    
    Write-Host "----------------------------------------" -ForegroundColor Cyan
    Write-Host "Iniciando: $ServiceName (Porta $Port)" -ForegroundColor Yellow
    Write-Host "----------------------------------------" -ForegroundColor Cyan
    
    if (-not (Test-Path $ServicePath)) {
        Write-Host "ERRO Caminho nao encontrado: $ServicePath" -ForegroundColor Red
        return
    }
    
    Push-Location $ServicePath
    
    Write-Host "Restaurando pacotes..." -ForegroundColor Gray
    dotnet restore --verbosity quiet
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "OK Pacotes restaurados" -ForegroundColor Green
        
        Write-Host "Executando servico..." -ForegroundColor Gray
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ServicePath'; dotnet run" -WindowStyle Normal
        
        Write-Host "OK Servico iniciado em nova janela" -ForegroundColor Green
        Write-Host "   URL: http://localhost:$Port" -ForegroundColor White
        Write-Host "   Swagger: http://localhost:$Port/swagger" -ForegroundColor White
    } else {
        Write-Host "ERRO ao restaurar pacotes" -ForegroundColor Red
    }
    
    Pop-Location
    Write-Host ""
}

# Banner de inicio
Write-Host "Iniciando todos os servicos..." -ForegroundColor Yellow
Write-Host ""
Start-Sleep -Seconds 1

# Iniciar Shared Library (apenas restore)
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host "Preparando: Biblioteca Compartilhada" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Cyan
$sharedPath = Join-Path $projectRoot "shared"
if (Test-Path $sharedPath) {
    Push-Location $sharedPath
    Write-Host "Restaurando pacotes..." -ForegroundColor Gray
    dotnet restore --verbosity quiet
    if ($LASTEXITCODE -eq 0) {
        Write-Host "OK Biblioteca compartilhada pronta" -ForegroundColor Green
    }
    Pop-Location
}
Write-Host ""
Start-Sleep -Seconds 1

# Iniciar os servicos
Start-Service -ServicePath $accountsPath -ServiceName "Accounts Service" -Port 5001
Start-Sleep -Seconds 2

Start-Service -ServicePath $transactionsPath -ServiceName "Transactions Service" -Port 5002
Start-Sleep -Seconds 2

Start-Service -ServicePath $balancePath -ServiceName "Balance Query Service" -Port 5003
Start-Sleep -Seconds 2

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Todos os servicos foram iniciados!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "URLs dos Servicos:" -ForegroundColor Yellow
Write-Host "  - Accounts Service:     http://localhost:5001/swagger" -ForegroundColor White
Write-Host "  - Transactions Service: http://localhost:5002/swagger" -ForegroundColor White
Write-Host "  - Balance Query Service: http://localhost:5003/swagger" -ForegroundColor White
Write-Host ""
Write-Host "Documentacao:" -ForegroundColor Yellow
Write-Host "  - README.md - Visao geral do projeto" -ForegroundColor White
Write-Host "  - GUIA_EXECUCAO.md - Passo a passo detalhado" -ForegroundColor White
Write-Host "  - ARQUITETURA.md - Documentacao tecnica" -ForegroundColor White
Write-Host "  - EXEMPLOS_REQUISICOES.md - Exemplos de APIs" -ForegroundColor White
Write-Host ""
Write-Host "Para parar os servicos, feche as janelas do PowerShell." -ForegroundColor Yellow
Write-Host ""
Write-Host "Aguardando servicos estabilizarem (30 segundos)..." -ForegroundColor Cyan
Start-Sleep -Seconds 30
Write-Host "OK Servicos prontos para uso!" -ForegroundColor Green
Write-Host ""
