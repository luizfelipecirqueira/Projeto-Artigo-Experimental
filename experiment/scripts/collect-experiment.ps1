<<<<<<< HEAD
# Script de Coleta Piloto - Angular - 1 hora
# Testa APENAS Angular com integracao real ao backend/banco
# Uso: .\collect-experiment.ps1 -Day pilot -Hours 1

param(
    [string]$Day = "pilot",
    [int]$Hours = 1
=======
# Script de Coleta Completo - 21 dias x 8 horas
# Testa TODOS os frontends com integracao real ao backend/banco
# Uso: .\collect-experiment.ps1 -Day 1 -Hours 8 -SkipAngular

param(
    [int]$Day = 1,
    [int]$Hours = 8,
    [switch]$SkipAngular = $false
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7
)

$ErrorActionPreference = "Continue"

# Configuracao
$RootPath = Join-Path $PSScriptRoot "..\..\"
$ScriptsPath = $PSScriptRoot
$ExperimentPath = Join-Path $ScriptsPath ".."
$DataPath = Join-Path $ExperimentPath "data\day$Day"
$LogFile = Join-Path $DataPath "collection.log"

<<<<<<< HEAD
# Encontrar npm.cmd no PATH
$npmPath = (Get-Command npm -ErrorAction SilentlyContinue).Source
if (-not $npmPath) {
    # Tentar caminhos comuns
    $possiblePaths = @(
        "C:\Program Files\nodejs\npm.cmd",
        "$env:ProgramFiles\nodejs\npm.cmd",
        "${env:ProgramFiles(x86)}\nodejs\npm.cmd",
        "$env:APPDATA\npm\npm.cmd"
    )
    
    foreach ($path in $possiblePaths) {
        if (Test-Path $path) {
            $npmPath = $path
            break
        }
    }
}

if (-not $npmPath) {
    Write-Host "ERRO: npm nao encontrado. Instale Node.js primeiro." -ForegroundColor Red
    exit 1
}

Write-Host "Usando npm: $npmPath" -ForegroundColor Green

# Frontends a testar - APENAS ANGULAR para piloto
=======
# Verificar versao do Node para Angular (aviso apenas)
$nodeVersion = node --version
$nodeMajor = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
$nodeIncompatible = $nodeMajor -gt 20

# Se Node > 20 e nao pulou Angular explicitamente, avisar
if ($nodeIncompatible -and -not $SkipAngular) {
    Write-Host ""
    Write-Host "AVISO: Node $nodeVersion detectado" -ForegroundColor Yellow
    Write-Host "Angular 17 requer Node 18-20. Angular pode falhar." -ForegroundColor Yellow
    Write-Host "Use -SkipAngular para pular Angular automaticamente" -ForegroundColor Yellow
    Write-Host ""
    Start-Sleep -Seconds 3
}

# Frontends a testar
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7
$Frontends = @(
    # React - DESABILITADO para piloto
    # @{ 
    #     Name = "mfe-react-shell"; 
    #     Path = ".\web\micro-frontends\micro-react\shell"; 
    #     Port = 4000; 
    #     CypressSpec = "mfe-react"; 
    #     HasMFEs = $true;
    #     MFEs = @(
    #         @{ Path = ".\web\micro-frontends\micro-react\mfe-accounts"; Port = 4001 }
    #         @{ Path = ".\web\micro-frontends\micro-react\mfe-transactions"; Port = 4002 }
    #         @{ Path = ".\web\micro-frontends\micro-react\mfe-reports"; Port = 4003 }
    #     )
    # }
    
    # Angular - ATIVO (portas ajustadas para nao conflitar com backend 5001-5003)
    @{ 
        Name = "mfe-angular-shell"; 
        Path = ".\web\micro-frontends\micro-angular\shell"; 
        Port = 6000; 
        CypressSpec = "mfe-angular"; 
        HasMFEs = $true;
        MFEs = @(
            @{ Path = ".\web\micro-frontends\micro-angular\mfe-accounts"; Port = 6001 }
            @{ Path = ".\web\micro-frontends\micro-angular\mfe-transactions"; Port = 6002 }
            @{ Path = ".\web\micro-frontends\micro-angular\mfe-reports"; Port = 6003 }
        )
    }
    
    # Vue Monolito - DESABILITADO para piloto
    # @{ Name = "monolith-vue"; Path = ".\web\front-end-monolito"; Port = 3000; CypressSpec = "monolith-vue"; HasMFEs = $false }
    
    # Vue MFE - DESABILITADO para piloto
    # @{ 
    #     Name = "mfe-vue-shell"; 
    #     Path = ".\web\micro-frontends\micro-vue\shell"; 
    #     Port = 3000; 
    #     CypressSpec = "mfe-vue"; 
    #     HasMFEs = $true;
    #     MFEs = @(
    #         @{ Path = ".\web\micro-frontends\micro-vue\mfe-accounts"; Port = 3001 }
    #         @{ Path = ".\web\micro-frontends\micro-vue\mfe-transactions"; Port = 3002 }
    #         @{ Path = ".\web\micro-frontends\micro-vue\mfe-reports"; Port = 3003 }
    #     )
    # }
)

# Remover Angular se flag -SkipAngular
if ($SkipAngular) {
    $Frontends = $Frontends | Where-Object { $_.Name -ne "mfe-angular-shell" }
    Write-Host "INFO: Angular PULADO (parametro -SkipAngular ativo)" -ForegroundColor Yellow
}

# Processos ativos
$ActiveProcesses = @{}
$ActiveMFEs = @{}

# Funcoes
function Write-Log($message, $color = "White") {
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] $message"
    Write-Host $logMessage -ForegroundColor $color
    Add-Content -Path $LogFile -Value $logMessage -ErrorAction SilentlyContinue
}

function Test-PortAvailable {
    param([int]$Port)
    
    try {
        $connection = Test-NetConnection -ComputerName localhost -Port $Port -WarningAction SilentlyContinue -ErrorAction SilentlyContinue -InformationLevel Quiet
        return -not $connection
    } catch {
        return $true
    }
}

function Stop-ProcessOnPort {
    param([int]$Port)
    
    try {
        $netstat = netstat -ano | Select-String -Pattern ":$Port\s" | Select-String -Pattern "LISTENING"
        if ($netstat) {
            $processIds = $netstat | ForEach-Object {
                $parts = $_.ToString() -split '\s+'
                $parts[-1]
            } | Select-Object -Unique
            
            foreach ($pid in $processIds) {
                if ($pid -match '^\d+$') {
                    Write-Log "[DEBUG] Matando processo $pid na porta $Port" "Yellow"
                    Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
                }
            }
            Start-Sleep -Seconds 1
        }
    } catch {
        Write-Log "[DEBUG] Erro ao limpar porta $Port: $_" "Gray"
    }
}

function Stop-AllProcesses {
    Write-Log "[DEBUG] Parando todos os processos ativos..." "Gray"
    
    # Para processos principais
    foreach ($key in $ActiveProcesses.Keys) {
        try {
            $proc = $ActiveProcesses[$key]
            Write-Log "[DEBUG] Parando processo $key (PID: $($proc.Id))" "Gray"
            
            # Mata processo pai e todos os filhos
            Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            
            # Mata processos filhos (node, npm, etc)
            Get-Process | Where-Object { $_.Parent.Id -eq $proc.Id } | ForEach-Object {
                Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
            }
        } catch {}
    }
    $ActiveProcesses.Clear()
    
    # Para MFEs
    foreach ($key in $ActiveMFEs.Keys) {
        try {
            $proc = $ActiveMFEs[$key]
            Write-Log "[DEBUG] Parando MFE $key (PID: $($proc.Id))" "Gray"
            
            Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            
            Get-Process | Where-Object { $_.Parent.Id -eq $proc.Id } | ForEach-Object {
                Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
            }
        } catch {}
    }
    $ActiveMFEs.Clear()
    
    # Aguarda processos morrerem
    Start-Sleep -Seconds 2
    
    # Mata qualquer processo node.exe ou vite que ainda esteja rodando
    Write-Log "[DEBUG] Limpando processos node/vite residuais..." "Gray"
    Get-Process | Where-Object { $_.ProcessName -match 'node|vite' } | ForEach-Object {
        try {
            Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
        } catch {}
    }
    
    # Força coleta de lixo
    [System.GC]::Collect()
    [System.GC]::WaitForPendingFinalizers()
    
    Write-Log "[DEBUG] Todos os processos parados" "Gray"
}

function Start-MicroFrontends {
    param($Frontend)
    
    if (-not $Frontend.HasMFEs) {
        Write-Log "[DEBUG] Frontend $($Frontend.Name) nao tem MFEs" "Gray"
        return $true
    }
    
    Write-Log "Iniciando micro-frontends remotos para $($Frontend.Name)..." "Yellow"
    
    foreach ($mfe in $Frontend.MFEs) {
        $mfePath = Join-Path $RootPath $mfe.Path
        $mfeName = Split-Path $mfePath -Leaf
        
        Write-Log "[DEBUG] Verificando MFE: $mfeName em $mfePath" "Gray"
        
        if (-not (Test-Path $mfePath)) {
            Write-Log "ERRO: MFE nao encontrado: $mfePath" "Red"
            Write-Log "[DEBUG] RootPath: $RootPath" "Red"
            Write-Log "[DEBUG] mfe.Path: $($mfe.Path)" "Red"
            return $false
        }
        
        # Verifica node_modules
        Write-Log "[DEBUG] Verificando node_modules do MFE $mfeName" "Gray"
        Push-Location $mfePath
        if (-not (Test-Path "node_modules")) {
            Write-Log "Instalando dependencias do MFE $mfeName..." "Yellow"
<<<<<<< HEAD
            try {
                npm install --silent 2>&1 | Out-Null
                Write-Log "[DEBUG] npm install concluido para $mfeName" "Gray"
            } catch {
                Write-Log "ERRO ao instalar dependencias do MFE $mfeName: $_" "Red"
                Pop-Location
                return $false
            }
        } else {
            Write-Log "[DEBUG] node_modules ja existe para $mfeName" "Gray"
=======
            npm.cmd install --silent 2>&1 | Out-Null
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7
        }
        Pop-Location
        
        # Limpa porta se necessário
        if (-not (Test-PortAvailable -Port $mfe.Port)) {
            Write-Log "[DEBUG] Porta $($mfe.Port) ocupada - limpando..." "Yellow"
            Stop-ProcessOnPort -Port $mfe.Port
        }
        
        # Inicia MFE
        Write-Log "Iniciando MFE $mfeName (porta $($mfe.Port))..." "Gray"
<<<<<<< HEAD
        try {
            $process = Start-Process -FilePath "cmd.exe" `
                -ArgumentList "/c", "npm", "run", "dev" `
                -WorkingDirectory $mfePath `
                -PassThru `
                -WindowStyle Hidden
            
            Write-Log "[DEBUG] Processo MFE $mfeName iniciado com PID: $($process.Id)" "Gray"
            $ActiveMFEs["$($Frontend.Name)-$mfeName"] = $process
            
            # Aguarda mais tempo para não sobrecarregar memória
            Start-Sleep -Seconds 5
        } catch {
            Write-Log "ERRO ao iniciar MFE $mfeName: $_" "Red"
            return $false
        }
=======
        
        # Angular usa 'start', React/Vue usam 'dev'
        $scriptName = if ($Frontend.Name -match "angular") { "start" } else { "dev" }
        
        $process = Start-Process -FilePath "npm.cmd" `
            -ArgumentList "run", $scriptName `
            -WorkingDirectory $mfePath `
            -PassThru `
            -WindowStyle Hidden
        
        if ($process -and $process.Id) {
            $ActiveMFEs["$($Frontend.Name)-$mfeName"] = $process
        }
        Start-Sleep -Seconds 3
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7
    }
    
    # Aguarda todos os MFEs ficarem prontos
    Write-Log "Aguardando MFEs ficarem prontos..." "Gray"
    $allReady = $false
    $attempts = 0
    
    # Angular precisa de mais tempo (80 tentativas = ~4 minutos)
    $maxAttempts = if ($Frontend.Name -match "angular") { 80 } else { 40 }
    
    while ($attempts -lt $maxAttempts -and -not $allReady) {
        $allReady = $true
        
        foreach ($mfe in $Frontend.MFEs) {
            try {
<<<<<<< HEAD
                $null = Invoke-WebRequest -Uri "http://localhost:$($mfe.Port)" `
                    -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
                Write-Log "[DEBUG] MFE porta $($mfe.Port) respondendo" "Gray"
=======
                # Tenta acessar a raiz ou remoteEntry.js para Angular
                $uri = "http://localhost:$($mfe.Port)"
                $response = Invoke-WebRequest -Uri $uri `
                    -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7
            } catch {
                Write-Log "[DEBUG] MFE porta $($mfe.Port) ainda nao pronto (tentativa $($attempts+1)/40)" "Gray"
                $allReady = $false
                break
            }
        }
        
        if (-not $allReady) {
            $attempts++
            Start-Sleep -Seconds 3
        }
    }
    
    if (-not $allReady) {
        Write-Log "ERRO: Timeout aguardando MFEs apos $attempts tentativas" "Red"
        Write-Log "[DEBUG] MFEs que falharam:" "Red"
        foreach ($mfe in $Frontend.MFEs) {
            try {
                $null = Invoke-WebRequest -Uri "http://localhost:$($mfe.Port)" `
                    -UseBasicParsing -TimeoutSec 1 -ErrorAction Stop
                Write-Log "[DEBUG]   Porta $($mfe.Port): OK" "Yellow"
            } catch {
                Write-Log "[DEBUG]   Porta $($mfe.Port): FALHOU - $_" "Red"
            }
        }
        return $false
    }
    
    Write-Log "Todos os MFEs prontos" "Green"
    return $true
}

function Stop-MicroFrontends {
    param($Frontend)
    
    if (-not $Frontend.HasMFEs) {
        return
    }
    
    Write-Log "Parando micro-frontends remotos para $($Frontend.Name)..." "Gray"
    
    foreach ($mfe in $Frontend.MFEs) {
        $mfeName = Split-Path $mfe.Path -Leaf
        $key = "$($Frontend.Name)-$mfeName"
        
        if ($ActiveMFEs.ContainsKey($key)) {
            try {
                $proc = $ActiveMFEs[$key]
<<<<<<< HEAD
                Write-Log "[DEBUG] Parando MFE $mfeName (PID: $($proc.Id))" "Gray"
                
                Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
                
                # Mata processos filhos
                Get-Process | Where-Object { $_.Parent.Id -eq $proc.Id } | ForEach-Object {
                    Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
                }
                
=======
                if ($proc -and $proc.Id) {
                    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
                }
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7
                $ActiveMFEs.Remove($key)
            } catch {}
        }
        
        # Limpa porta para garantir
        Write-Log "[DEBUG] Limpando porta $($mfe.Port)" "Gray"
        Stop-ProcessOnPort -Port $mfe.Port
    }
    
    Start-Sleep -Seconds 3
    
    # Força coleta de lixo para liberar memória
    [System.GC]::Collect()
    [System.GC]::WaitForPendingFinalizers()
    
    Write-Log "[DEBUG] MFEs parados para $($Frontend.Name)" "Gray"
}

function Test-Frontend {
    param($Frontend, $CycleNumber)
    
    Write-Log "========================================" "Cyan"
    Write-Log "Testando: $($Frontend.Name) (Ciclo $CycleNumber)" "Cyan"
    Write-Log "========================================" "Cyan"
    Write-Log "[DEBUG] Frontend: $($Frontend.Name), HasMFEs: $($Frontend.HasMFEs), Port: $($Frontend.Port)" "Gray"
    
    # Inicia MFEs se necessario
    if ($Frontend.HasMFEs) {
        Write-Log "[DEBUG] Iniciando MFEs para $($Frontend.Name)..." "Gray"
        $mfesReady = Start-MicroFrontends -Frontend $Frontend
        if (-not $mfesReady) {
            Write-Log "ERRO: Falha ao iniciar MFEs para $($Frontend.Name)" "Red"
            Stop-MicroFrontends -Frontend $Frontend
            return $false
        }
        Write-Log "[DEBUG] MFEs iniciados com sucesso para $($Frontend.Name)" "Green"
    }
    
    $frontendPath = Join-Path $RootPath $Frontend.Path
    
    if (-not (Test-Path $frontendPath)) {
        Write-Log "ERRO: Caminho nao encontrado: $frontendPath" "Red"
        Stop-MicroFrontends -Frontend $Frontend
        return $false
    }
    
    # Verifica node_modules
    Write-Log "[DEBUG] Verificando node_modules em $frontendPath" "Gray"
    Push-Location $frontendPath
    if (-not (Test-Path "node_modules")) {
<<<<<<< HEAD
        Write-Log "Instalando dependencias para $($Frontend.Name)..." "Yellow"
        try {
            npm install --silent 2>&1 | Out-Null
            Write-Log "[DEBUG] npm install concluido para $($Frontend.Name)" "Gray"
        } catch {
            Write-Log "ERRO ao instalar dependencias: $_" "Red"
            Pop-Location
            Stop-MicroFrontends -Frontend $Frontend
            return $false
        }
    } else {
        Write-Log "[DEBUG] node_modules ja existe para $($Frontend.Name)" "Gray"
    }
    
    # Limpa porta se necessário
    if (-not (Test-PortAvailable -Port $Frontend.Port)) {
        Write-Log "[DEBUG] Porta $($Frontend.Port) ocupada - limpando..." "Yellow"
        Stop-ProcessOnPort -Port $Frontend.Port
        Start-Sleep -Seconds 2
=======
        Write-Log "Instalando dependencias..." "Yellow"
        npm.cmd install --silent 2>&1 | Out-Null
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7
    }
    
    # Inicia frontend
    Write-Log "Iniciando servidor shell (porta $($Frontend.Port))..." "Gray"
<<<<<<< HEAD
    try {
        $process = Start-Process -FilePath "cmd.exe" `
            -ArgumentList "/c", "npm", "run", "dev" `
            -WorkingDirectory $frontendPath `
            -PassThru `
            -WindowStyle Hidden
        
        Write-Log "[DEBUG] Processo shell iniciado com PID: $($process.Id)" "Gray"
        $ActiveProcesses[$Frontend.Name] = $process
        Pop-Location
    } catch {
        Write-Log "ERRO ao iniciar servidor shell: $_" "Red"
        Pop-Location
        Stop-MicroFrontends -Frontend $Frontend
        return $false
    }
=======
    
    # Angular usa 'start', React/Vue usam 'dev'
    $scriptName = if ($Frontend.Name -match "angular") { "start" } else { "dev" }
    
    $process = Start-Process -FilePath "npm.cmd" `
        -ArgumentList "run", $scriptName `
        -WorkingDirectory $frontendPath `
        -PassThru `
        -WindowStyle Hidden
    
    if ($process -and $process.Id) {
        $ActiveProcesses[$Frontend.Name] = $process
    }
    Pop-Location
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7
    
    # Aguarda servidor
    Write-Log "[DEBUG] Aguardando servidor shell na porta $($Frontend.Port)..." "Gray"
    $ready = $false
    $attempts = 0
    while ($attempts -lt 30 -and -not $ready) {
        try {
            $null = Invoke-WebRequest -Uri "http://localhost:$($Frontend.Port)" `
                -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
            $ready = $true
            Write-Log "[DEBUG] Servidor shell respondendo na porta $($Frontend.Port)" "Gray"
        } catch {
            $attempts++
            if ($attempts % 5 -eq 0) {
                Write-Log "[DEBUG] Tentativa $attempts/30 - ainda aguardando servidor shell..." "Gray"
            }
            Start-Sleep -Seconds 2
        }
    }
    
    if (-not $ready) {
        Write-Log "ERRO: Timeout aguardando servidor shell apos $attempts tentativas" "Red"
        Write-Log "[DEBUG] Porta $($Frontend.Port) nao respondeu" "Red"
        Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
        $ActiveProcesses.Remove($Frontend.Name)
        Stop-MicroFrontends -Frontend $Frontend
        return $false
    }
    
    Write-Log "Servidor shell pronto" "Green"
    
    # Aguarda estabilizar e libera memória
    Start-Sleep -Seconds 5
    [System.GC]::Collect()
    
    # Executa Cypress
    Write-Log "Executando testes Cypress para $($Frontend.Name)..." "Gray"
    Write-Log "[DEBUG] Spec: cypress/e2e/$($Frontend.CypressSpec).cy.ts" "Gray"
    Write-Log "[DEBUG] BaseUrl: http://localhost:$($Frontend.Port)" "Gray"
    
    Push-Location $ExperimentPath
    try {
        $env:CYPRESS_baseUrl = "http://localhost:$($Frontend.Port)"
        
<<<<<<< HEAD
        $cypressOutput = npx cypress run `
=======
        npx.cmd cypress run `
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7
            --spec "cypress/e2e/$($Frontend.CypressSpec).cy.ts" `
            --browser chrome `
            --headless `
            --config video=false 2>&1
        
        Write-Log "Testes Cypress concluidos" "Green"
        
    } catch {
        Write-Log "AVISO: Erro nos testes Cypress: $_" "Yellow"
        Write-Log "[DEBUG] Output do Cypress: $cypressOutput" "Yellow"
    }
    Pop-Location
    
    # Para frontend
    Write-Log "Parando servidor shell..." "Gray"
<<<<<<< HEAD
    Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
    
    # Mata processos filhos do shell
    Get-Process | Where-Object { $_.Parent.Id -eq $process.Id } | ForEach-Object {
        Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
    }
    
    $ActiveProcesses.Remove($Frontend.Name)
=======
    if ($process -and $process.Id) {
        Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
    }
    if ($ActiveProcesses.ContainsKey($Frontend.Name)) {
        $ActiveProcesses.Remove($Frontend.Name)
    }
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7
    
    # Limpa porta do shell
    Write-Log "[DEBUG] Limpando porta $($Frontend.Port) do shell" "Gray"
    Stop-ProcessOnPort -Port $Frontend.Port
    
    # Para MFEs
    Stop-MicroFrontends -Frontend $Frontend
    
    # Delay maior para garantir limpeza completa e liberar memória
    Write-Log "[DEBUG] Aguardando limpeza completa e liberando memória..." "Gray"
    Start-Sleep -Seconds 8
    
    # Força liberação de memória
    [System.GC]::Collect()
    [System.GC]::WaitForPendingFinalizers()
    [System.GC]::Collect()
    
    Write-Log "[DEBUG] Frontend $($Frontend.Name) completamente parado" "Green"
    return $true
}

# Banner
Clear-Host
Write-Host ""
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "COLETA EXPERIMENTAL - DIA $Day" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "Duracao: $Hours horas" -ForegroundColor White
$frontendCount = $Frontends.Count
Write-Host "Frontends: $frontendCount" -ForegroundColor White
if ($SkipAngular) {
    Write-Host "  -> Monolito Vue, MFE Vue, MFE React" -ForegroundColor Cyan
    Write-Host "  -> Angular: PULADO" -ForegroundColor Yellow
} else {
    Write-Host "  -> Monolito Vue, MFE Vue, MFE React, MFE Angular" -ForegroundColor Cyan
}
Write-Host "Inicio: $(Get-Date -Format 'HH:mm:ss')" -ForegroundColor White
Write-Host ""

# Cria diretorio
if (-not (Test-Path $DataPath)) {
    New-Item -Path $DataPath -ItemType Directory -Force | Out-Null
}

Write-Host "CHECKLIST:" -ForegroundColor Yellow
Write-Host "[ ] Backend rodando? (.\backend\run-all-services.ps1)" -ForegroundColor Yellow
Write-Host "[ ] SQL Server rodando?" -ForegroundColor Yellow
Write-Host "[ ] Sem outros processos pesados?" -ForegroundColor Yellow
Write-Host ""

$confirm = Read-Host "Tudo pronto? (s/n)"
if ($confirm -ne "s" -and $confirm -ne "S") {
    Write-Host "Abortado pelo usuario" -ForegroundColor Red
    exit 1
}

# Limpa todas as portas que serão usadas
Write-Log "========================================" "Yellow"
Write-Log "Limpando portas antes de iniciar..." "Yellow"
Write-Log "========================================" "Yellow"

$allPorts = @(3000, 3001, 3002, 3003, 4000, 4001, 4002, 4003, 5000, 5001, 5002, 5003)
foreach ($port in $allPorts) {
    Stop-ProcessOnPort -Port $port
}
Write-Log "Portas limpas" "Green"
Start-Sleep -Seconds 2

# Inicia Metrics Collector
Write-Log "========================================" "Cyan"
Write-Log "Iniciando Metrics Collector" "Cyan"
Write-Log "========================================" "Cyan"

Push-Location $ScriptsPath
if (-not (Test-Path "node_modules")) {
    npm install --silent 2>&1 | Out-Null
}

$env:DAY = $Day
$collectorProcess = Start-Process -FilePath "node" `
    -ArgumentList "metrics-collector.mjs" `
    -WorkingDirectory $ScriptsPath `
    -PassThru `
    -WindowStyle Hidden

$ActiveProcesses["collector"] = $collectorProcess
Pop-Location

Start-Sleep -Seconds 3

Write-Log "[DEBUG] Verificando Metrics Collector em http://localhost:5000/health" "Gray"
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/health" -UseBasicParsing -TimeoutSec 5
    Write-Log "Metrics Collector ativo (Status: $($response.StatusCode))" "Green"
} catch {
    Write-Log "ERRO: Metrics Collector falhou: $_" "Red"
    Write-Log "[DEBUG] Collector PID: $($collectorProcess.Id)" "Red"
    Stop-AllProcesses
    exit 1
}

# Loop principal
$startTime = Get-Date
$endTime = $startTime.AddHours($Hours)
$cycle = 1

Write-Host ""
Write-Host "Coleta iniciada. Previsao de termino: $($endTime.ToString('HH:mm:ss'))" -ForegroundColor Cyan
Write-Host "Voce pode minimizar esta janela e usar o computador normalmente." -ForegroundColor Green
Write-Host ""

Write-Log "========================================" "Magenta"
Write-Log "COLETA INICIADA - DIA $Day" "Magenta"
Write-Log "Duracao: $Hours horas" "Magenta"
Write-Log "Termino previsto: $($endTime.ToString('HH:mm:ss'))" "Magenta"
Write-Log "========================================" "Magenta"

while ((Get-Date) -lt $endTime) {
    $currentTime = Get-Date
    $remainingTime = $endTime - $currentTime
    $remainingHours = [math]::Floor($remainingTime.TotalHours)
    $remainingMinutes = [math]::Floor($remainingTime.TotalMinutes % 60)
    
    Write-Host ""
    Write-Log "========================================" "Cyan"
    Write-Log "CICLO $cycle" "Cyan"
    Write-Log "Hora: $(Get-Date -Format 'HH:mm:ss')" "Cyan"
    Write-Log "Tempo restante: ${remainingHours}h ${remainingMinutes}m" "Cyan"
    Write-Log "========================================" "Cyan"
    
    # Medir builds (apenas no primeiro ciclo de cada dia)
    # ORDEM CORRETA: MFEs remotos primeiro, depois Shell
    if ($cycle -eq 1) {
        Write-Log "========================================" "Yellow"
        Write-Log "Medindo builds (ordem: MFEs -> Shell)" "Yellow"
        Write-Log "========================================" "Yellow"
        Write-Host ""
        
        try {
            # 1. Monolito Vue (sem dependencias)
            Write-Log "1/10: Monolito Vue..." "Cyan"
            & "$ScriptsPath\measure-build.ps1" -Day $Day -Frontend "monolith-vue"
            Start-Sleep -Seconds 2
            
            # 2. MFE Vue - MFEs remotos primeiro
            Write-Log "2/10: MFE Vue Accounts..." "Cyan"
            & "$ScriptsPath\measure-build.ps1" -Day $Day -Frontend "mfe-vue-accounts"
            Start-Sleep -Seconds 1
            
            Write-Log "3/10: MFE Vue Transactions..." "Cyan"
            & "$ScriptsPath\measure-build.ps1" -Day $Day -Frontend "mfe-vue-transactions"
            Start-Sleep -Seconds 1
            
<<<<<<< HEAD
            Write-Log "4/10: MFE Vue Reports..." "Cyan"
            & "$ScriptsPath\measure-build.ps1" -Day $Day -Frontend "mfe-vue-reports"
            Start-Sleep -Seconds 1
=======
            if (-not $SkipAngular) {
                & "$ScriptsPath\measure-build.ps1" -Day $Day -Frontend "mfe-angular-shell"
            }
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7
            
            Write-Log "5/10: MFE Vue Shell (PULADO - usa dev mode)..." "Gray"
            # Shell Vue usa dev mode - build tem problemas com Module Federation types
            Start-Sleep -Seconds 1
            
            # 3. MFE React - MFEs remotos primeiro
            Write-Log "6/10: MFE React Accounts..." "Cyan"
            & "$ScriptsPath\measure-build.ps1" -Day $Day -Frontend "mfe-react-accounts"
            Start-Sleep -Seconds 1
            
            Write-Log "7/10: MFE React Transactions..." "Cyan"
            & "$ScriptsPath\measure-build.ps1" -Day $Day -Frontend "mfe-react-transactions"
            Start-Sleep -Seconds 1
            
            Write-Log "8/10: MFE React Reports..." "Cyan"
            & "$ScriptsPath\measure-build.ps1" -Day $Day -Frontend "mfe-react-reports"
            Start-Sleep -Seconds 1
            
            Write-Log "9/10: MFE React Shell (PULADO - usa dev mode)..." "Gray"
            # Shell React usa dev mode - build tem problemas com Module Federation types
            Start-Sleep -Seconds 1
            
            # 4. MFE Angular - MFEs remotos primeiro
            Write-Log "10/10: MFE Angular Shell (PULADO - usa dev mode)..." "Gray"
            # Shell Angular usa dev mode - build mais complexo com Webpack Module Federation
            Start-Sleep -Seconds 1
            
            Write-Log "Builds concluidos com sucesso!" "Green"
            Write-Host ""
        } catch {
            Write-Log "AVISO: Erro ao medir builds - continuando experimento" "Yellow"
            Write-Host ""
        }
    }
    
    # Testa cada frontend
    foreach ($frontend in $Frontends) {
        Write-Log "[DEBUG] Preparando teste do frontend: $($frontend.Name)" "Gray"
        try {
            $success = Test-Frontend -Frontend $frontend -CycleNumber $cycle
            
            if (-not $success) {
                Write-Log "Frontend $($frontend.Name) falhou - pulando" "Yellow"
            } else {
                Write-Log "[DEBUG] Frontend $($frontend.Name) testado com sucesso" "Green"
            }
        } catch {
            Write-Log "ERRO CRITICO ao testar $($frontend.Name): $_" "Red"
            Write-Log "[DEBUG] Stack trace: $($_.ScriptStackTrace)" "Red"
        }
    }
    
    Write-Log "Ciclo $cycle concluido" "Green"
    
<<<<<<< HEAD
    # Cooldown maior para liberar memória
=======
    # Limpeza agressiva de processos a cada 5 ciclos
    if ($cycle % 5 -eq 0) {
        Write-Log "Limpeza de processos e memoria (ciclo $cycle)..." "Yellow"
        
        # Mata processos órfãos
        Get-Process node, npm, chrome, msedge -ErrorAction SilentlyContinue | 
            Where-Object { $_.StartTime -lt (Get-Date).AddHours(-1) } | 
            Stop-Process -Force -ErrorAction SilentlyContinue
        
        # Força coleta de lixo
        [System.GC]::Collect()
        [System.GC]::WaitForPendingFinalizers()
        [System.GC]::Collect()
        
        Write-Log "Limpeza concluida" "Green"
        Start-Sleep -Seconds 10
    }
    
    # Cooldown
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7
    $currentTime = Get-Date
    if ($currentTime -lt $endTime) {
        Write-Log "Cooldown de 5 minutos para liberar memória..." "Gray"
        
        # Força limpeza de memória
        [System.GC]::Collect()
        [System.GC]::WaitForPendingFinalizers()
        [System.GC]::Collect()
        
        Start-Sleep -Seconds 300
    }
    
    $cycle++
}

# Limpeza
Write-Log "Parando processos..." "Yellow"
Stop-AllProcesses

Remove-Item Env:\DAY -ErrorAction SilentlyContinue

# Relatorio final
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "COLETA CONCLUIDA - DIA $Day" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

$totalTime = (Get-Date) - $startTime
$totalHours = [math]::Floor($totalTime.TotalHours)
$totalMinutes = [math]::Floor($totalTime.TotalMinutes % 60)

Write-Host "Resumo:" -ForegroundColor Cyan
Write-Host "  Ciclos: $($cycle - 1)" -ForegroundColor White
Write-Host "  Frontends testados: $frontendCount" -ForegroundColor White
Write-Host "  Tempo total: ${totalHours}h ${totalMinutes}m" -ForegroundColor White
Write-Host "  Dados em: $DataPath" -ForegroundColor White
Write-Host ""

Write-Log "========================================" "Green"
Write-Log "COLETA CONCLUIDA" "Green"
Write-Log "Ciclos: $($cycle - 1)" "Green"
Write-Log "Tempo: ${totalHours}h ${totalMinutes}m" "Green"
Write-Log "========================================" "Green"

$nextDay = $Day + 1
Write-Host "Proximos passos:" -ForegroundColor Yellow
Write-Host "1. Parar o backend (Ctrl+C)" -ForegroundColor White
if ($SkipAngular -and $Day -lt 7) {
    Write-Host "2. Amanha: .\collect-experiment.ps1 -Day $nextDay -Hours 24 -SkipAngular" -ForegroundColor White
} elseif ($Day -eq 7 -and $SkipAngular) {
    Write-Host "2. Semana 1 CONCLUIDA! Agora instale Node 20 para Angular" -ForegroundColor Cyan
    Write-Host "3. Semana 2: .\collect-experiment.ps1 -Day 8 -Hours 24" -ForegroundColor Cyan
} else {
    Write-Host "2. Amanha: .\collect-experiment.ps1 -Day $nextDay -Hours 24" -ForegroundColor White
}

if ($Day -ge 14) {
    Write-Host "3. EXPERIMENTO COMPLETO! Analisar dados: .\analyze-data.ps1" -ForegroundColor Cyan
}

Write-Host ""
