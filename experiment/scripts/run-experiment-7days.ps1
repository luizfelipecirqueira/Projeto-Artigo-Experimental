# =========================================================
# Script de Coleta - 7 Dias (TODOS os frontends por sessão)
# ESTRATÉGIA: 4 frontends × 45min cada = ~3h por sessão
# 3 sessões/dia (morning, afternoon, night) × 7 dias = 21 sessões
# Total: ~147 amostras por frontend (alta validade estatística)
# Backend: Mockado (MSW) para garantir consistência
# Uso: .\run-experiment-7days.ps1 -Day 1 -Session morning
# =========================================================

param(
    [Parameter(Mandatory=$true)]
    [ValidateRange(0,7)]
    [int]$Day,

    [Parameter(Mandatory=$true)]
    [ValidateSet("morning", "afternoon", "night")]
    [string]$Session
)

$ErrorActionPreference = "Continue"

# ---------------------------------------------------------
# Configuração de caminhos
# ---------------------------------------------------------
$RootPath       = Join-Path $PSScriptRoot "..\..\" 
$ScriptsPath    = $PSScriptRoot
$ExperimentPath = Join-Path $ScriptsPath ".."
$DataPath       = Join-Path $ExperimentPath "data\day$Day\$Session"
$LogFile        = Join-Path $DataPath "collection.log"

if (-not (Test-Path $DataPath)) {
    New-Item -ItemType Directory -Path $DataPath -Force | Out-Null
}


# ---------------------------------------------------------
# Lista de todos os frontends (executados em sequência)
# Ordem otimizada: Angular por último (mais lento/complexo)
# ---------------------------------------------------------
$FrontendList = @(
    # React MFE
    @{ Name = "React MFE"; Path = ".\web\micro-frontends\micro-react\shell"; Port = 4000; Spec = "mfe-react";
        MFEs = @(
            @{ Path = ".\web\micro-frontends\micro-react\mfe-accounts"; Port = 4001 }
            @{ Path = ".\web\micro-frontends\micro-react\mfe-transactions"; Port = 4002 }
            @{ Path = ".\web\micro-frontends\micro-react\mfe-reports"; Port = 4003 }
        )
    },
    # # Vue MFE
    @{ Name = "Vue MFE"; Path = ".\web\micro-frontends\micro-vue\shell"; Port = 3000; Spec = "mfe-vue";
        MFEs = @(
            @{ Path = ".\web\micro-frontends\micro-vue\mfe-accounts"; Port = 3001 }
            @{ Path = ".\web\micro-frontends\micro-vue\mfe-transactions"; Port = 3002 }
            @{ Path = ".\web\micro-frontends\micro-vue\mfe-reports"; Port = 3003 }
        )
    },
    # Vue Monolito
    @{ Name = "Vue Monolito"; Path = ".\web\front-end-monolito"; Port = 5000; Spec = "monolith-vue"; MFEs = @() },
    # Angular MFE - Por último devido à maior complexidade
    @{ Name = "Angular MFE"; Path = ".\web\micro-frontends\micro-angular\shell"; Port = 7000; Spec = "mfe-angular";
        MFEs = @(
            @{ Path = ".\web\micro-frontends\micro-angular\mfe-accounts"; Port = 6001 }
            @{ Path = ".\web\micro-frontends\micro-angular\mfe-transactions"; Port = 6002 }
            @{ Path = ".\web\micro-frontends\micro-angular\mfe-reports"; Port = 6003 }
        )
    }
)
$ActiveProcesses = @{}

# ---------------------------------------------------------
# Funções utilitárias
# ---------------------------------------------------------
function Write-Log($message, $color = "White") {
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $msg = "[$timestamp] $message"
    Write-Host $msg -ForegroundColor $color
    Add-Content -Path $LogFile -Value $msg -ErrorAction SilentlyContinue
}

function Stop-ProcessOnPort([int]$Port) {
    try {
        netstat -ano | Select-String ":$Port\s" | Select-String "LISTENING" |
        ForEach-Object {
            ($_ -split '\s+')[-1]
        } | Sort-Object -Unique |
        ForEach-Object {
            Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
        }
    } catch {}
}

function Stop-AllProcesses {
    Write-Log "Parando todos os processos..." "Gray"

    foreach ($p in $ActiveProcesses.Values) {
        try { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue } catch {}
    }

    Get-Process | Where-Object { $_.ProcessName -match "node" } |
        ForEach-Object { try { Stop-Process -Id $_.Id -Force } catch {} }

    $ActiveProcesses.Clear()
    Start-Sleep 2
    [System.GC]::Collect()
}

# ---------------------------------------------------------
# Loop principal: executa todos os frontends em sequência
# Cada frontend roda por 45 minutos antes de passar ao próximo
# ---------------------------------------------------------
$TotalFrontends = $FrontendList.Count
$CurrentIndex = 0

foreach ($Frontend in $FrontendList) {
    $CurrentIndex++
    $EstimatedTotal = $TotalFrontends * 45
    
    Write-Host ""
    Write-Host "=============================================" -ForegroundColor Cyan
    Write-Host " EXPERIMENTO 7 DIAS - COLETA SEQUENCIAL" -ForegroundColor Cyan
    Write-Host "=============================================" -ForegroundColor Cyan
    Write-Host "Dia:          $Day" -ForegroundColor Yellow
    Write-Host "Sessao:       $Session" -ForegroundColor Yellow
    Write-Host "Frontend:     $($Frontend.Name) [$CurrentIndex/$TotalFrontends]" -ForegroundColor Green
    Write-Host "Duracao:      45 minutos por frontend" -ForegroundColor Yellow
    Write-Host "Tempo total:  ~$EstimatedTotal minutos (sessao completa)" -ForegroundColor Gray
    Write-Host "=============================================" -ForegroundColor Cyan
    Write-Host ""

    # Iniciar MFEs
    if ($Frontend.MFEs.Count -gt 0) {
        Write-Log "=== Iniciando Micro-Frontends ===" "Cyan"
        foreach ($mfe in $Frontend.MFEs) {
            $mfePath = Join-Path $RootPath $mfe.Path
            $mfePath = (Resolve-Path $mfePath).Path
            $name = Split-Path $mfePath -Leaf
            Stop-ProcessOnPort $mfe.Port
            Push-Location $mfePath
            if (-not (Test-Path "node_modules")) { 
                Write-Log "Instalando dependencias de $name..." "Yellow"
                npm install --silent 
            }
            Pop-Location
            Write-Log "Iniciando $name em: $mfePath" "Gray"
            $proc = Start-Process powershell.exe `
                "-NoExit","-Command","npm start" `
                -WorkingDirectory $mfePath `
                -PassThru -WindowStyle Hidden
            $ActiveProcesses[$name] = $proc
            Write-Log "$name iniciado (PID $($proc.Id))" "Green"
            
            # Para Angular, aguardar cada MFE ficar pronto antes de iniciar o próximo
            if ($Frontend.Name -like "*Angular*") {
                Write-Log "Aguardando $name ficar pronto na porta $($mfe.Port)..." "Yellow"
                $mfeReady = $false
                for ($j=0; $j -lt 60 -and -not $mfeReady; $j++) {
                    try {
                        Invoke-WebRequest "http://localhost:$($mfe.Port)" -TimeoutSec 2 | Out-Null
                        $mfeReady = $true
                        Write-Log "$name pronto!" "Green"
                    } catch { Start-Sleep 3 }
                }
                if (-not $mfeReady) {
                    Write-Log "AVISO: $name pode não estar pronto" "Yellow"
                }
            } else {
                Start-Sleep 5
            }
        }
    }

    # Iniciar Shell / Monólito
    $shellPath = Join-Path $RootPath $Frontend.Path
    $shellPath = (Resolve-Path $shellPath).Path
    Stop-ProcessOnPort $Frontend.Port
    Push-Location $shellPath
    if (-not (Test-Path "node_modules")) { 
        Write-Log "Instalando dependencias..." "Yellow"
        npm install --silent 
    }
    Pop-Location
    Write-Log "Iniciando aplicacao em: $shellPath" "Gray"
    $proc = Start-Process powershell.exe `
        "-NoExit","-Command","npm start" `
        -WorkingDirectory $shellPath `
        -PassThru -WindowStyle Hidden
    $ActiveProcesses["shell"] = $proc
    Write-Log "Shell iniciado (PID $($proc.Id))" "Green"

    # Aguardar app ficar pronto (aumentado para Angular e Monólito)
    $ready = $false
    $maxAttempts = if ($Frontend.Name -like "*Angular*") { 180 } 
                   elseif ($Frontend.Name -like "*Monolito*") { 120 } 
                   else { 60 }
    Write-Log "Aguardando aplicacao responder (timeout: $($maxAttempts * 3 / 60) minutos)..." "Yellow"
    for ($i=0; $i -lt $maxAttempts -and -not $ready; $i++) {
        try {
            Invoke-WebRequest "http://localhost:$($Frontend.Port)" -TimeoutSec 2 | Out-Null
            $ready = $true
            Write-Log "Aplicacao respondeu na tentativa $($i+1)" "Green"
        } catch { 
            if ($i % 20 -eq 0 -and $i -gt 0) {
                Write-Log "Ainda aguardando... tentativa $i/$maxAttempts" "Gray"
            }
            Start-Sleep 3 
        }
    }
    if (-not $ready) {
        Write-Log "ERRO: Aplicacao nao respondeu apos $($maxAttempts * 3 / 60) minutos" "Red"
        Write-Log "Verifique os processos manualmente nas portas $($Frontend.Port) e MFEs" "Yellow"
        Stop-AllProcesses
        continue
    }

    # Execução Cypress (45 min)
    $start = Get-Date
    $end   = $start.AddMinutes(45)
    $count = 0
    Push-Location $ExperimentPath
    if (-not (Test-Path "node_modules")) { npm install }
    while ((Get-Date) -lt $end) {
        $count++
        $env:DAY = "day$Day-$Session"
        Write-Log "Ciclo #$count" "Cyan"
        npx cypress run --spec "cypress/e2e/$($Frontend.Spec).cy.ts" `
            --config baseUrl=http://localhost:$($Frontend.Port)
        Start-Sleep 30
    }
    Pop-Location
    Write-Log "Frontend $($Frontend.Name) finalizado. Ciclos: $count" "Green"
    Stop-AllProcesses
    
    if ($CurrentIndex -lt $TotalFrontends) {
        Write-Host ""
        Write-Host ">>> Proximo: $($FrontendList[$CurrentIndex].Name)" -ForegroundColor Yellow
        Write-Host ">>> Aguarde 30 segundos para limpeza..." -ForegroundColor Gray
        Start-Sleep 30
    }
}

# Finalização da sessão completa
Write-Host ""
Write-Host "=============================================" -ForegroundColor Green
Write-Host " SESSAO COMPLETA FINALIZADA" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
Write-Host "Dia:       $Day" -ForegroundColor Yellow
Write-Host "Sessao:    $Session" -ForegroundColor Yellow
Write-Host "Frontends: $TotalFrontends testados" -ForegroundColor Cyan
Write-Host "Logs:      $LogFile" -ForegroundColor Cyan
Write-Host "Dados:     $DataPath" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Green
Write-Host ""
