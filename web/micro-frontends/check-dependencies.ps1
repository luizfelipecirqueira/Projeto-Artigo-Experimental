# Script de verificação e instalação de dependências para React e Vue MFEs

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "   Verificação de Dependências" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Continue"

function Check-And-Install {
    param(
        [string]$Name,
        [string]$Path
    )
    
    Write-Host "Verificando $Name..." -ForegroundColor Yellow
    
    if (Test-Path "$Path\node_modules") {
        Write-Host "  ✓ node_modules existe" -ForegroundColor Green
    } else {
        Write-Host "  ⚠ node_modules não encontrado. Instalando..." -ForegroundColor Yellow
        Push-Location $Path
        npm install
        Pop-Location
        
        if (Test-Path "$Path\node_modules") {
            Write-Host "  ✓ Dependências instaladas com sucesso" -ForegroundColor Green
        } else {
            Write-Host "  ✗ Erro ao instalar dependências" -ForegroundColor Red
        }
    }
}

Write-Host ">>> REACT MFEs <<<" -ForegroundColor Magenta
Write-Host ""

Check-And-Install "React Shell" "micro-react\shell"
Check-And-Install "React MFE Accounts" "micro-react\mfe-accounts"
Check-And-Install "React MFE Transactions" "micro-react\mfe-transactions"
Check-And-Install "React MFE Reports" "micro-react\mfe-reports"

Write-Host ""
Write-Host ">>> VUE MFEs <<<" -ForegroundColor Magenta
Write-Host ""

Check-And-Install "Vue Shell" "micro-vue\shell"
Check-And-Install "Vue MFE Accounts" "micro-vue\mfe-accounts"
Check-And-Install "Vue MFE Transactions" "micro-vue\mfe-transactions"
Check-And-Install "Vue MFE Reports" "micro-vue\mfe-reports"

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "   Verificação Concluída!" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""
Write-Host "Próximo passo: Execute os scripts de build-and-run:" -ForegroundColor Cyan
Write-Host "  • micro-react\build-and-run-all.ps1" -ForegroundColor White
Write-Host "  • micro-vue\build-and-run-all.ps1" -ForegroundColor White
Write-Host ""
