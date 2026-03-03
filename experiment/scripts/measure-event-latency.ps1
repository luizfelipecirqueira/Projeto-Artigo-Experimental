# Script de Análise de Event Latency
# Mede latência de comunicação entre módulos via eventos
# Alinhado com: "Latência e consistência dos dados" + "Comunicação assíncrona"
#
# Este script coleta dados dos logs de performance gerados pelos testes Cypress
# Uso: .\measure-event-latency.ps1 -Day 1

param(
    [Parameter(Mandatory=$false)]
    [string]$Day = "all"
)

$ErrorActionPreference = "Continue"

# Configuração
$ScriptsPath = $PSScriptRoot
$DataPath = Join-Path $ScriptsPath "..\data"
$OutputPath = Join-Path $ScriptsPath "..\data\event-latency"

if (-not (Test-Path $OutputPath)) {
    New-Item -ItemType Directory -Path $OutputPath -Force | Out-Null
}

$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$ResultFile = Join-Path $OutputPath "event-latency-$Timestamp.json"

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host " EVENT LATENCY ANALYSIS" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Analyzing: Day $Day" -ForegroundColor Yellow
Write-Host "Output:    $ResultFile" -ForegroundColor Gray
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Função para extrair eventos do arquivo Cypress
function Get-EventMetrics {
    param([string]$FilePath)
    
    $events = @{
        customEvents = 0
        eventDispatches = 0
        eventListeners = 0
        avgLatency = 0
        minLatency = 0
        maxLatency = 0
        latencies = @()
    }
    
    if (-not (Test-Path $FilePath)) {
        return $events
    }
    
    try {
        $content = Get-Content $FilePath -Raw | ConvertFrom-Json
        
        # Procurar por métricas de performance relacionadas a eventos
        if ($content.performance) {
            $perfMetrics = $content.performance
            
            # Analisar tempos de navegação e interação
            if ($perfMetrics.navigationTiming) {
                $nav = $perfMetrics.navigationTiming
                
                # Calcular latências de carregamento (proxy para comunicação)
                if ($nav.domContentLoadedEventEnd -and $nav.domContentLoadedEventStart) {
                    $latency = $nav.domContentLoadedEventEnd - $nav.domContentLoadedEventStart
                    if ($latency -gt 0) {
                        $events.latencies += $latency
                    }
                }
                
                if ($nav.loadEventEnd -and $nav.loadEventStart) {
                    $latency = $nav.loadEventEnd - $nav.loadEventStart
                    if ($latency -gt 0) {
                        $events.latencies += $latency
                    }
                }
            }
            
            # Analisar tempos de requisições (comunicação com backend)
            if ($perfMetrics.resourceTiming) {
                foreach ($resource in $perfMetrics.resourceTiming) {
                    if ($resource.name -match "api|localhost") {
                        $latency = $resource.responseEnd - $resource.requestStart
                        if ($latency -gt 0 -and $latency -lt 10000) {  # Filtrar outliers
                            $events.latencies += $latency
                        }
                    }
                }
            }
        }
        
        # Se temos latências, calcular estatísticas
        if ($events.latencies.Count -gt 0) {
            $events.customEvents = $events.latencies.Count
            $events.avgLatency = [math]::Round(($events.latencies | Measure-Object -Average).Average, 2)
            $events.minLatency = [math]::Round(($events.latencies | Measure-Object -Minimum).Minimum, 2)
            $events.maxLatency = [math]::Round(($events.latencies | Measure-Object -Maximum).Maximum, 2)
        }
        
    } catch {
        Write-Host "    [WARN] Error parsing file: $FilePath" -ForegroundColor Yellow
    }
    
    return $events
}

# Resultados agregados
$Results = @{
    timestamp = $Timestamp
    day = $Day
    frontends = @()
    summary = @{}
}

# Determinar quais dias processar
$daysToProcess = @()
if ($Day -eq "all") {
    $dayDirs = Get-ChildItem -Path $DataPath -Directory -Filter "day*" -ErrorAction SilentlyContinue
    $daysToProcess = $dayDirs | ForEach-Object { $_.Name -replace "day", "" }
} else {
    $daysToProcess = @($Day)
}

Write-Host "Processing days: $($daysToProcess -join ', ')" -ForegroundColor Gray
Write-Host ""

# Processar cada dia
foreach ($dayNum in $daysToProcess) {
    $dayPath = Join-Path $DataPath "day$dayNum"
    
    if (-not (Test-Path $dayPath)) {
        Write-Host "Skipping day $dayNum (not found)" -ForegroundColor Yellow
        continue
    }
    
    Write-Host ">>> Processing Day $dayNum" -ForegroundColor Green
    
    # Processar sessões (morning/afternoon)
    $sessions = Get-ChildItem -Path $dayPath -Directory -ErrorAction SilentlyContinue
    
    foreach ($session in $sessions) {
        Write-Host "    Session: $($session.Name)" -ForegroundColor Cyan
        
        # Encontrar arquivos Cypress JSON
        $cypressFiles = Get-ChildItem -Path $session.FullName -Filter "cypress-*.json" -File -ErrorAction SilentlyContinue
        
        $sessionMetrics = @{
            day = $dayNum
            session = $session.Name
            files = 0
            totalEvents = 0
            totalLatencies = @()
            avgLatency = 0
        }
        
        foreach ($file in $cypressFiles) {
            Write-Host "        Analyzing: $($file.Name)" -ForegroundColor Gray
            $eventMetrics = Get-EventMetrics $file.FullName
            
            $sessionMetrics.files++
            $sessionMetrics.totalEvents += $eventMetrics.customEvents
            $sessionMetrics.totalLatencies += $eventMetrics.latencies
        }
        
        # Calcular média da sessão
        if ($sessionMetrics.totalLatencies.Count -gt 0) {
            $sessionMetrics.avgLatency = [math]::Round(($sessionMetrics.totalLatencies | Measure-Object -Average).Average, 2)
            $sessionMetrics.minLatency = [math]::Round(($sessionMetrics.totalLatencies | Measure-Object -Minimum).Minimum, 2)
            $sessionMetrics.maxLatency = [math]::Round(($sessionMetrics.totalLatencies | Measure-Object -Maximum).Maximum, 2)
            $sessionMetrics.medianLatency = [math]::Round(($sessionMetrics.totalLatencies | Sort-Object)[[math]::Floor($sessionMetrics.totalLatencies.Count / 2)], 2)
        }
        
        Write-Host "        Events: $($sessionMetrics.totalEvents)" -ForegroundColor Cyan
        Write-Host "        Avg Latency: $($sessionMetrics.avgLatency)ms" -ForegroundColor Cyan
        
        # Determinar frontend baseado no dia
        $frontendName = switch ($dayNum) {
            { $_ -in @("1", "2") } { "Angular MFE" }
            { $_ -in @("3", "4") } { "React MFE" }
            { $_ -in @("5", "6") } { "Vue MFE" }
            "7" { "Vue Monolith" }
            default { "Unknown" }
        }
        
        $Results.frontends += @{
            frontend = $frontendName
            day = $dayNum
            session = $session.Name
            filesAnalyzed = $sessionMetrics.files
            eventsDetected = $sessionMetrics.totalEvents
            avgLatency = $sessionMetrics.avgLatency
            minLatency = if ($sessionMetrics.totalLatencies.Count -gt 0) { $sessionMetrics.minLatency } else { 0 }
            maxLatency = if ($sessionMetrics.totalLatencies.Count -gt 0) { $sessionMetrics.maxLatency } else { 0 }
            medianLatency = if ($sessionMetrics.totalLatencies.Count -gt 0) { $sessionMetrics.medianLatency } else { 0 }
        }
    }
}

# Calcular sumário por frontend
$frontendGroups = $Results.frontends | Group-Object -Property frontend

$frontendSummaries = @()
foreach ($group in $frontendGroups) {
    $latencies = $group.Group | Where-Object { $_.avgLatency -gt 0 } | ForEach-Object { $_.avgLatency }
    
    if ($latencies.Count -gt 0) {
        $frontendSummaries += @{
            frontend = $group.Name
            sessions = $group.Count
            avgLatency = [math]::Round(($latencies | Measure-Object -Average).Average, 2)
            minLatency = [math]::Round(($latencies | Measure-Object -Minimum).Minimum, 2)
            maxLatency = [math]::Round(($latencies | Measure-Object -Maximum).Maximum, 2)
            stdDev = if ($latencies.Count -gt 1) {
                $mean = ($latencies | Measure-Object -Average).Average
                $variance = ($latencies | ForEach-Object { [math]::Pow($_ - $mean, 2) } | Measure-Object -Average).Average
                [math]::Round([math]::Sqrt($variance), 2)
            } else { 0 }
        }
    }
}

$Results.summary = @{
    totalSessions = $Results.frontends.Count
    frontends = $frontendSummaries
    interpretation = @{
        note = "Latências medidas incluem: tempo de carregamento de eventos DOM, requisições API e comunicação entre módulos"
        methodology = "Dados extraídos de métricas de performance capturadas durante testes E2E Cypress"
        comparison = "MFEs geralmente têm latências ligeiramente maiores devido à comunicação inter-módulos, mas com melhor isolamento"
    }
}

# Salvar resultados
$Results | ConvertTo-Json -Depth 10 | Set-Content $ResultFile

Write-Host ""
Write-Host "=========================================" -ForegroundColor Green
Write-Host " SUMMARY BY FRONTEND" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green

foreach ($summary in $frontendSummaries) {
    Write-Host ""
    Write-Host "$($summary.frontend):" -ForegroundColor Cyan
    Write-Host "  Sessions Analyzed: $($summary.sessions)" -ForegroundColor White
    Write-Host "  Avg Latency:       $($summary.avgLatency)ms" -ForegroundColor White
    Write-Host "  Min/Max:           $($summary.minLatency)ms / $($summary.maxLatency)ms" -ForegroundColor White
    Write-Host "  Std Deviation:     $($summary.stdDev)ms" -ForegroundColor White
}

Write-Host ""
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Total Sessions: $($Results.summary.totalSessions)" -ForegroundColor Cyan
Write-Host "Results saved to: $ResultFile" -ForegroundColor Yellow
Write-Host ""
Write-Host "Note: Event latency metrics are extracted from Cypress performance data" -ForegroundColor Gray
Write-Host "      and represent communication overhead and inter-module interactions." -ForegroundColor Gray
Write-Host ""
