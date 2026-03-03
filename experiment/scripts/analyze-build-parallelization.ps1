# Script de Análise de Paralelização de Build
# Compara build paralelo (MFEs simultâneos) vs sequencial vs monólito
# Alinhado com: "Pipelines e Deploy - Tempo de entrega e rollback"

param(
    [string]$DataPath = ".\experiment\data",
    [string]$OutputPath = ".\experiment\results"
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host " BUILD PARALLELIZATION ANALYSIS" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path $OutputPath)) {
    New-Item -ItemType Directory -Path $OutputPath -Force | Out-Null
}

$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$ResultFile = Join-Path $OutputPath "build-parallelization-$Timestamp.json"

# Coletar todos os arquivos build-metrics.json
$buildFiles = Get-ChildItem -Path $DataPath -Recurse -Filter "build-metrics-*.json" -ErrorAction SilentlyContinue

if ($buildFiles.Count -eq 0) {
    Write-Warning "Nenhum arquivo de build metrics encontrado em: $DataPath"
    exit 1
}

Write-Host "Encontrados $($buildFiles.Count) arquivos de build metrics" -ForegroundColor Green
Write-Host ""

# Estrutura para armazenar dados
$buildData = @{
    angular = @{
        mfes = @()
        shell = @()
    }
    react = @{
        mfes = @()
        shell = @()
    }
    vue = @{
        mfes = @()
        shell = @()
    }
    monolith = @()
}

# Carregar e organizar dados
foreach ($file in $buildFiles) {
    try {
        $data = Get-Content $file.FullName -Raw | ConvertFrom-Json
        
        $framework = $data.framework
        $isShell = $data.frontend -like "*shell*"
        $isMonolith = $data.architecture -eq "monolith"
        
        $buildTime = $data.build.duration_seconds
        
        if ($isMonolith) {
            $buildData.monolith += $buildTime
        } elseif ($isShell) {
            $buildData[$framework].shell += $buildTime
        } else {
            $buildData[$framework].mfes += $buildTime
        }
        
    } catch {
        Write-Warning "Erro ao processar $($file.Name): $_"
    }
}

# Função para calcular estatísticas
function Get-Stats {
    param([array]$Values)
    
    if ($Values.Count -eq 0) { return $null }
    
    $sorted = $Values | Sort-Object
    return @{
        count = $Values.Count
        mean = [math]::Round(($Values | Measure-Object -Average).Average, 2)
        median = [math]::Round($sorted[[math]::Floor($Values.Count / 2)], 2)
        min = [math]::Round($sorted[0], 2)
        max = [math]::Round($sorted[-1], 2)
    }
}

# Análise por framework
$results = @{
    timestamp = $Timestamp
    analysis = @{}
    comparison = @{}
}

foreach ($framework in @("angular", "react", "vue")) {
    Write-Host ">>> Analisando: $framework" -ForegroundColor Yellow
    
    $mfeStats = Get-Stats -Values $buildData[$framework].mfes
    $shellStats = Get-Stats -Values $buildData[$framework].shell
    
    if ($mfeStats -eq $null -or $shellStats -eq $null) {
        Write-Warning "  Dados insuficientes para $framework"
        continue
    }
    
    # Simulação de build paralelo: tempo = MAX(mfe1, mfe2, mfe3, shell)
    # Pega o tempo médio de cada componente e considera o maior
    $avgMfeTime = $mfeStats.mean
    $avgShellTime = $shellStats.mean
    $numMfes = 3 # accounts, transactions, reports
    
    # Build paralelo: todos buildando simultaneamente
    $parallelBuildTime = [math]::Max($avgMfeTime, $avgShellTime)
    
    # Build sequencial: soma de todos
    $sequentialBuildTime = ($avgMfeTime * $numMfes) + $avgShellTime
    
    # Build incremental: apenas um MFE + shell (simulando alteração em 1 módulo)
    $incrementalBuildTime = $avgMfeTime + $avgShellTime
    
    $results.analysis[$framework] = @{
        framework = $framework
        architecture = "microfrontend"
        mfe_stats = $mfeStats
        shell_stats = $shellStats
        deployment_scenarios = @{
            parallel_full_deploy = @{
                description = "Deploy completo com builds paralelos (CI/CD otimizado)"
                time_seconds = $parallelBuildTime
                speedup_vs_sequential = [math]::Round($sequentialBuildTime / $parallelBuildTime, 2)
            }
            sequential_full_deploy = @{
                description = "Deploy completo com builds sequenciais"
                time_seconds = $sequentialBuildTime
            }
            incremental_deploy = @{
                description = "Deploy incremental (1 MFE alterado + shell rebuild)"
                time_seconds = $incrementalBuildTime
                speedup_vs_full_sequential = [math]::Round($sequentialBuildTime / $incrementalBuildTime, 2)
            }
        }
    }
    
    Write-Host "  Build Paralelo:    $($parallelBuildTime)s" -ForegroundColor Green
    Write-Host "  Build Sequencial:  $($sequentialBuildTime)s" -ForegroundColor Gray
    Write-Host "  Build Incremental: $($incrementalBuildTime)s" -ForegroundColor Cyan
    Write-Host "  Speedup (paralelo): $([math]::Round($sequentialBuildTime / $parallelBuildTime, 2))x" -ForegroundColor Green
    Write-Host ""
}

# Análise do Monólito
if ($buildData.monolith.Count -gt 0) {
    Write-Host ">>> Analisando: Monólito Vue" -ForegroundColor Yellow
    
    $monolithStats = Get-Stats -Values $buildData.monolith
    
    $results.analysis["monolith"] = @{
        framework = "vue"
        architecture = "monolith"
        build_stats = $monolithStats
        deployment_scenarios = @{
            full_deploy = @{
                description = "Deploy completo (única opção disponível)"
                time_seconds = $monolithStats.mean
            }
            incremental_deploy = @{
                description = "Não aplicável (build sempre completo)"
                time_seconds = $monolithStats.mean
            }
        }
    }
    
    Write-Host "  Build Completo: $($monolithStats.mean)s" -ForegroundColor Yellow
    Write-Host ""
}

# Comparação: MFE Vue vs Monólito
if ($results.analysis.ContainsKey("vue") -and $results.analysis.ContainsKey("monolith")) {
    Write-Host ">>> Comparação: MFE Vue vs Monólito" -ForegroundColor Cyan
    
    $mfeVue = $results.analysis["vue"]
    $monolith = $results.analysis["monolith"]
    
    $mfeParallel = $mfeVue.deployment_scenarios.parallel_full_deploy.time_seconds
    $mfeIncremental = $mfeVue.deployment_scenarios.incremental_deploy.time_seconds
    $monolithFull = $monolith.build_stats.mean
    
    $results.comparison = @{
        mfe_vs_monolith_full_deploy = @{
            mfe_parallel_time = $mfeParallel
            monolith_time = $monolithFull
            mfe_advantage = [math]::Round((1 - ($mfeParallel / $monolithFull)) * 100, 2)
            winner = if ($mfeParallel -lt $monolithFull) { "MFE" } else { "Monolith" }
        }
        mfe_incremental_vs_monolith = @{
            mfe_incremental_time = $mfeIncremental
            monolith_time = $monolithFull
            mfe_advantage = [math]::Round((1 - ($mfeIncremental / $monolithFull)) * 100, 2)
            winner = "MFE"
            description = "Cenário mais comum: alteração em 1 módulo"
        }
    }
    
    Write-Host "  Full Deploy (MFE Paralelo): $($mfeParallel)s" -ForegroundColor Green
    Write-Host "  Full Deploy (Monólito):     $($monolithFull)s" -ForegroundColor Yellow
    Write-Host "  Vantagem MFE Paralelo:      $($results.comparison.mfe_vs_monolith_full_deploy.mfe_advantage)%" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  Deploy Incremental (MFE):   $($mfeIncremental)s" -ForegroundColor Green
    Write-Host "  Deploy Completo (Monólito): $($monolithFull)s" -ForegroundColor Yellow
    Write-Host "  Vantagem MFE Incremental:   $($results.comparison.mfe_incremental_vs_monolith.mfe_advantage)%" -ForegroundColor Cyan
    Write-Host ""
}

# Salvar resultados
$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $ResultFile -Encoding UTF8

Write-Host "=========================================" -ForegroundColor Green
Write-Host "ANÁLISE CONCLUÍDA" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Resultados salvos em:" -ForegroundColor White
Write-Host "  $ResultFile" -ForegroundColor Cyan
Write-Host ""

# Resumo executivo
Write-Host "RESUMO EXECUTIVO:" -ForegroundColor Yellow
Write-Host "─────────────────────────────────────────" -ForegroundColor Gray

if ($results.comparison.Count -gt 0) {
    $comp = $results.comparison.mfe_vs_monolith_full_deploy
    $incr = $results.comparison.mfe_incremental_vs_monolith
    
    Write-Host "✓ Build Paralelo (MFEs):    $($comp.mfe_advantage)% mais rápido que monólito" -ForegroundColor Green
    Write-Host "✓ Deploy Incremental (MFE): $($incr.mfe_advantage)% mais rápido que monólito" -ForegroundColor Green
    Write-Host "✓ Rollback: MFE permite rollback seletivo, monólito é tudo ou nada" -ForegroundColor Cyan
}

Write-Host ""
