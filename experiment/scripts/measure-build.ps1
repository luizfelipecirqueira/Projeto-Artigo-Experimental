# Script de Medição de Build
# Coleta tempo de build e tamanho de bundle de todos os frontends

param(
    [string]$Frontend = "all",
    [string]$OutputDir = ".\experiment\data",
    [int]$Day = 1
)

$ErrorActionPreference = "Stop"

# Configuração dos frontends
$Frontends = @{
    "monolith-vue" = @{
        Path = ".\web\front-end-monolito"
        Name = "Monólito Vue"
        Architecture = "monolith"
        Framework = "vue"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
    "mfe-vue-shell" = @{
        Path = ".\web\micro-frontends\micro-vue\shell"
        Name = "MFE Vue Shell"
        Architecture = "microfrontend"
        Framework = "vue"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
    "mfe-vue-accounts" = @{
        Path = ".\web\micro-frontends\micro-vue\mfe-accounts"
        Name = "MFE Vue Accounts"
        Architecture = "microfrontend"
        Framework = "vue"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
    "mfe-vue-transactions" = @{
        Path = ".\web\micro-frontends\micro-vue\mfe-transactions"
        Name = "MFE Vue Transactions"
        Architecture = "microfrontend"
        Framework = "vue"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
    "mfe-vue-reports" = @{
        Path = ".\web\micro-frontends\micro-vue\mfe-reports"
        Name = "MFE Vue Reports"
        Architecture = "microfrontend"
        Framework = "vue"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
    "mfe-react-shell" = @{
        Path = ".\web\micro-frontends\micro-react\shell"
        Name = "MFE React Shell"
        Architecture = "microfrontend"
        Framework = "react"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
    "mfe-react-accounts" = @{
        Path = ".\web\micro-frontends\micro-react\mfe-accounts"
        Name = "MFE React Accounts"
        Architecture = "microfrontend"
        Framework = "react"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
    "mfe-react-transactions" = @{
        Path = ".\web\micro-frontends\micro-react\mfe-transactions"
        Name = "MFE React Transactions"
        Architecture = "microfrontend"
        Framework = "react"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
    "mfe-react-reports" = @{
        Path = ".\web\micro-frontends\micro-react\mfe-reports"
        Name = "MFE React Reports"
        Architecture = "microfrontend"
        Framework = "react"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
    "mfe-angular-shell" = @{
        Path = ".\web\micro-frontends\micro-angular\shell"
        Name = "MFE Angular Shell"
        Architecture = "microfrontend"
        Framework = "angular"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
    "mfe-angular-accounts" = @{
        Path = ".\web\micro-frontends\micro-angular\mfe-accounts"
        Name = "MFE Angular Accounts"
        Architecture = "microfrontend"
        Framework = "angular"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
    "mfe-angular-transactions" = @{
        Path = ".\web\micro-frontends\micro-angular\mfe-transactions"
        Name = "MFE Angular Transactions"
        Architecture = "microfrontend"
        Framework = "angular"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
    "mfe-angular-reports" = @{
        Path = ".\web\micro-frontends\micro-angular\mfe-reports"
        Name = "MFE Angular Reports"
        Architecture = "microfrontend"
        Framework = "angular"
        BuildCommand = "npm run build"
        DistPath = "dist"
    }
}

function Measure-Build {
    param(
        [string]$FrontendKey,
        [hashtable]$Config
    )

    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "Building: $($Config.Name)" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan

    $projectPath = Join-Path (Join-Path $PSScriptRoot "..\..") $Config.Path
    
    if (-not (Test-Path $projectPath)) {
        Write-Host "ERROR: Path not found: $projectPath" -ForegroundColor Red
        return $null
    }

    Push-Location $projectPath

    try {
        # Limpa build anterior
        $distPath = Join-Path $projectPath $Config.DistPath
        if (Test-Path $distPath) {
            Write-Host "Cleaning previous build..." -ForegroundColor Yellow
            Remove-Item -Path $distPath -Recurse -Force -ErrorAction SilentlyContinue
        }

        # Limpa cache do npm (opcional, descomente se necessário)
        # Write-Host "Cleaning npm cache..." -ForegroundColor Yellow
        # npm cache clean --force

        # Mede tempo de build
        Write-Host "Starting build..." -ForegroundColor Green
        $startTime = Get-Date
        
        # Executa build e captura output
        $buildOutput = & npm.cmd run build 2>&1
        
        $endTime = Get-Date
        $duration = ($endTime - $startTime).TotalSeconds

        # Verifica se build foi bem-sucedido
        if ($LASTEXITCODE -ne 0) {
            Write-Host "ERROR: Build failed!" -ForegroundColor Red
            Write-Host $buildOutput -ForegroundColor Red
            return $null
        }

        Write-Host "Build completed in $($duration.ToString('F2'))s" -ForegroundColor Green

        # Calcula tamanho do bundle
        $distPath = Join-Path $projectPath $Config.DistPath
        
        if (-not (Test-Path $distPath)) {
            Write-Host "WARNING: Dist folder not found: $distPath" -ForegroundColor Yellow
            $bundleSize = 0
            $fileCount = 0
        } else {
            $files = Get-ChildItem -Path $distPath -Recurse -File
            $bundleSize = ($files | Measure-Object -Property Length -Sum).Sum
            $fileCount = $files.Count
            
            Write-Host "Bundle size: $([math]::Round($bundleSize / 1KB, 2)) KB ($fileCount files)" -ForegroundColor Green
        }

        # Coleta informações adicionais
        $jsFiles = Get-ChildItem -Path $distPath -Recurse -Filter "*.js" -ErrorAction SilentlyContinue
        $jsSize = ($jsFiles | Measure-Object -Property Length -Sum).Sum
        $jsCount = $jsFiles.Count

        $cssFiles = Get-ChildItem -Path $distPath -Recurse -Filter "*.css" -ErrorAction SilentlyContinue
        $cssSize = ($cssFiles | Measure-Object -Property Length -Sum).Sum
        $cssCount = $cssFiles.Count

        # Retorna resultado
        return @{
            frontend = $FrontendKey
            name = $Config.Name
            architecture = $Config.Architecture
            framework = $Config.Framework
            timestamp = (Get-Date -Format "o")
            day = $Day
            build = @{
                duration_seconds = [math]::Round($duration, 3)
                success = $true
                exit_code = $LASTEXITCODE
            }
            bundle = @{
                total_size_bytes = $bundleSize
                total_size_kb = [math]::Round($bundleSize / 1KB, 2)
                total_size_mb = [math]::Round($bundleSize / 1MB, 3)
                file_count = $fileCount
                js_size_kb = [math]::Round($jsSize / 1KB, 2)
                js_count = $jsCount
                css_size_kb = [math]::Round($cssSize / 1KB, 2)
                css_count = $cssCount
            }
        }

    } catch {
        Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    } finally {
        Pop-Location
    }
}

# Main execution
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "Build Metrics Collection" -ForegroundColor Magenta
Write-Host "Day: $Day" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta

$results = @()

# Determina quais frontends processar
$frontendsToProcess = if ($Frontend -eq "all") {
    $Frontends.Keys
} else {
    @($Frontend)
}

# Processa cada frontend
foreach ($key in $frontendsToProcess) {
    if (-not $Frontends.ContainsKey($key)) {
        Write-Host "ERROR: Frontend '$key' not found" -ForegroundColor Red
        continue
    }

    $result = Measure-Build -FrontendKey $key -Config $Frontends[$key]
    
    if ($result -ne $null) {
        $results += $result
    }
}

# Salva resultados
if ($results.Count -gt 0) {
    $outputPath = Join-Path $PSScriptRoot "..\data\day$Day"
    
    if (-not (Test-Path $outputPath)) {
        New-Item -Path $outputPath -ItemType Directory -Force | Out-Null
    }

    $outputFile = Join-Path $outputPath "build-metrics.json"
    $results | ConvertTo-Json -Depth 10 | Out-File -FilePath $outputFile -Encoding UTF8

    Write-Host "`n========================================" -ForegroundColor Green
    Write-Host "Results saved to: $outputFile" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green

    # Exibe resumo
    Write-Host "`nSummary:" -ForegroundColor Cyan
    Write-Host "Total frontends built: $($results.Count)" -ForegroundColor White
    
    $totalDuration = ($results | ForEach-Object { $_.build.duration_seconds } | Measure-Object -Sum).Sum
    Write-Host "Total build time: $([math]::Round($totalDuration, 2))s" -ForegroundColor White
    
    $totalSize = ($results | ForEach-Object { $_.bundle.total_size_mb } | Measure-Object -Sum).Sum
    Write-Host "Total bundle size: $([math]::Round($totalSize, 2)) MB" -ForegroundColor White

    Write-Host "`nPer Frontend:" -ForegroundColor Cyan
    foreach ($result in $results) {
        Write-Host "  $($result.name): $($result.build.duration_seconds)s, $($result.bundle.total_size_mb) MB" -ForegroundColor White
    }
} else {
    Write-Host "`nNo results to save." -ForegroundColor Yellow
}

Write-Host "`nDone!" -ForegroundColor Green
