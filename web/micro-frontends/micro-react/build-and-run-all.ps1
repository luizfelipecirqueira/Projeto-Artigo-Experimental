# Script para buildar e executar todos os MFEs React em modo preview
# Necessário porque @originjs/vite-plugin-federation só gera remoteEntry.js após build

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "   React MFEs - Build & Preview" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Continue"

# Função para buildar um MFE
function Build-MFE {
    param($Name, $Path)
    Write-Host "[BUILD] $Name..." -ForegroundColor Yellow
    Push-Location $Path
    npm run build 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✓ $Name build concluído" -ForegroundColor Green
    } else {
        Write-Host "  ✗ Erro no build de $Name" -ForegroundColor Red
    }
    Pop-Location
}

# 1. Buildar todos os MFEs
Write-Host "Passo 1: Building MFEs..." -ForegroundColor Cyan
Build-MFE "MFE Accounts" "mfe-accounts"
Build-MFE "MFE Transactions" "mfe-transactions"
Build-MFE "MFE Reports" "mfe-reports"
Build-MFE "Shell" "shell"

Write-Host ""
Write-Host "Passo 2: Iniciando servidores preview..." -ForegroundColor Cyan
Write-Host ""

# 2. Iniciar todos em preview mode
Write-Host "Iniciando MFE Accounts (porta 4001)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\mfe-accounts'; Write-Host 'MFE Accounts Preview Server' -ForegroundColor Green; npm run preview"

Start-Sleep -Seconds 2

Write-Host "Iniciando MFE Transactions (porta 4002)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\mfe-transactions'; Write-Host 'MFE Transactions Preview Server' -ForegroundColor Green; npm run preview"

Start-Sleep -Seconds 2

Write-Host "Iniciando MFE Reports (porta 4003)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\mfe-reports'; Write-Host 'MFE Reports Preview Server' -ForegroundColor Green; npm run preview"

Start-Sleep -Seconds 2

Write-Host "Iniciando Shell (porta 4000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\shell'; Write-Host 'Shell Preview Server' -ForegroundColor Green; npm run preview"

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "   Todos os servidores iniciados!" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""
Write-Host "URLs:" -ForegroundColor Cyan
Write-Host "  Shell:        http://localhost:4000" -ForegroundColor White
Write-Host "  Accounts:     http://localhost:4001" -ForegroundColor White
Write-Host "  Transactions: http://localhost:4002" -ForegroundColor White
Write-Host "  Reports:      http://localhost:4003" -ForegroundColor White
Write-Host ""
Write-Host "Pressione CTRL+C para parar este script." -ForegroundColor Yellow
Write-Host "Feche as janelas do PowerShell para parar os servidores." -ForegroundColor Yellow
Write-Host ""

# Manter o script rodando
while ($true) {
    Start-Sleep -Seconds 10
}
