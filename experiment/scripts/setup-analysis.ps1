# =============================================================================
# setup-analysis.ps1
# Instala Python 3 e as bibliotecas necessárias para análise estatística
# e geração de violin plots da dissertação.
#
# Uso:
#   cd experiment
#   .\scripts\setup-analysis.ps1
#
# O que faz:
#   1. Instala Python 3.12 via winget (se não instalado)
#   2. Atualiza pip
#   3. Instala: pandas, scipy, matplotlib, seaborn, numpy
#   4. Verifica a instalação
# =============================================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "  SETUP: Ambiente de Análise Estatística - Dissertação MFE" -ForegroundColor Cyan
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host ""

# -----------------------------------------------------------------------------
# 1. Verificar se Python já está instalado
# -----------------------------------------------------------------------------
$pythonCmd = $null

# Primeiro tenta caminhos diretos (evita alias da Microsoft Store)
$directPaths = @(
    "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe",
    "$env:LOCALAPPDATA\Programs\Python\Python311\python.exe",
    "$env:LOCALAPPDATA\Programs\Python\Python310\python.exe",
    "C:\Python312\python.exe",
    "C:\Python311\python.exe",
    "C:\Program Files\Python312\python.exe"
)
foreach ($path in $directPaths) {
    if (Test-Path $path) {
        $ver = & $path --version 2>&1
        if ($ver -match "Python 3") {
            $pythonCmd = $path
            Write-Host "[1/4] Python encontrado: $ver" -ForegroundColor Green
            Write-Host "      Caminho: $path" -ForegroundColor Gray
            break
        }
    }
}

# Fallback: tenta comandos no PATH (só funciona se alias da Store estiver desativado)
if (-not $pythonCmd) {
    foreach ($cmd in @("python", "python3", "py")) {
        try {
            $ver = & $cmd --version 2>&1
            if ($ver -match "Python 3") {
                $pythonCmd = $cmd
                Write-Host "[1/4] Python já instalado: $ver" -ForegroundColor Green
                break
            }
        } catch { }
    }
}

if (-not $pythonCmd) {
    Write-Host "[1/4] Python não encontrado. Instalando Python 3.12 via winget..." -ForegroundColor Yellow
    Write-Host "      Isso pode demorar alguns minutos..." -ForegroundColor Gray

    winget install Python.Python.3.12 `
        --accept-source-agreements `
        --accept-package-agreements `
        --silent

    # Recarregar PATH para encontrar o Python recém-instalado
    $machinePath = [System.Environment]::GetEnvironmentVariable("PATH", "Machine")
    $userPath    = [System.Environment]::GetEnvironmentVariable("PATH", "User")
    $env:PATH    = "$machinePath;$userPath"

    # Aguardar o registro do executável
    Start-Sleep -Seconds 3

    foreach ($cmd in @("python", "python3", "py")) {
        try {
            $ver = & $cmd --version 2>&1
            if ($ver -match "Python 3") {
                $pythonCmd = $cmd
                Write-Host "   Python instalado com sucesso: $ver" -ForegroundColor Green
                break
            }
        } catch { }
    }

    if (-not $pythonCmd) {
        Write-Host ""
        Write-Host "ERRO: Python não pôde ser encontrado após a instalação." -ForegroundColor Red
        Write-Host "Abra um novo terminal e execute este script novamente." -ForegroundColor Red
        Write-Host "(o PATH pode precisar ser recarregado manualmente)" -ForegroundColor Gray
        exit 1
    }
}

# -----------------------------------------------------------------------------
# 2. Atualizar pip
# -----------------------------------------------------------------------------
Write-Host ""
Write-Host "[2/4] Atualizando pip..." -ForegroundColor Yellow
& $pythonCmd -m pip install --upgrade pip --quiet
Write-Host "   pip atualizado." -ForegroundColor Green

# -----------------------------------------------------------------------------
# 3. Instalar bibliotecas de análise
# -----------------------------------------------------------------------------
$packages = @(
    "pandas>=2.0",
    "numpy>=1.24",
    "scipy>=1.11",
    "matplotlib>=3.7",
    "seaborn>=0.13"
)

Write-Host ""
Write-Host "[3/4] Instalando bibliotecas de análise..." -ForegroundColor Yellow
Write-Host "      Pacotes: $($packages -join ', ')" -ForegroundColor Gray

& $pythonCmd -m pip install $packages --quiet

Write-Host "   Bibliotecas instaladas." -ForegroundColor Green

# -----------------------------------------------------------------------------
# 4. Verificar instalação
# -----------------------------------------------------------------------------
Write-Host ""
Write-Host "[4/4] Verificando instalação..." -ForegroundColor Yellow

$verifyScript = @"
import sys
results = []
for pkg in ['pandas', 'numpy', 'scipy', 'matplotlib', 'seaborn']:
    try:
        mod = __import__(pkg)
        results.append(f'  OK  {pkg:15s} {mod.__version__}')
    except ImportError:
        results.append(f'  FAIL {pkg}')
print('\n'.join(results))
print(f'\n  Python: {sys.version.split()[0]}')
"@

& $pythonCmd -c $verifyScript

# -----------------------------------------------------------------------------
# Instruções de uso
# -----------------------------------------------------------------------------
Write-Host ""
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "  SETUP CONCLUÍDO!" -ForegroundColor Green
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Para gerar os violin plots:" -ForegroundColor White
Write-Host "  cd c:\microfrontend-research\Code\Projeto-Dissertacao\experiment" -ForegroundColor Gray
Write-Host "  $pythonCmd scripts\generate_plots.py" -ForegroundColor Yellow
Write-Host ""
Write-Host "Para gerar as tabelas estatísticas (p-values, r effect sizes):" -ForegroundColor White
Write-Host "  $pythonCmd scripts\generate_stats_complete.py" -ForegroundColor Yellow
Write-Host ""
Write-Host "Ou use os scripts npm:" -ForegroundColor White
Write-Host "  npm run analyze:plots" -ForegroundColor Yellow
Write-Host "  npm run analyze:stats" -ForegroundColor Yellow
Write-Host "  npm run analyze:all" -ForegroundColor Yellow
Write-Host ""
Write-Host "Saídas geradas em:" -ForegroundColor White
Write-Host "  experiment/results/figures/   (violin plots PDF+PNG)" -ForegroundColor Gray
Write-Host "  experiment/results/latex/     (tabelas LaTeX)" -ForegroundColor Gray
Write-Host "  experiment/results/*.csv      (dados estatísticos)" -ForegroundColor Gray
Write-Host ""
