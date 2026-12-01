$ErrorActionPreference = 'Stop'

$installDirectory = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$environmentFile = Join-Path $installDirectory '.env'
$port = 3000
if (Test-Path -LiteralPath $environmentFile) {
  $environmentContents = [System.IO.File]::ReadAllText($environmentFile)
  if ($environmentContents -match '(?m)^PORT=(\d+)\s*$') {
    $port = [int]$Matches[1]
  }
}
$appUrl = "http://127.0.0.1:$port"
$serverReady = $false

try {
  $null = Invoke-WebRequest -Uri "$appUrl/api/admin/session" -UseBasicParsing -TimeoutSec 2
  $serverReady = $true
} catch {
  $nodeExecutable = (Get-Command node.exe -ErrorAction SilentlyContinue).Source
  if (-not $nodeExecutable) {
    $standardNodePath = Join-Path $env:ProgramFiles 'nodejs\node.exe'
    if (Test-Path -LiteralPath $standardNodePath) {
      $nodeExecutable = $standardNodePath
    }
  }
  if (-not $nodeExecutable) {
    throw 'No se encontró Node.js. Vuelve a ejecutar el instalador.'
  }

  $preflight = Join-Path $installDirectory 'node_modules\tsx\dist\preflight.cjs'
  $loader = Join-Path $installDirectory 'node_modules\tsx\dist\loader.mjs'
  if (-not (Test-Path -LiteralPath $preflight) -or -not (Test-Path -LiteralPath $loader)) {
    throw 'Faltan dependencias. Vuelve a ejecutar el instalador para reparar la aplicación.'
  }

  $loaderUrl = 'file:///' + $loader.Replace('\', '/')
  $arguments = @(
    '--require'
    "`"$preflight`""
    '--import'
    "`"$loaderUrl`""
    'server/index.ts'
  )
  Start-Process `
    -FilePath $nodeExecutable `
    -ArgumentList $arguments `
    -WorkingDirectory $installDirectory `
    -WindowStyle Hidden

  for ($attempt = 0; $attempt -lt 60; $attempt++) {
    try {
      $null = Invoke-WebRequest -Uri "$appUrl/api/admin/session" -UseBasicParsing -TimeoutSec 2
      $serverReady = $true
      break
    } catch {
      Start-Sleep -Seconds 1
    }
  }
}

if (-not $serverReady) {
  throw 'No se pudo iniciar Black Star Hits. Vuelve a ejecutar el instalador o revisa que el puerto local esté libre.'
}

$browserPaths = @(
  (Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'),
  (Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe'),
  (Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe'),
  (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe')
)
$browser = $browserPaths | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if ($browser) {
  Start-Process -FilePath $browser -ArgumentList @("--app=$appUrl/admin")
} else {
  Start-Process $appUrl/admin
}
