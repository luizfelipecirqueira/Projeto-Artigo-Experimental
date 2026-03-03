# Script de Diagnostico Pre-Coleta
# Verifica se o sistema esta pronto para rodar o experimento

$ErrorActionPreference = "Continue"

function Write-Status($message, $status) {
    $color = if ($status -eq "OK") { "Green" } elseif ($status -eq "AVISO") { "Yellow" } else { "Red" }
    $symbol = if ($status -eq "OK") { "[OK]" } elseif ($status -eq "AVISO") { "[!]" } else { "[X]" }
    Write-Host "$symbol $message" -ForegroundColor $color
}

Clear-Host
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "DIAGNOSTICO PRE-COLETA" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Verificar arquivo de paginacao
Write-Host "[1] Arquivo de Paginacao..." -ForegroundColor Yellow
$pageFile = Get-CimInstance Win32_PageFileUsage
if ($pageFile.AllocatedBaseSize -ge 16384) {
    Write-Status "Arquivo de paginacao: $($pageFile.AllocatedBaseSize) MB" "OK"
} elseif ($pageFile.AllocatedBaseSize -ge 8192) {
    Write-Status "Arquivo de paginacao: $($pageFile.AllocatedBaseSize) MB (recomendado: 16GB+)" "AVISO"
} else {
    Write-Status "Arquivo de paginacao: $($pageFile.AllocatedBaseSize) MB (CRITICO: aumentar para 16GB+)" "ERRO"
}
Write-Host ""

# 2. Verificar memoria disponivel
Write-Host "[2] Memoria RAM..." -ForegroundColor Yellow
$memory = Get-CimInstance Win32_OperatingSystem
$freeMemoryGB = [math]::Round($memory.FreePhysicalMemory / 1MB, 2)
$totalMemoryGB = [math]::Round($memory.TotalVisibleMemorySize / 1MB, 2)
$usedPercent = [math]::Round((1 - ($memory.FreePhysicalMemory / $memory.TotalVisibleMemorySize)) * 100, 1)

if ($freeMemoryGB -gt 4) {
    Write-Status "Memoria livre: $freeMemoryGB GB de $totalMemoryGB GB (${usedPercent}% usado)" "OK"
} elseif ($freeMemoryGB -gt 2) {
    Write-Status "Memoria livre: $freeMemoryGB GB de $totalMemoryGB GB (${usedPercent}% usado)" "AVISO"
} else {
    Write-Status "Memoria livre: $freeMemoryGB GB (CRITICO: liberar memoria)" "ERRO"
}
Write-Host ""

# 3. Verificar espaco em disco
Write-Host "[3] Espaco em Disco..." -ForegroundColor Yellow
$disk = Get-PSDrive C
$freeSpaceGB = [math]::Round($disk.Free / 1GB, 2)
if ($freeSpaceGB -gt 10) {
    Write-Status "Espaco livre: $freeSpaceGB GB" "OK"
} elseif ($freeSpaceGB -gt 5) {
    Write-Status "Espaco livre: $freeSpaceGB GB" "AVISO"
} else {
    Write-Status "Espaco livre: $freeSpaceGB GB (CRITICO: liberar espaco)" "ERRO"
}
Write-Host ""

# 4. Verificar processos orfaos
Write-Host "[4] Processos Orfaos..." -ForegroundColor Yellow
$nodeProcesses = @(Get-Process node -ErrorAction SilentlyContinue)
$npmProcesses = @(Get-Process npm -ErrorAction SilentlyContinue)
$chromeProcesses = @(Get-Process chrome, msedge -ErrorAction SilentlyContinue)

$totalProcesses = $nodeProcesses.Count + $npmProcesses.Count

if ($totalProcesses -eq 0) {
    Write-Status "Nenhum processo node/npm ativo" "OK"
} elseif ($totalProcesses -lt 10) {
    Write-Status "$totalProcesses processos node/npm ativos (limpar recomendado)" "AVISO"
} else {
    Write-Status "$totalProcesses processos node/npm ativos (CRITICO: limpar)" "ERRO"
}
Write-Host ""

# 5. Verificar portas em uso
Write-Host "[5] Portas Necessarias..." -ForegroundColor Yellow
$ports = @(3000, 3001, 3002, 3003, 4000, 4001, 4002, 4003, 5000, 5001, 5002, 5003)
$portsInUse = @()

foreach ($port in $ports) {
    $connection = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($connection) {
        $portsInUse += $port
    }
}

if ($portsInUse.Count -eq 0) {
    Write-Status "Todas as portas livres" "OK"
} else {
    Write-Status "Portas em uso: $($portsInUse -join ', ')" "AVISO"
}
Write-Host ""

# 6. Verificar Node.js
Write-Host "[6] Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Status "Node.js instalado: $nodeVersion" "OK"
} catch {
    Write-Status "Node.js nao encontrado" "ERRO"
}
Write-Host ""

# 7. Verificar npm
Write-Host "[7] npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Status "npm instalado: $npmVersion" "OK"
} catch {
    Write-Status "npm nao encontrado" "ERRO"
}
Write-Host ""

# 8. Verificar SQL Server
Write-Host "[8] SQL Server..." -ForegroundColor Yellow
try {
    $sqlService = Get-Service -Name MSSQLSERVER -ErrorAction SilentlyContinue
    if ($sqlService -and $sqlService.Status -eq "Running") {
        Write-Status "SQL Server rodando" "OK"
    } else {
        Write-Status "SQL Server nao esta rodando" "ERRO"
    }
} catch {
    Write-Status "SQL Server nao encontrado" "ERRO"
}
Write-Host ""

# 9. Verificar estrutura de pastas
Write-Host "[9] Estrutura do Projeto..." -ForegroundColor Yellow
$paths = @(
    ".\web\front-end-monolito",
    ".\web\micro-frontends\micro-vue\shell",
    ".\web\micro-frontends\micro-react\shell",
    ".\web\micro-frontends\micro-angular\shell",
    ".\backend"
)

$allExists = $true
foreach ($path in $paths) {
    if (-not (Test-Path $path)) {
        Write-Status "Faltando: $path" "ERRO"
        $allExists = $false
    }
}

if ($allExists) {
    Write-Status "Todas as pastas encontradas" "OK"
}
Write-Host ""

# Resumo
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "RESUMO" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$errors = 0
$warnings = 0

if ($pageFile.AllocatedBaseSize -lt 8192) { $errors++ }
if ($freeMemoryGB -lt 2) { $errors++ }
if ($freeSpaceGB -lt 5) { $errors++ }
if ($totalProcesses -gt 10) { $warnings++ }
if ($portsInUse.Count -gt 0) { $warnings++ }

Write-Host "Erros criticos: $errors" -ForegroundColor $(if ($errors -eq 0) { "Green" } else { "Red" })
Write-Host "Avisos: $warnings" -ForegroundColor $(if ($warnings -eq 0) { "Green" } else { "Yellow" })
Write-Host ""

if ($errors -eq 0) {
    Write-Host "[OK] Sistema PRONTO para coleta!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Proximo passo:" -ForegroundColor Cyan
    Write-Host "  .\collect-experiment.ps1 -Day 1 -Hours 8" -ForegroundColor White
} else {
    Write-Host "[X] Sistema NAO esta pronto!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Acoes necessarias:" -ForegroundColor Yellow
    
    if ($pageFile.AllocatedBaseSize -lt 16384) {
        Write-Host "  1. Aumentar arquivo de paginacao para 16GB+" -ForegroundColor White
        Write-Host "     Ver: PRE-COLETA-CHECKLIST.md" -ForegroundColor Gray
    }
    
    if ($freeMemoryGB -lt 2) {
        Write-Host "  2. Fechar aplicacoes e liberar memoria" -ForegroundColor White
    }
    
    if ($freeSpaceGB -lt 5) {
        Write-Host "  3. Liberar espaco em disco" -ForegroundColor White
    }
    
    if ($totalProcesses -gt 10) {
        Write-Host "  4. Limpar processos orfaos:" -ForegroundColor White
        Write-Host "     Get-Process node,npm | Stop-Process -Force" -ForegroundColor Gray
    }
}

Write-Host ""

# Oferecer limpeza
if ($totalProcesses -gt 0 -or $portsInUse.Count -gt 0) {
    Write-Host ""
    $clean = Read-Host "Deseja limpar processos e portas agora? (s/n)"
    
    if ($clean -eq "s" -or $clean -eq "S") {
        Write-Host ""
        Write-Host "Limpando processos..." -ForegroundColor Yellow
        
        Get-Process node, npm, chrome, msedge -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
        
        Start-Sleep -Seconds 2
        
        $remaining = @(Get-Process node, npm -ErrorAction SilentlyContinue)
        if ($remaining.Count -eq 0) {
            Write-Host "[OK] Processos limpos com sucesso!" -ForegroundColor Green
        } else {
            Write-Host "[!] Alguns processos ainda ativos. Pode ser necessario reiniciar." -ForegroundColor Yellow
        }
    }
}

Write-Host ""
