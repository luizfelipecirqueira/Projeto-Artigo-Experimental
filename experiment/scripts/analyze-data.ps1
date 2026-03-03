# Script de Análise de Dados - Consolida e analisa métricas coletadas
# Gera estatísticas descritivas e comparações

param(
    [int]$StartDay = 1,
    [int]$EndDay = 7,
    [string]$OutputDir = ".\experiment\results"
)

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "ANÁLISE DE DADOS DO EXPERIMENTO" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Dias analisados: $StartDay a $EndDay" -ForegroundColor White
Write-Host ""

$DataPath = Join-Path $PSScriptRoot "..\data"
$ResultsPath = $OutputDir

# Cria diretório de resultados
if (-not (Test-Path $ResultsPath)) {
    New-Item -Path $ResultsPath -ItemType Directory -Force | Out-Null
}

# ============================================
# Funções auxiliares
# ============================================

function Get-Statistics {
    param([array]$Values)
    
    if ($Values.Count -eq 0) {
        return @{
            count = 0
            mean = 0
            median = 0
            stddev = 0
            min = 0
            max = 0
            p25 = 0
            p75 = 0
            p90 = 0
            p95 = 0
        }
    }
    
    $sorted = $Values | Sort-Object
    $count = $sorted.Count
    $mean = ($sorted | Measure-Object -Average).Average
    $median = if ($count % 2 -eq 0) {
        ($sorted[$count/2 - 1] + $sorted[$count/2]) / 2
    } else {
        $sorted[[math]::Floor($count/2)]
    }
    
    $variance = ($sorted | ForEach-Object { [math]::Pow($_ - $mean, 2) } | Measure-Object -Sum).Sum / $count
    $stddev = [math]::Sqrt($variance)
    
    $p25Index = [math]::Floor($count * 0.25)
    $p75Index = [math]::Floor($count * 0.75)
    $p90Index = [math]::Floor($count * 0.90)
    $p95Index = [math]::Floor($count * 0.95)
    
    return @{
        count = $count
        mean = [math]::Round($mean, 2)
        median = [math]::Round($median, 2)
        stddev = [math]::Round($stddev, 2)
        min = [math]::Round($sorted[0], 2)
        max = [math]::Round($sorted[-1], 2)
        p25 = [math]::Round($sorted[$p25Index], 2)
        p75 = [math]::Round($sorted[$p75Index], 2)
        p90 = [math]::Round($sorted[$p90Index], 2)
        p95 = [math]::Round($sorted[$p95Index], 2)
    }
}

function Load-JsonFiles {
    param([string]$Pattern, [array]$Days)
    
    $allData = @()
    
    foreach ($day in $Days) {
        $dayPath = Join-Path $DataPath "day$day"
        
        if (-not (Test-Path $dayPath)) {
            Write-Warning "Dia $day não encontrado: $dayPath"
            continue
        }
        
        $files = Get-ChildItem -Path $dayPath -Filter $Pattern -ErrorAction SilentlyContinue
        
        foreach ($file in $files) {
            try {
                $content = Get-Content $file.FullName -Raw | ConvertFrom-Json
                
                # Se for array, adiciona cada item
                if ($content -is [array]) {
                    $allData += $content
                } else {
                    $allData += $content
                }
            } catch {
                Write-Warning "Erro ao ler $($file.Name): $_"
            }
        }
    }
    
    return $allData
}

# ============================================
# ANÁLISE 1: Build Metrics
# ============================================
Write-Host ""
Write-Host ">>> Analisando Build Metrics" -ForegroundColor Cyan

$days = $StartDay..$EndDay
$buildData = Load-JsonFiles -Pattern "build-metrics.json" -Days $days

if ($buildData.Count -gt 0) {
    $buildAnalysis = @{}
    
    # Agrupa por frontend
    $grouped = $buildData | Group-Object -Property frontend
    
    foreach ($group in $grouped) {
        $frontend = $group.Name
        $durations = $group.Group | ForEach-Object { $_.build.duration_seconds }
        $sizes = $group.Group | ForEach-Object { $_.bundle.total_size_mb }
        
        $buildAnalysis[$frontend] = @{
            frontend = $frontend
            architecture = $group.Group[0].architecture
            framework = $group.Group[0].framework
            build_duration = Get-Statistics -Values $durations
            bundle_size = Get-Statistics -Values $sizes
            observations = $group.Count
        }
        
        Write-Host "  $frontend : $($group.Count) observações" -ForegroundColor Gray
    }
    
    # Salva análise
    $buildAnalysisFile = Join-Path $ResultsPath "build-analysis.json"
    $buildAnalysis | ConvertTo-Json -Depth 10 | Out-File -FilePath $buildAnalysisFile -Encoding UTF8
    Write-Host "  ✓ Análise salva: build-analysis.json" -ForegroundColor Green
    
} else {
    Write-Warning "  Nenhum dado de build encontrado"
}

# ============================================
# ANÁLISE 2: Cypress Performance Metrics
# ============================================
Write-Host ""
Write-Host ">>> Analisando Cypress Metrics" -ForegroundColor Cyan

$cypressData = Load-JsonFiles -Pattern "cypress-*.json" -Days $days

if ($cypressData.Count -gt 0) {
    $cypressAnalysis = @{}
    
    # Agrupa por frontend
    $grouped = $cypressData | Group-Object -Property frontend
    
    foreach ($group in $grouped) {
        $frontend = $group.Name
        
        # Extrai métricas de performance
        $domContentLoaded = $group.Group | ForEach-Object { 
            $_.metrics.performance.navigation.domContentLoaded 
        } | Where-Object { $_ -ne $null }
        
        $loadComplete = $group.Group | ForEach-Object { 
            $_.metrics.performance.navigation.loadComplete 
        } | Where-Object { $_ -ne $null }
        
        $ttfb = $group.Group | ForEach-Object { 
            $_.metrics.performance.navigation.ttfb 
        } | Where-Object { $_ -ne $null }
        
        # Web Vitals
        $fcp = $group.Group | ForEach-Object { 
            $_.metrics.webVitals.fcp 
        } | Where-Object { $_ -ne $null }
        
        $lcp = $group.Group | ForEach-Object { 
            $_.metrics.webVitals.lcp 
        } | Where-Object { $_ -ne $null }
        
        $cls = $group.Group | ForEach-Object { 
            $_.metrics.webVitals.cls 
        } | Where-Object { $_ -ne $null }
        
        $cypressAnalysis[$frontend] = @{
            frontend = $frontend
            observations = $group.Count
            navigation = @{
                domContentLoaded = Get-Statistics -Values $domContentLoaded
                loadComplete = Get-Statistics -Values $loadComplete
                ttfb = Get-Statistics -Values $ttfb
            }
            webVitals = @{
                fcp = Get-Statistics -Values $fcp
                lcp = Get-Statistics -Values $lcp
                cls = Get-Statistics -Values $cls
            }
        }
        
        Write-Host "  $frontend : $($group.Count) observações" -ForegroundColor Gray
    }
    
    # Salva análise
    $cypressAnalysisFile = Join-Path $ResultsPath "cypress-analysis.json"
    $cypressAnalysis | ConvertTo-Json -Depth 10 | Out-File -FilePath $cypressAnalysisFile -Encoding UTF8
    Write-Host "  ✓ Análise salva: cypress-analysis.json" -ForegroundColor Green
    
} else {
    Write-Warning "  Nenhum dado do Cypress encontrado"
}

# ============================================
# ANÁLISE 3: Comparação Arquiteturas
# ============================================
Write-Host ""
Write-Host ">>> Comparação: Monólito vs Microfrontends" -ForegroundColor Cyan

if ($buildAnalysis -and $buildAnalysis.Count -gt 0) {
    $comparison = @{
        monolith = @{
            frontends = @()
            build_duration_avg = 0
            bundle_size_avg = 0
        }
        microfrontends = @{
            vue = @()
            react = @()
            angular = @()
            build_duration_avg = 0
            bundle_size_avg = 0
        }
    }
    
    foreach ($key in $buildAnalysis.Keys) {
        $item = $buildAnalysis[$key]
        
        if ($item.architecture -eq "monolith") {
            $comparison.monolith.frontends += $item
            $comparison.monolith.build_duration_avg = $item.build_duration.mean
            $comparison.monolith.bundle_size_avg = $item.bundle_size.mean
        } else {
            $comparison.microfrontends[$item.framework] += $item
        }
    }
    
    # Calcula médias dos MFEs
    $mfeDurations = $buildAnalysis.Values | Where-Object { $_.architecture -eq "microfrontend" } | ForEach-Object { $_.build_duration.mean }
    $mfeSizes = $buildAnalysis.Values | Where-Object { $_.architecture -eq "microfrontend" } | ForEach-Object { $_.bundle_size.mean }
    
    if ($mfeDurations.Count -gt 0) {
        $comparison.microfrontends.build_duration_avg = [math]::Round(($mfeDurations | Measure-Object -Average).Average, 2)
        $comparison.microfrontends.bundle_size_avg = [math]::Round(($mfeSizes | Measure-Object -Average).Average, 2)
    }
    
    # Salva comparação
    $comparisonFile = Join-Path $ResultsPath "architecture-comparison.json"
    $comparison | ConvertTo-Json -Depth 10 | Out-File -FilePath $comparisonFile -Encoding UTF8
    Write-Host "  ✓ Comparação salva: architecture-comparison.json" -ForegroundColor Green
}

# ============================================
# ANÁLISE 4: Comparação Frameworks
# ============================================
Write-Host ""
Write-Host ">>> Comparação: Vue vs React vs Angular" -ForegroundColor Cyan

if ($cypressAnalysis -and $cypressAnalysis.Count -gt 0) {
    $frameworkComparison = @{
        vue = @{}
        react = @{}
        angular = @{}
    }
    
    foreach ($key in $cypressAnalysis.Keys) {
        $item = $cypressAnalysis[$key]
        
        if ($key -like "*vue*") {
            $frameworkComparison.vue[$key] = $item
        } elseif ($key -like "*react*") {
            $frameworkComparison.react[$key] = $item
        } elseif ($key -like "*angular*") {
            $frameworkComparison.angular[$key] = $item
        }
    }
    
    # Salva comparação
    $frameworkFile = Join-Path $ResultsPath "framework-comparison.json"
    $frameworkComparison | ConvertTo-Json -Depth 10 | Out-File -FilePath $frameworkFile -Encoding UTF8
    Write-Host "  ✓ Comparação salva: framework-comparison.json" -ForegroundColor Green
}

# ============================================
# RELATÓRIO FINAL
# ============================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "ANÁLISE CONCLUÍDA" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Resultados salvos em: $ResultsPath" -ForegroundColor White
Write-Host ""
Write-Host "Arquivos gerados:" -ForegroundColor Cyan
Get-ChildItem -Path $ResultsPath -Filter "*.json" | ForEach-Object {
    Write-Host "  - $($_.Name)" -ForegroundColor White
}
Write-Host ""
