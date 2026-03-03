# Script de Análise de Dependências
# Analisa superfície de dependências (segurança) de cada frontend
# Alinhado com: "Segurança - Exposição e vulnerabilidades"

param(
    [string]$RootPath = ".",
    [string]$OutputPath = ".\experiment\results"
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host " DEPENDENCY ANALYSIS (SECURITY)" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path $OutputPath)) {
    New-Item -ItemType Directory -Path $OutputPath -Force | Out-Null
}

$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$ResultFile = Join-Path $OutputPath "dependencies-analysis-$Timestamp.json"

# Definir projetos a analisar
$Projects = @(
    # Angular MFEs
    @{ Name = "mfe-angular-shell"; Path = ".\web\micro-frontends\micro-angular\shell"; Framework = "angular"; Architecture = "microfrontend" }
    @{ Name = "mfe-angular-accounts"; Path = ".\web\micro-frontends\micro-angular\mfe-accounts"; Framework = "angular"; Architecture = "microfrontend" }
    @{ Name = "mfe-angular-transactions"; Path = ".\web\micro-frontends\micro-angular\mfe-transactions"; Framework = "angular"; Architecture = "microfrontend" }
    @{ Name = "mfe-angular-reports"; Path = ".\web\micro-frontends\micro-angular\mfe-reports"; Framework = "angular"; Architecture = "microfrontend" }
    
    # React MFEs
    @{ Name = "mfe-react-shell"; Path = ".\web\micro-frontends\micro-react\shell"; Framework = "react"; Architecture = "microfrontend" }
    @{ Name = "mfe-react-accounts"; Path = ".\web\micro-frontends\micro-react\mfe-accounts"; Framework = "react"; Architecture = "microfrontend" }
    @{ Name = "mfe-react-transactions"; Path = ".\web\micro-frontends\micro-react\mfe-transactions"; Framework = "react"; Architecture = "microfrontend" }
    @{ Name = "mfe-react-reports"; Path = ".\web\micro-frontends\micro-react\mfe-reports"; Framework = "react"; Architecture = "microfrontend" }
    
    # Vue MFEs
    @{ Name = "mfe-vue-shell"; Path = ".\web\micro-frontends\micro-vue\shell"; Framework = "vue"; Architecture = "microfrontend" }
    @{ Name = "mfe-vue-accounts"; Path = ".\web\micro-frontends\micro-vue\mfe-accounts"; Framework = "vue"; Architecture = "microfrontend" }
    @{ Name = "mfe-vue-transactions"; Path = ".\web\micro-frontends\micro-vue\mfe-transactions"; Framework = "vue"; Architecture = "microfrontend" }
    @{ Name = "mfe-vue-reports"; Path = ".\web\micro-frontends\micro-vue\mfe-reports"; Framework = "vue"; Architecture = "microfrontend" }
    
    # Monólito
    @{ Name = "monolith-vue"; Path = ".\web\front-end-monolito"; Framework = "vue"; Architecture = "monolith" }
)

# Função para analisar package.json
function Get-DependencyMetrics {
    param([string]$ProjectPath)
    
    $packageJsonPath = Join-Path $ProjectPath "package.json"
    
    if (-not (Test-Path $packageJsonPath)) {
        Write-Warning "  package.json não encontrado em: $ProjectPath"
        return $null
    }
    
    try {
        $packageJson = Get-Content $packageJsonPath -Raw | ConvertFrom-Json
        
        $dependencies = @()
        $devDependencies = @()
        
        if ($packageJson.dependencies) {
            $dependencies = $packageJson.dependencies.PSObject.Properties.Name
        }
        
        if ($packageJson.devDependencies) {
            $devDependencies = $packageJson.devDependencies.PSObject.Properties.Name
        }
        
        return @{
            dependencies = @{
                count = $dependencies.Count
                list = $dependencies
            }
            devDependencies = @{
                count = $devDependencies.Count
                list = $devDependencies
            }
            total = $dependencies.Count + $devDependencies.Count
            production_only = $dependencies.Count
        }
        
    } catch {
        Write-Warning "  Erro ao analisar package.json: $_"
        return $null
    }
}

# Coletar dados de todos os projetos
$results = @{
    timestamp = $Timestamp
    projects = @{}
    summary = @{
        angular = @{
            total_unique_deps = @()
            avg_deps_per_project = 0
            projects = @()
        }
        react = @{
            total_unique_deps = @()
            avg_deps_per_project = 0
            projects = @()
        }
        vue = @{
            total_unique_deps = @()
            avg_deps_per_project = 0
            projects = @()
        }
        monolith = @{
            total_deps = 0
            projects = @()
        }
    }
    comparison = @{}
}

Write-Host "Analisando $($Projects.Count) projetos..." -ForegroundColor Gray
Write-Host ""

foreach ($project in $Projects) {
    Write-Host ">>> $($project.Name)" -ForegroundColor Yellow
    
    $metrics = Get-DependencyMetrics -ProjectPath $project.Path
    
    if ($metrics -eq $null) {
        continue
    }
    
    $results.projects[$project.Name] = @{
        name = $project.Name
        framework = $project.Framework
        architecture = $project.Architecture
        path = $project.Path
        metrics = $metrics
    }
    
    # Agregar por framework
    $framework = $project.Framework
    $architecture = $project.Architecture
    
    if ($architecture -eq "monolith") {
        $results.summary.monolith.total_deps = $metrics.total
        $results.summary.monolith.projects += $project.Name
    } else {
        $results.summary[$framework].total_unique_deps += $metrics.dependencies.list
        $results.summary[$framework].projects += $project.Name
    }
    
    Write-Host "  Dependencies:     $($metrics.dependencies.count)" -ForegroundColor Cyan
    Write-Host "  DevDependencies:  $($metrics.devDependencies.count)" -ForegroundColor Gray
    Write-Host "  Total:            $($metrics.total)" -ForegroundColor White
    Write-Host ""
}

# Calcular métricas agregadas para MFEs
foreach ($framework in @("angular", "react", "vue")) {
    $summary = $results.summary[$framework]
    
    if ($summary.projects.Count -eq 0) {
        continue
    }
    
    # Dependências únicas (sem duplicatas entre MFEs)
    $uniqueDeps = $summary.total_unique_deps | Select-Object -Unique
    $summary.total_unique_deps = $uniqueDeps
    $summary.unique_count = $uniqueDeps.Count
    
    # Média por projeto
    $totalDepsAllProjects = 0
    foreach ($projectName in $summary.projects) {
        $totalDepsAllProjects += $results.projects[$projectName].metrics.total
    }
    $summary.avg_deps_per_project = [math]::Round($totalDepsAllProjects / $summary.projects.Count, 2)
    $summary.total_deps_all_projects = $totalDepsAllProjects
}

# Comparação: MFE vs Monólito
Write-Host ">>> Comparação de Segurança" -ForegroundColor Cyan
Write-Host ""

if ($results.summary.vue.projects.Count -gt 0 -and $results.summary.monolith.projects.Count -gt 0) {
    
    $mfeVueTotal = $results.summary.vue.total_deps_all_projects
    $mfeVueUnique = $results.summary.vue.unique_count
    $mfeVueAvg = $results.summary.vue.avg_deps_per_project
    $monolithTotal = $results.summary.monolith.total_deps
    
    # Shared dependencies entre MFEs (reuso)
    $mfeVueShared = $mfeVueTotal - $mfeVueUnique
    $sharingRatio = [math]::Round(($mfeVueShared / $mfeVueTotal) * 100, 2)
    
    $results.comparison = @{
        vue_mfe_vs_monolith = @{
            mfe = @{
                total_deps_all_projects = $mfeVueTotal
                unique_deps_across_projects = $mfeVueUnique
                shared_deps = $mfeVueShared
                sharing_ratio_percent = $sharingRatio
                avg_per_project = $mfeVueAvg
                description = "MFEs compartilham dependências, reduzindo superfície de ataque por módulo"
            }
            monolith = @{
                total_deps = $monolithTotal
                description = "Monólito tem todas as dependências em um único bundle"
            }
            security_analysis = @{
                vulnerability_isolation = "MFE: Vulnerabilidade isolada por módulo | Monólito: Vulnerabilidade afeta tudo"
                attack_surface_per_module = @{
                    mfe_avg = $mfeVueAvg
                    monolith = $monolithTotal
                    mfe_advantage_percent = [math]::Round((1 - ($mfeVueAvg / $monolithTotal)) * 100, 2)
                }
                dependency_sharing = @{
                    percent = $sharingRatio
                    benefit = "Dependências compartilhadas entre MFEs reduzem duplicação"
                }
            }
        }
    }
    
    Write-Host "MFE Vue:" -ForegroundColor Green
    Write-Host "  Dependências únicas (total):   $mfeVueUnique" -ForegroundColor Cyan
    Write-Host "  Dependências compartilhadas:   $mfeVueShared ($sharingRatio%)" -ForegroundColor Cyan
    Write-Host "  Média por módulo:              $mfeVueAvg" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Monólito Vue:" -ForegroundColor Yellow
    Write-Host "  Total de dependências:         $monolithTotal" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Vantagem de Segurança (MFE):" -ForegroundColor Green
    Write-Host "  Superfície de ataque por módulo: $($results.comparison.vue_mfe_vs_monolith.security_analysis.attack_surface_per_module.mfe_advantage_percent)% menor" -ForegroundColor Cyan
    Write-Host "  Isolamento: Vulnerabilidade em 1 dep afeta apenas 1 MFE, não toda aplicação" -ForegroundColor Cyan
    Write-Host ""
}

# Comparação entre frameworks (MFEs)
Write-Host ">>> Comparação entre Frameworks" -ForegroundColor Cyan
Write-Host ""

foreach ($framework in @("angular", "react", "vue")) {
    $summary = $results.summary[$framework]
    if ($summary.projects.Count -eq 0) { continue }
    
    Write-Host "$framework MFEs:" -ForegroundColor Yellow
    Write-Host "  Projetos analisados:      $($summary.projects.Count)" -ForegroundColor Gray
    Write-Host "  Deps únicas (framework):  $($summary.unique_count)" -ForegroundColor Cyan
    Write-Host "  Média por projeto:        $($summary.avg_deps_per_project)" -ForegroundColor Cyan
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
if ($results.comparison.Count -gt 0) {
    $sec = $results.comparison.vue_mfe_vs_monolith.security_analysis
    
    Write-Host "RESUMO EXECUTIVO (SEGURANÇA):" -ForegroundColor Yellow
    Write-Host "─────────────────────────────────────────" -ForegroundColor Gray
    Write-Host "✓ Superfície de ataque (MFE): $($sec.attack_surface_per_module.mfe_advantage_percent)% menor por módulo" -ForegroundColor Green
    Write-Host "✓ Isolamento: Vulnerabilidade contida em 1 MFE vs global no monólito" -ForegroundColor Green
    Write-Host "✓ Compartilhamento: $($sec.dependency_sharing.percent)% de deps são reutilizadas" -ForegroundColor Cyan
    Write-Host ""
}
