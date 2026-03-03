# Script Master - Coleta de Métricas Complementares
# Roda todas as análises estáticas: Build, Complexity e Event Latency
# Dia 8 do experimento (após os 7 dias de testes E2E)
#
# Uso: .\run-complementary-metrics.ps1

param(
    [switch]$SkipBuild,
    [switch]$SkipComplexity,
    [switch]$SkipEventLatency
)

$ErrorActionPreference = "Continue"

$ScriptsPath = $PSScriptRoot
$Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host " COMPLEMENTARY METRICS COLLECTION" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "Timestamp: $Timestamp" -ForegroundColor Yellow
Write-Host ""
Write-Host "This will collect:" -ForegroundColor White
Write-Host "  1. Build Metrics (time + bundle size)" -ForegroundColor Gray
Write-Host "  2. Code Complexity (LOC + coupling)" -ForegroundColor Gray
Write-Host "  3. Event Latency (from E2E data)" -ForegroundColor Gray
Write-Host ""
Write-Host "Estimated time: ~30-45 minutes" -ForegroundColor Yellow
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""

$startTime = Get-Date
$results = @{
    build = @{}
    complexity = @{}
    eventLatency = @{}
}

# 1. Build Metrics
if (-not $SkipBuild) {
    Write-Host ""
    Write-Host "=========================================" -ForegroundColor Green
    Write-Host " STEP 1: BUILD METRICS" -ForegroundColor Green
    Write-Host "=========================================" -ForegroundColor Green
    Write-Host ""
    
    $frontends = @("angular", "react", "vue", "monolith")
    
    foreach ($frontend in $frontends) {
        Write-Host ">>> Building and analyzing: $frontend" -ForegroundColor Cyan
        
        try {
            & "$ScriptsPath\measure-build.ps1" -Frontend $frontend
            $results.build[$frontend] = "Success"
        } catch {
            Write-Host "[ERROR] Failed to measure build for $frontend : $_" -ForegroundColor Red
            $results.build[$frontend] = "Failed"
        }
        
        Write-Host ""
    }
} else {
    Write-Host "[SKIPPED] Build Metrics" -ForegroundColor Yellow
}

# 2. Code Complexity
if (-not $SkipComplexity) {
    Write-Host ""
    Write-Host "=========================================" -ForegroundColor Green
    Write-Host " STEP 2: CODE COMPLEXITY" -ForegroundColor Green
    Write-Host "=========================================" -ForegroundColor Green
    Write-Host ""
    
    $frontends = @("angular", "react", "vue", "monolith")
    
    foreach ($frontend in $frontends) {
        Write-Host ">>> Analyzing complexity: $frontend" -ForegroundColor Cyan
        
        try {
            & "$ScriptsPath\measure-complexity.ps1" -Frontend $frontend
            $results.complexity[$frontend] = "Success"
        } catch {
            Write-Host "[ERROR] Failed to measure complexity for $frontend : $_" -ForegroundColor Red
            $results.complexity[$frontend] = "Failed"
        }
        
        Write-Host ""
    }
} else {
    Write-Host "[SKIPPED] Code Complexity" -ForegroundColor Yellow
}

# 3. Event Latency (analisa dados já coletados)
if (-not $SkipEventLatency) {
    Write-Host ""
    Write-Host "=========================================" -ForegroundColor Green
    Write-Host " STEP 3: EVENT LATENCY" -ForegroundColor Green
    Write-Host "=========================================" -ForegroundColor Green
    Write-Host ""
    
    Write-Host ">>> Analyzing event latency from collected data" -ForegroundColor Cyan
    
    try {
        & "$ScriptsPath\measure-event-latency.ps1" -Day all
        $results.eventLatency["all"] = "Success"
    } catch {
        Write-Host "[ERROR] Failed to measure event latency: $_" -ForegroundColor Red
        $results.eventLatency["all"] = "Failed"
    }
} else {
    Write-Host "[SKIPPED] Event Latency" -ForegroundColor Yellow
}

# Sumário final
$endTime = Get-Date
$duration = ($endTime - $startTime).TotalMinutes

Write-Host ""
Write-Host "=============================================" -ForegroundColor Green
Write-Host " COLLECTION COMPLETE" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
Write-Host ""
Write-Host "Duration: $([math]::Round($duration, 2)) minutes" -ForegroundColor Cyan
Write-Host ""

Write-Host "Results Summary:" -ForegroundColor White
Write-Host ""

if (-not $SkipBuild) {
    Write-Host "Build Metrics:" -ForegroundColor Cyan
    foreach ($key in $results.build.Keys) {
        $status = $results.build[$key]
        $color = if ($status -eq "Success") { "Green" } else { "Red" }
        Write-Host "  $key : $status" -ForegroundColor $color
    }
    Write-Host ""
}

if (-not $SkipComplexity) {
    Write-Host "Code Complexity:" -ForegroundColor Cyan
    foreach ($key in $results.complexity.Keys) {
        $status = $results.complexity[$key]
        $color = if ($status -eq "Success") { "Green" } else { "Red" }
        Write-Host "  $key : $status" -ForegroundColor $color
    }
    Write-Host ""
}

if (-not $SkipEventLatency) {
    Write-Host "Event Latency:" -ForegroundColor Cyan
    foreach ($key in $results.eventLatency.Keys) {
        $status = $results.eventLatency[$key]
        $color = if ($status -eq "Success") { "Green" } else { "Red" }
        Write-Host "  $key : $status" -ForegroundColor $color
    }
    Write-Host ""
}

Write-Host "All metrics saved in: experiment\data\" -ForegroundColor Yellow
Write-Host "  - build-metrics/" -ForegroundColor Gray
Write-Host "  - complexity-metrics/" -ForegroundColor Gray
Write-Host "  - event-latency/" -ForegroundColor Gray
Write-Host ""
Write-Host "Next step: Run .\analyze-data.ps1 to generate final report" -ForegroundColor Cyan
Write-Host ""
