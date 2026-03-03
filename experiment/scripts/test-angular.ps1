# Teste rapido Angular MFE
$ErrorActionPreference = "Continue"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "TESTE ANGULAR MFE" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$mfePath = "C:\microfrontend-research\Code\Projeto-Dissertacao\web\micro-frontends\micro-angular\mfe-accounts"

Write-Host "Navegando para: $mfePath" -ForegroundColor Yellow
Set-Location $mfePath

Write-Host "Iniciando MFE na porta 5001..." -ForegroundColor Yellow
Write-Host "Aguarde 'Compiled successfully' e acesse http://localhost:5001" -ForegroundColor Green
Write-Host ""
Write-Host "Pressione Ctrl+C para parar" -ForegroundColor Gray
Write-Host ""

npm run start
