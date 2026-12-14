[CmdletBinding()]
param([Parameter(Mandatory)][string]$OutputDirectory)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$files = @{
    'README.md' = 'WINDOWS-PORTABLE.md'
}
foreach ($file in @(
    'DSH Harness PS.cmd', 'DSH-Harness-PS.ps1', 'DSH Harness.cmd', 'DSH-Client.ps1',
    'start-dsh-server.ps1', 'dsh-launcher.js', 'dsh-boot-mode.ps1', 'dsh-browser-auth.ps1',
    'dsh-clean-reclaim.ps1', 'dsh-credential-manager.ps1', 'dsh-credential-preflight.ps1',
    'dsh-health.ps1', 'dsh-process-identity.ps1', 'dsh-readiness.ps1', 'dsh-reconnect.ps1',
    'dsh-restart-budget.ps1', 'dsh-event-notify.mjs', 'DeepSeek Whale.ico', 'whale-512.png',
    'Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.Wpf.dll', 'WebView2Loader.dll',
    'LICENSE', 'THIRD_PARTY_NOTICES.md', 'licenses/Microsoft.Web.WebView2-LICENSE.txt',
    'licenses/Microsoft.Web.WebView2-NOTICE.txt', 'licenses/DeepSeek-Web-Frontend-LICENSE.txt'
)) {
    $files[$file] = $file
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
$destination = New-Item -Path $OutputDirectory -ItemType Directory -Force
$archiveName = 'DSH-Harness-Desktop-windows-x64.zip'
$archivePath = Join-Path $destination.FullName $archiveName
$checksumPath = "$archivePath.sha256"
$temporaryPath = Join-Path $destination.FullName ('.' + [guid]::NewGuid().ToString('N') + '.zip')

try {
    $archive = [System.IO.Compression.ZipFile]::Open($temporaryPath, 'Create')
    try {
        foreach ($name in ($files.Keys | Sort-Object)) {
            $entry = $archive.CreateEntry($name, [System.IO.Compression.CompressionLevel]::Optimal)
            $entry.LastWriteTime = [DateTimeOffset]'2000-01-01T00:00:00Z'
            $source = [System.IO.File]::OpenRead((Join-Path $root $files[$name]))
            try {
                $stream = $entry.Open()
                try { $source.CopyTo($stream) } finally { $stream.Dispose() }
            } finally {
                $source.Dispose()
            }
        }
    } finally {
        $archive.Dispose()
    }

    $hash = (Get-FileHash -LiteralPath $temporaryPath -Algorithm SHA256).Hash.ToLowerInvariant()
    Move-Item -LiteralPath $temporaryPath -Destination $archivePath -Force
    [System.IO.File]::WriteAllText($checksumPath, "$hash  $archiveName`n", [System.Text.Encoding]::ASCII)
    Write-Host "Created $archivePath"
    Write-Host "Created $checksumPath"
} finally {
    if (Test-Path -LiteralPath $temporaryPath) { Remove-Item -LiteralPath $temporaryPath -Force }
}
