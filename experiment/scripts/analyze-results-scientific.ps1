# =========================================================
# Script de Análise Estatística Científica - Experimento MFE
# Objetivo: Processar dados JSON e gerar estatísticas rigorosas
# Saída: CSV com métricas agregadas + LaTeX tables/figures
# =========================================================

$ErrorActionPreference = "Stop"

# Configuração de caminhos
$DataPath = Join-Path $PSScriptRoot "..\..\data"
$OutputPath = Join-Path $PSScriptRoot "..\results"
$LatexPath = Join-Path $OutputPath "latex"

# Criar diretórios de saída
foreach ($dir in @($OutputPath, $LatexPath)) {
    if (-not (Test-Path $dir)) { 
        New-Item -ItemType Directory -Path $dir -Force | Out-Null 
    }
}

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " ANÁLISE ESTATÍSTICA CIENTÍFICA - EXPERIMENTO MFE" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# ---------------------------------------------------------
# Funções Estatísticas
# ---------------------------------------------------------
function Get-Median($values) {
    $sorted = $values | Sort-Object
    $n = $sorted.Count
    if ($n -eq 0) { return 0 }
    if ($n % 2 -eq 1) { return $sorted[[math]::Floor($n/2)] }
    return ($sorted[$n/2 - 1] + $sorted[$n/2]) / 2
}

function Get-Quartiles($values) {
    $sorted = $values | Sort-Object
    $n = $sorted.Count
    if ($n -eq 0) { return @{Q1=0; Q2=0; Q3=0; IQR=0} }
    
    $q2 = Get-Median $sorted
    $midPoint = [math]::Floor($n/2)
    $lowerHalf = $sorted[0..($midPoint-1)]
    $upperStart = if ($n % 2 -eq 0) { $midPoint } else { $midPoint + 1 }
    $upperHalf = $sorted[$upperStart..($n-1)]
    
    $q1 = Get-Median $lowerHalf
    $q3 = Get-Median $upperHalf
    $iqr = $q3 - $q1
    
    return @{Q1=$q1; Q2=$q2; Q3=$q3; IQR=$iqr}
}

function Get-Mean($values) {
    if ($values.Count -eq 0) { return 0 }
    return ($values | Measure-Object -Average).Average
}

function Get-StdDev($values) {
    if ($values.Count -le 1) { return 0 }
    $mean = Get-Mean $values
    $sumSquares = ($values | ForEach-Object { [math]::Pow($_ - $mean, 2) } | Measure-Object -Sum).Sum
    return [math]::Sqrt($sumSquares / ($values.Count - 1))
}

function Get-CoefficientOfVariation($values) {
    $mean = Get-Mean $values
    if ($mean -eq 0) { return 0 }
    $stdDev = Get-StdDev $values
    return ($stdDev / $mean) * 100
}

# ---------------------------------------------------------
# Coletar e processar dados de todos os dias (day1-day7)
# ---------------------------------------------------------
Write-Host "[1/5] Coletando dados de arquivos JSON..." -ForegroundColor Yellow

$allData = @()
$days = 1..7
$sessions = @("morning", "afternoon", "night")

foreach ($day in $days) {
    foreach ($session in $sessions) {
        $folderPath = Join-Path $DataPath "dayday$day-$session"
        
        if (-not (Test-Path $folderPath)) {
            Write-Host "  AVISO: Pasta não encontrada: $folderPath" -ForegroundColor Yellow
            continue
        }
        
        $jsonFiles = Get-ChildItem -Path $folderPath -Filter "*.json" -File
        Write-Host "  Processando: day$day-$session ($($jsonFiles.Count) arquivos)" -ForegroundColor Gray
        
        foreach ($file in $jsonFiles) {
            try {
                $json = Get-Content $file.FullName -Raw | ConvertFrom-Json
                
                # Determinar stack e arquitetura
                $frontend = $json.frontend
                $stack = if ($frontend -match "angular") { "Angular" }
                        elseif ($frontend -match "react") { "React" }
                        elseif ($frontend -match "vue") { "Vue" }
                        else { "Unknown" }
                
                $architecture = if ($frontend -match "monolith|monolito") { "Monolith" }
                               elseif ($frontend -match "mfe|micro") { "Microfrontend" }
                               else { "Unknown" }
                
                # Extrair métricas (adaptado à estrutura real)
                $perf = $json.metrics.performance
                
                $dataPoint = [PSCustomObject]@{
                    Day = $day
                    Session = $session
                    Stack = $stack
                    Architecture = $architecture
                    Frontend = $frontend
                    # Navigation Timing
                    DOMContentLoaded = $perf.navigation.domContentLoaded
                    LoadComplete = $perf.navigation.loadComplete
                    DOMInteractive = $perf.navigation.domInteractive
                    TTFB = $perf.navigation.ttfb
                    # Resources
                    ResourceCount = $perf.resources.count
                    TotalSize = $perf.resources.totalSize
                    # WebVitals (quando disponíveis)
                    FCP = if ($json.metrics.webVitals.fcp) { $json.metrics.webVitals.fcp } else { $null }
                    LCP = if ($json.metrics.webVitals.lcp) { $json.metrics.webVitals.lcp } else { $null }
                    TTI = if ($json.metrics.webVitals.tti) { $json.metrics.webVitals.tti } else { $null }
                    TBT = if ($json.metrics.webVitals.tbt) { $json.metrics.webVitals.tbt } else { $null }
                    CLS = if ($json.metrics.webVitals.cls) { $json.metrics.webVitals.cls } else { $null }
                    # Timestamp
                    Timestamp = $json.timestamp
                }
                
                $allData += $dataPoint
            } catch {
                Write-Host "  ERRO ao processar $($file.Name): $_" -ForegroundColor Red
            }
        }
    }
}

Write-Host ""
Write-Host "Total de amostras coletadas: $($allData.Count)" -ForegroundColor Green
Write-Host ""

# Salvar dataset completo
$allData | Export-Csv -Path (Join-Path $OutputPath "dataset-completo.csv") -NoTypeInformation -Encoding UTF8
Write-Host "Dataset completo salvo em: dataset-completo.csv" -ForegroundColor Green

# ---------------------------------------------------------
# [2/5] Calcular estatísticas agregadas por implementação
# ---------------------------------------------------------
Write-Host "[2/5] Calculando estatísticas agregadas..." -ForegroundColor Yellow

$implementations = $allData | Group-Object -Property Stack, Architecture

$statsTable = @()

foreach ($impl in $implementations) {
    $stack = $impl.Group[0].Stack
    $arch = $impl.Group[0].Architecture
    $name = "$stack $arch"
    
    $samples = $impl.Group
    
    # Filtrar valores nulos
    $domContentLoaded = $samples.DOMContentLoaded | Where-Object { $_ -ne $null -and $_ -gt 0 }
    $loadComplete = $samples.LoadComplete | Where-Object { $_ -ne $null -and $_ -gt 0 }
    $ttfb = $samples.TTFB | Where-Object { $_ -ne $null -and $_ -gt 0 }
    $resourceCount = $samples.ResourceCount | Where-Object { $_ -ne $null -and $_ -gt 0 }
    $totalSize = $samples.TotalSize | Where-Object { $_ -ne $null -and $_ -gt 0 }
    
    $fcp = $samples.FCP | Where-Object { $_ -ne $null -and $_ -gt 0 }
    $lcp = $samples.LCP | Where-Object { $_ -ne $null -and $_ -gt 0 }
    $tti = $samples.TTI | Where-Object { $_ -ne $null -and $_ -gt 0 }
    $tbt = $samples.TBT | Where-Object { $_ -ne $null -and $_ -gt 0 }
    $cls = $samples.CLS | Where-Object { $_ -ne $null }
    
    $stats = [PSCustomObject]@{
        Implementation = $name
        Stack = $stack
        Architecture = $arch
        SampleCount = $samples.Count
        
        # DOMContentLoaded
        DCL_Median = if ($domContentLoaded.Count -gt 0) { [math]::Round((Get-Median $domContentLoaded), 2) } else { $null }
        DCL_IQR = if ($domContentLoaded.Count -gt 0) { [math]::Round((Get-Quartiles $domContentLoaded).IQR, 2) } else { $null }
        DCL_Mean = if ($domContentLoaded.Count -gt 0) { [math]::Round((Get-Mean $domContentLoaded), 2) } else { $null }
        DCL_StdDev = if ($domContentLoaded.Count -gt 0) { [math]::Round((Get-StdDev $domContentLoaded), 2) } else { $null }
        
        # TTFB
        TTFB_Median = if ($ttfb.Count -gt 0) { [math]::Round((Get-Median $ttfb), 2) } else { $null }
        TTFB_IQR = if ($ttfb.Count -gt 0) { [math]::Round((Get-Quartiles $ttfb).IQR, 2) } else { $null }
        
        # LoadComplete
        Load_Median = if ($loadComplete.Count -gt 0) { [math]::Round((Get-Median $loadComplete), 2) } else { $null }
        Load_IQR = if ($loadComplete.Count -gt 0) { [math]::Round((Get-Quartiles $loadComplete).IQR, 2) } else { $null }
        
        # Resources
        Resources_Median = if ($resourceCount.Count -gt 0) { [math]::Round((Get-Median $resourceCount), 0) } else { $null }
        BundleSize_KB = if ($totalSize.Count -gt 0) { [math]::Round((Get-Median $totalSize) / 1024, 2) } else { $null }
        
        # Web Vitals
        FCP_Median = if ($fcp.Count -gt 0) { [math]::Round((Get-Median $fcp), 2) } else { $null }
        FCP_IQR = if ($fcp.Count -gt 0) { [math]::Round((Get-Quartiles $fcp).IQR, 2) } else { $null }
        
        LCP_Median = if ($lcp.Count -gt 0) { [math]::Round((Get-Median $lcp), 2) } else { $null }
        LCP_IQR = if ($lcp.Count -gt 0) { [math]::Round((Get-Quartiles $lcp).IQR, 2) } else { $null }
        LCP_CV = if ($lcp.Count -gt 0) { [math]::Round((Get-CoefficientOfVariation $lcp), 2) } else { $null }
        
        TTI_Median = if ($tti.Count -gt 0) { [math]::Round((Get-Median $tti), 2) } else { $null }
        TTI_IQR = if ($tti.Count -gt 0) { [math]::Round((Get-Quartiles $tti).IQR, 2) } else { $null }
        
        TBT_Median = if ($tbt.Count -gt 0) { [math]::Round((Get-Median $tbt), 2) } else { $null }
        TBT_IQR = if ($tbt.Count -gt 0) { [math]::Round((Get-Quartiles $tbt).IQR, 2) } else { $null }
        
        CLS_Median = if ($cls.Count -gt 0) { [math]::Round((Get-Median $cls), 4) } else { $null }
        CLS_IQR = if ($cls.Count -gt 0) { [math]::Round((Get-Quartiles $cls).IQR, 4) } else { $null }
    }
    
    $statsTable += $stats
}

$statsTable | Export-Csv -Path (Join-Path $OutputPath "estatisticas-agregadas.csv") -NoTypeInformation -Encoding UTF8
Write-Host "Estatísticas agregadas salvas em: estatisticas-agregadas.csv" -ForegroundColor Green
Write-Host ""

# Exibir resumo
$statsTable | Format-Table Implementation, SampleCount, DCL_Median, Load_Median, LCP_Median, BundleSize_KB -AutoSize

Write-Host ""
Write-Host "[3/5] Processamento concluído!" -ForegroundColor Green
Write-Host ""
Write-Host "Próximos passos:" -ForegroundColor Cyan
Write-Host "1. Executar script Python para testes estatísticos (Mann-Whitney U, Kruskal-Wallis)" -ForegroundColor Gray
Write-Host "2. Gerar gráficos científicos (boxplots, violinplots, heatmaps)" -ForegroundColor Gray
Write-Host "3. Compilar tabelas e figuras LaTeX" -ForegroundColor Gray
Write-Host ""
