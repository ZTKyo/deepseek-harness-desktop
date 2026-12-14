$ErrorActionPreference = 'Stop'
. (Join-Path (Split-Path -Parent $PSScriptRoot) 'dsh-browser-auth.ps1')

$port = 33123
$expected = 'http://127.0.0.1:33123/?token=sample-launch_value'
foreach ($url in @($expected, '  http://localhost:33123/?token=sample-launch_value  ')) {
    if ((ConvertTo-DshDesktopLaunchUrl -Text $url -Port $port) -cne $expected) {
        throw 'The desktop rejected or changed a valid local launch link.'
    }
}

$invalid = @(
    '',
    'http://localhost:3080/?token=sample',
    'http://192.0.2.10:33123/?token=sample',
    'http://localhost.example:33123/?token=sample',
    'http://localhost@localhost:33123/?token=sample',
    'http://localhost:33123/connect?token=sample',
    'http://localhost:33123/?token=',
    'http://localhost:33123/?token=sample&token=other',
    'http://localhost:33123/?token=sample#fragment'
)
for ($i = 0; $i -lt $invalid.Count; $i++) {
    if (ConvertTo-DshDesktopLaunchUrl -Text $invalid[$i] -Port $port) {
        throw "The desktop accepted invalid launch link case $i."
    }
}

foreach ($status in @(200, 401, 403, 503)) {
    $expectedNavigable = $status -in @(200, 401)
    if ((Test-DshDesktopHttp @{ State = 'matched'; HttpStatus = $status }) -ne $expectedNavigable) {
        throw "The desktop classified HTTP $status incorrectly."
    }
}
if (Test-DshDesktopHttp @{ State = 'refused'; HttpStatus = $null }) {
    throw 'The desktop classified a refused connection as navigable.'
}

Write-Host 'PASS: desktop launch URL and HTTP probe (16 cases).'
