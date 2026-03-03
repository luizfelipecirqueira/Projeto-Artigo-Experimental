# Script de Análise de Code Complexity
# Mede métricas de acoplamento, LOC, complexidade ciclomática
# Alinhado com: "Organização de código e reuso" + "Facilidade de manutenção"
#
# Uso: .\measure-complexity.ps1 -Frontend angular|react|vue|monolith

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("angular", "react", "vue", "monolith")]
    [string]$Frontend
)

$ErrorActionPreference = "Continue"

# Configuração
$RootPath = Join-Path $PSScriptRoot "..\..\"
$OutputPath = Join-Path $PSScriptRoot "..\data\complexity-metrics"

if (-not (Test-Path $OutputPath)) {
    New-Item -ItemType Directory -Path $OutputPath -Force | Out-Null
}

$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$ResultFile = Join-Path $OutputPath "complexity-$Frontend-$Timestamp.json"

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host " CODE COMPLEXITY ANALYSIS" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Frontend: $Frontend" -ForegroundColor Yellow
Write-Host "Output:   $ResultFile" -ForegroundColor Gray
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Mapear caminhos
$FrontendPaths = @{
    "angular" = @(
        @{ Name = "Shell"; Path = ".\web\micro-frontends\micro-angular\shell\src" }
        @{ Name = "MFE-Accounts"; Path = ".\web\micro-frontends\micro-angular\mfe-accounts\src" }
        @{ Name = "MFE-Transactions"; Path = ".\web\micro-frontends\micro-angular\mfe-transactions\src" }
        @{ Name = "MFE-Reports"; Path = ".\web\micro-frontends\micro-angular\mfe-reports\src" }
    )
    "react" = @(
        @{ Name = "Shell"; Path = ".\web\micro-frontends\micro-react\shell\src" }
        @{ Name = "MFE-Accounts"; Path = ".\web\micro-frontends\micro-react\mfe-accounts\src" }
        @{ Name = "MFE-Transactions"; Path = ".\web\micro-frontends\micro-react\mfe-transactions\src" }
        @{ Name = "MFE-Reports"; Path = ".\web\micro-frontends\micro-react\mfe-reports\src" }
    )
    "vue" = @(
        @{ Name = "Shell"; Path = ".\web\micro-frontends\micro-vue\shell\src" }
        @{ Name = "MFE-Accounts"; Path = ".\web\micro-frontends\micro-vue\mfe-accounts\src" }
        @{ Name = "MFE-Transactions"; Path = ".\web\micro-frontends\micro-vue\mfe-transactions\src" }
        @{ Name = "MFE-Reports"; Path = ".\web\micro-frontends\micro-vue\mfe-reports\src" }
    )
    "monolith" = @(
        @{ Name = "Monolith"; Path = ".\web\front-end-monolito\src" }
    )
}

$Projects = $FrontendPaths[$Frontend]
$Results = @{
    frontend = $Frontend
    timestamp = $Timestamp
    projects = @()
    summary = @{}
}

# Função para contar linhas de código
function Get-CodeMetrics {
    param([string]$Path)
    
    $metrics = @{
        totalFiles = 0
        totalLines = 0
        codeLines = 0
        commentLines = 0
        blankLines = 0
        components = 0
        services = 0
        utilities = 0
    }
    
    if (-not (Test-Path $Path)) {
        return $metrics
    }
    
    # Contar arquivos por tipo (baseado em extensão e nome)
    $allFiles = Get-ChildItem -Path $Path -Recurse -File -ErrorAction SilentlyContinue
    $metrics.totalFiles = $allFiles.Count
    
    # Identificar componentes e serviços (padrões comuns)
    $metrics.components = ($allFiles | Where-Object { 
        $_.Name -match '\.(component|vue|jsx|tsx)' 
    }).Count
    
    $metrics.services = ($allFiles | Where-Object { 
        $_.Name -match '\.(service|api|repository)' 
    }).Count
    
    $metrics.utilities = ($allFiles | Where-Object { 
        $_.Name -match '\.(util|helper|lib)' 
    }).Count
    
    # Contar linhas em arquivos de código fonte
    $sourceFiles = $allFiles | Where-Object { 
        $_.Extension -match '\.(ts|js|tsx|jsx|vue|css|scss)$' 
    }
    
    foreach ($file in $sourceFiles) {
        try {
            $content = Get-Content $file.FullName -ErrorAction SilentlyContinue
            if ($content) {
                $metrics.totalLines += $content.Count
                
                foreach ($line in $content) {
                    $trimmed = $line.Trim()
                    if ([string]::IsNullOrWhiteSpace($trimmed)) {
                        $metrics.blankLines++
                    } elseif ($trimmed.StartsWith('//') -or 
                              $trimmed.StartsWith('/*') -or 
                              $trimmed.StartsWith('*') -or
                              $trimmed.StartsWith('#')) {
                        $metrics.commentLines++
                    } else {
                        $metrics.codeLines++
                    }
                }
            }
        } catch {
            Write-Host "    [WARN] Error reading file: $($file.Name)" -ForegroundColor Yellow
        }
    }
    
    return $metrics
}

# Função para analisar dependências (importações)
function Get-DependencyMetrics {
    param([string]$Path)
    
    $deps = @{
        totalImports = 0
        internalImports = 0
        externalImports = 0
        uniqueExternal = @()
    }
    
    if (-not (Test-Path $Path)) {
        return $deps
    }
    
    $sourceFiles = Get-ChildItem -Path $Path -Recurse -Include "*.ts","*.js","*.tsx","*.jsx","*.vue" -File -ErrorAction SilentlyContinue
    
    foreach ($file in $sourceFiles) {
        try {
            $content = Get-Content $file.FullName -ErrorAction SilentlyContinue
            foreach ($line in $content) {
                # Detectar imports
                if ($line -match "^import .+ from ['\"](.+)['\"]") {
                    $deps.totalImports++
                    $importPath = $matches[1]
                    
                    if ($importPath.StartsWith('.') -or $importPath.StartsWith('@/')) {
                        $deps.internalImports++
                    } else {
                        $deps.externalImports++
                        if ($deps.uniqueExternal -notcontains $importPath) {
                            $deps.uniqueExternal += $importPath
                        }
                    }
                }
            }
        } catch {}
    }
    
    return $deps
}

# Função para calcular complexidade estimada
function Get-ComplexityMetrics {
    param([string]$Path)
    
    $complexity = @{
        conditionals = 0
        loops = 0
        functions = 0
        classes = 0
        estimatedCyclomaticComplexity = 0
    }
    
    if (-not (Test-Path $Path)) {
        return $complexity
    }
    
    $sourceFiles = Get-ChildItem -Path $Path -Recurse -Include "*.ts","*.js","*.tsx","*.jsx" -File -ErrorAction SilentlyContinue
    
    foreach ($file in $sourceFiles) {
        try {
            $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
            if ($content) {
                # Contar estruturas de controle
                $complexity.conditionals += ([regex]::Matches($content, '\bif\s*\(|\belse\b|\b\?\s*')).Count
                $complexity.loops += ([regex]::Matches($content, '\bfor\s*\(|\bwhile\s*\(|\bdo\s*\{')).Count
                $complexity.functions += ([regex]::Matches($content, '\bfunction\s+\w+|\w+\s*=\s*\([^)]*\)\s*=>|\w+\s*\([^)]*\)\s*\{')).Count
                $complexity.classes += ([regex]::Matches($content, '\bclass\s+\w+')).Count
            }
        } catch {}
    }
    
    # Complexidade ciclomática estimada (simplificada)
    # CC = decisões (if, loops) + funções
    $complexity.estimatedCyclomaticComplexity = $complexity.conditionals + $complexity.loops + $complexity.functions
    
    return $complexity
}

# Processar cada projeto
foreach ($project in $Projects) {
    $projectPath = Join-Path $RootPath $project.Path
    $projectName = $project.Name
    
    Write-Host ""
    Write-Host ">>> Analyzing: $projectName" -ForegroundColor Green
    Write-Host "    Path: $projectPath" -ForegroundColor Gray
    
    if (-not (Test-Path $projectPath)) {
        Write-Host "    [ERROR] Path not found!" -ForegroundColor Red
        continue
    }
    
    # Coletar métricas
    Write-Host "    Counting lines of code..." -ForegroundColor Yellow
    $codeMetrics = Get-CodeMetrics $projectPath
    
    Write-Host "    Analyzing dependencies..." -ForegroundColor Yellow
    $depMetrics = Get-DependencyMetrics $projectPath
    
    Write-Host "    Calculating complexity..." -ForegroundColor Yellow
    $complexityMetrics = Get-ComplexityMetrics $projectPath
    
    # Exibir resumo
    Write-Host "    Files: $($codeMetrics.totalFiles)" -ForegroundColor Cyan
    Write-Host "    Total Lines: $($codeMetrics.totalLines)" -ForegroundColor Cyan
    Write-Host "    Code Lines: $($codeMetrics.codeLines)" -ForegroundColor Cyan
    Write-Host "    Components: $($codeMetrics.components)" -ForegroundColor Cyan
    Write-Host "    Services: $($codeMetrics.services)" -ForegroundColor Cyan
    Write-Host "    Imports: $($depMetrics.totalImports) (Internal: $($depMetrics.internalImports), External: $($depMetrics.externalImports))" -ForegroundColor Cyan
    Write-Host "    Est. Cyclomatic Complexity: $($complexityMetrics.estimatedCyclomaticComplexity)" -ForegroundColor Cyan
    
    # Adicionar aos resultados
    $Results.projects += @{
        name = $projectName
        path = $project.Path
        code = $codeMetrics
        dependencies = @{
            totalImports = $depMetrics.totalImports
            internalImports = $depMetrics.internalImports
            externalImports = $depMetrics.externalImports
            uniqueExternalPackages = $depMetrics.uniqueExternal.Count
        }
        complexity = $complexityMetrics
    }
}

# Calcular sumário
$totalFiles = ($Results.projects | ForEach-Object { $_.code.totalFiles } | Measure-Object -Sum).Sum
$totalLines = ($Results.projects | ForEach-Object { $_.code.totalLines } | Measure-Object -Sum).Sum
$totalCodeLines = ($Results.projects | ForEach-Object { $_.code.codeLines } | Measure-Object -Sum).Sum
$totalComponents = ($Results.projects | ForEach-Object { $_.code.components } | Measure-Object -Sum).Sum
$totalComplexity = ($Results.projects | ForEach-Object { $_.complexity.estimatedCyclomaticComplexity } | Measure-Object -Sum).Sum

$avgLinesPerFile = if ($totalFiles -gt 0) { [math]::Round($totalCodeLines / $totalFiles, 2) } else { 0 }
$avgComplexityPerFile = if ($totalFiles -gt 0) { [math]::Round($totalComplexity / $totalFiles, 2) } else { 0 }

$Results.summary = @{
    totalProjects = $Results.projects.Count
    totalFiles = $totalFiles
    totalLines = $totalLines
    totalCodeLines = $totalCodeLines
    totalComponents = $totalComponents
    totalComplexity = $totalComplexity
    avgLinesPerFile = $avgLinesPerFile
    avgComplexityPerFile = $avgComplexityPerFile
    codeQualityScore = if ($totalCodeLines -gt 0) { 
        # Score simplificado: quanto menor a complexidade por linha, melhor
        [math]::Round((1000 / ($totalComplexity / $totalCodeLines + 1)), 2) 
    } else { 0 }
}

# Salvar resultados
$Results | ConvertTo-Json -Depth 10 | Set-Content $ResultFile

Write-Host ""
Write-Host "=========================================" -ForegroundColor Green
Write-Host " SUMMARY" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host "Projects:        $($Results.summary.totalProjects)" -ForegroundColor Cyan
Write-Host "Total Files:     $($Results.summary.totalFiles)" -ForegroundColor Cyan
Write-Host "Total Lines:     $($Results.summary.totalLines)" -ForegroundColor Cyan
Write-Host "Code Lines:      $($Results.summary.totalCodeLines)" -ForegroundColor Cyan
Write-Host "Components:      $($Results.summary.totalComponents)" -ForegroundColor Cyan
Write-Host "Total Complexity: $($Results.summary.totalComplexity)" -ForegroundColor Cyan
Write-Host "Avg Lines/File:  $($Results.summary.avgLinesPerFile)" -ForegroundColor Cyan
Write-Host "Quality Score:   $($Results.summary.codeQualityScore)" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Results saved to: $ResultFile" -ForegroundColor Yellow
Write-Host ""
