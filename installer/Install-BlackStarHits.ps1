$ErrorActionPreference = 'Stop'

$repository = 'mulineee21/BlackStar-hits'
$installDirectory = Join-Path $env:LOCALAPPDATA 'BlackStarHits'

function Refresh-Path {
  $machinePath = [Environment]::GetEnvironmentVariable('Path', 'Machine')
  $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
  $env:Path = "$machinePath;$userPath"
}

function Install-WingetPackage {
  param([string]$Id, [string]$Name)

  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
    throw 'No se encontró winget. Instala el Administrador de paquetes de Windows y vuelve a ejecutar este instalador.'
  }

  Write-Host "Instalando $Name..."
  & winget install --id $Id --exact --silent --accept-source-agreements --accept-package-agreements
  if ($LASTEXITCODE -ne 0) {
    throw "No se pudo instalar $Name mediante winget."
  }
  Refresh-Path
}

function ConvertTo-DotEnvValue {
  param([string]$Value)

  $escaped = $Value.Replace('\', '\\').Replace('"', '\"').Replace("`r", '').Replace("`n", '\n')
  return "`"$escaped`""
}

function Convert-SecureStringToPlainText {
  param([System.Security.SecureString]$Value)

  $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Value)
  try {
    return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
  } finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
  }
}

function Get-AvailablePort {
  param([int]$PreferredPort)

  for ($port = $PreferredPort; $port -lt 3100; $port++) {
    $listener = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    if (-not $listener) {
      return $port
    }
  }
  throw 'No hay puertos libres disponibles entre 3000 y 3099.'
}

function Create-LocalAdminEnvironment {
  $environmentFile = Join-Path $installDirectory '.env'
  if (Test-Path -LiteralPath $environmentFile) {
    return
  }

  $adminUsername = Read-Host 'Elige el usuario para entrar al panel admin'
  if ($adminUsername -notmatch '^[A-Za-z0-9._-]{3,32}$') {
    throw 'El usuario debe tener entre 3 y 32 caracteres: letras, números, punto, guion o guion bajo.'
  }

  do {
    $securePassword = Read-Host 'Elige una contraseña de al menos 12 caracteres' -AsSecureString
    $adminPassword = Convert-SecureStringToPlainText $securePassword
    if ($adminPassword.Length -lt 12) {
      Write-Warning 'La contraseña debe tener al menos 12 caracteres.'
    }
  } while ($adminPassword.Length -lt 12)

  do {
    $confirmation = Read-Host 'Confirma la contraseña' -AsSecureString
    $confirmedPassword = Convert-SecureStringToPlainText $confirmation
    if ($confirmedPassword -cne $adminPassword) {
      Write-Warning 'Las contraseñas no coinciden.'
    }
  } while ($confirmedPassword -cne $adminPassword)
  $confirmedPassword = $null

  $secretBytes = New-Object byte[] 48
  $randomGenerator = [Security.Cryptography.RandomNumberGenerator]::Create()
  try {
    $randomGenerator.GetBytes($secretBytes)
  } finally {
    $randomGenerator.Dispose()
  }
  $sessionSecret = [Convert]::ToBase64String($secretBytes).Replace('+', '-').Replace('/', '_').TrimEnd('=')
  [Array]::Clear($secretBytes, 0, $secretBytes.Length)

  $contents = @(
    "ADMIN_USERNAME=$(ConvertTo-DotEnvValue $adminUsername)"
    "ADMIN_PASSWORD=$(ConvertTo-DotEnvValue $adminPassword)"
    "SESSION_SECRET=$(ConvertTo-DotEnvValue $sessionSecret)"
    'PORT=3000'
  ) -join "`n"
  [System.IO.File]::WriteAllText(
    $environmentFile,
    "$contents`n",
    [System.Text.UTF8Encoding]::new($false)
  )
  $adminPassword = $null
}

if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Install-WingetPackage -Id 'OpenJS.NodeJS.LTS' -Name 'Node.js y npm'
}
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Install-WingetPackage -Id 'Git.Git' -Name 'Git for Windows'
}
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  Install-WingetPackage -Id 'GitHub.cli' -Name 'GitHub CLI'
}

if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm -ErrorAction SilentlyContinue)) {
  throw 'Node.js o npm siguen sin estar disponibles. Cierra sesión en Windows, vuelve a entrar y ejecuta el instalador otra vez.'
}

$authStatus = & gh auth status 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Host 'Inicia sesión con la cuenta de GitHub que puede actualizar el repositorio.'
  & gh auth login --hostname github.com --git-protocol https --web
  if ($LASTEXITCODE -ne 0) {
    throw 'No se pudo completar el inicio de sesión de GitHub.'
  }
}
& gh auth setup-git
if ($LASTEXITCODE -ne 0) {
  throw 'No se pudo configurar la autenticación segura de Git.'
}

$null = New-Item -ItemType Directory -Force -Path (Split-Path -Parent $installDirectory)
if (Test-Path -LiteralPath $installDirectory) {
  if (-not (Test-Path -LiteralPath (Join-Path $installDirectory '.git'))) {
    throw "La carpeta $installDirectory existe pero no es una instalación Git. Muévela antes de continuar."
  }
  & git -C $installDirectory pull --ff-only
  if ($LASTEXITCODE -ne 0) {
    throw 'No se pudo actualizar la instalación existente. Conservé sus archivos locales.'
  }
} else {
  & gh repo clone $repository $installDirectory
  if ($LASTEXITCODE -ne 0) {
    throw "No se pudo descargar https://github.com/$repository."
  }
}

$githubUser = (& gh api user --jq '{login: .login, id: .id}' | ConvertFrom-Json)
if (-not $githubUser.login -or -not $githubUser.id) {
  throw 'No se pudo obtener la identidad de GitHub para los commits.'
}
& git -C $installDirectory config user.name $githubUser.login
& git -C $installDirectory config user.email "$($githubUser.id)+$($githubUser.login)@users.noreply.github.com"
if ($LASTEXITCODE -ne 0) {
  throw 'No se pudo configurar el autor de los commits.'
}

Push-Location $installDirectory
try {
  & npm ci --legacy-peer-deps
  if ($LASTEXITCODE -ne 0) {
    throw 'No se pudieron instalar las dependencias de la aplicación.'
  }
} finally {
  Pop-Location
}

Create-LocalAdminEnvironment
$environmentFile = Join-Path $installDirectory '.env'
$environmentContents = [System.IO.File]::ReadAllText($environmentFile)
$configuredPort = 3000
if ($environmentContents -match '(?m)^PORT=(\d+)\s*$') {
  $configuredPort = [int]$Matches[1]
}
$port = Get-AvailablePort -PreferredPort $configuredPort
if ($port -ne $configuredPort) {
  if ($environmentContents -match '(?m)^PORT=\d+\s*$') {
    $environmentContents = [regex]::Replace($environmentContents, '(?m)^PORT=\d+\s*$', "PORT=$port")
  } else {
    $environmentContents = $environmentContents.TrimEnd() + "`nPORT=$port`n"
  }
  [System.IO.File]::WriteAllText(
    $environmentFile,
    $environmentContents,
    [System.Text.UTF8Encoding]::new($false)
  )
}
$appUrl = "http://127.0.0.1:$port"

$startScript = Join-Path $installDirectory 'installer\Start-BlackStarHits.ps1'
$powerShellExecutable = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$iconCandidates = @(
  (Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'),
  (Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe'),
  (Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe'),
  (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe')
)
$appIcon = $iconCandidates | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
$desktop = [Environment]::GetFolderPath('Desktop')
$shortcutPath = Join-Path $desktop 'Black Star Hits.lnk'
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $powerShellExecutable
$shortcut.Arguments = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$startScript`""
$shortcut.WorkingDirectory = $installDirectory
$shortcut.Description = 'Abre Black Star Hits como una aplicación local'
if ($appIcon) {
  $shortcut.IconLocation = "$appIcon,0"
} else {
  $shortcut.IconLocation = "$env:SystemRoot\System32\shell32.dll,220"
}
$shortcut.Save()

Start-Process `
  -FilePath $powerShellExecutable `
  -ArgumentList @('-NoProfile', '-WindowStyle', 'Hidden', '-ExecutionPolicy', 'Bypass', '-File', "`"$startScript`"") `
  -WorkingDirectory $installDirectory `
  -WindowStyle Hidden
$serverReady = $false
for ($attempt = 0; $attempt -lt 60; $attempt++) {
  try {
    $null = Invoke-WebRequest -Uri "$appUrl/api/admin/session" -UseBasicParsing -TimeoutSec 2
    $serverReady = $true
    break
  } catch {
    Start-Sleep -Seconds 1
  }
}
if (-not $serverReady) {
  throw 'La aplicación no arrancó a tiempo. Revisa la ventana del servidor.'
}

Write-Host "Instalación completada. Acceso directo creado en el escritorio: $shortcutPath"
Write-Host "Panel local: $appUrl/admin"
Write-Host 'El acceso directo abre el panel en una ventana de aplicación y sincroniza los cambios con GitHub.'
