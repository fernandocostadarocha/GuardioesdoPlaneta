param(
    [ValidateSet('dev','build','test','itch')]
    [string]$Task = 'dev'
)

$ErrorActionPreference = 'Stop'
$Source = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$Work = Join-Path $env:LOCALAPPDATA 'GuardioesDoPlaneta\GameBuild'
if ($Source -eq $Work) { throw 'Execute este script na pasta de origem.' }
New-Item -ItemType Directory -Path $Work -Force | Out-Null

# Copy source without putting dependencies or generated builds in OneDrive.
& robocopy $Source $Work /E /R:1 /W:1 /XD node_modules build dist release .git .gradle DerivedData Pods /XF *.log local.properties /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { throw "Falha ao copiar fontes: robocopy $LASTEXITCODE" }
Push-Location $Work
try {
    $Hash = (Get-FileHash package-lock.json -Algorithm SHA256).Hash
    $Marker = Join-Path $Work '.dependency-hash'
    $Previous = if (Test-Path $Marker) { Get-Content $Marker -Raw } else { '' }
    if (!(Test-Path 'node_modules') -or $Previous.Trim() -ne $Hash) {
        & npm.cmd ci
        if ($LASTEXITCODE -ne 0) { throw 'Falha ao instalar dependências locais.' }
        Set-Content -Path $Marker -Value $Hash -NoNewline
    }
    & npm.cmd run $Task
    if ($LASTEXITCODE -ne 0) { throw "Falha na tarefa $Task." }
} finally {
    Pop-Location
}
