# Starts CampusFix on this computer: database, server and website, then opens the browser.
#   .\start-demo.ps1          start with the data as it is
#   .\start-demo.ps1 -Fresh   first wipe the local database and load new demo data
#   .\start-demo.ps1 -Stop    stop the server, the website and the database (the data stays)
# The server and the website run without a window; what they print goes to server.log and website.log.
param([switch]$Fresh, [switch]$Stop)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$list = "$root\demo-processes.local" # what this script started, so -Stop ends only that

function Invoke-Step($Text, [scriptblock]$Command) {
    Write-Host $Text
    & $Command
    if ($LASTEXITCODE -ne 0) { throw "This step failed: $Text" }
}

function Test-Port($Port) {
    [bool](Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)
}

function Start-Hidden($Folder, $Command, $Log) {
    $process = Start-Process cmd -ArgumentList "/c $Command > `"$root\$Log`" 2>&1" -WorkingDirectory "$root\$Folder" -WindowStyle Hidden -PassThru
    Add-Content $list "$($process.Id) $($process.StartTime.Ticks)"
}

function Stop-Started {
    if (-not (Test-Path $list)) { return }
    foreach ($line in Get-Content $list) {
        $id, $ticks = $line -split ' '
        $process = Get-Process -Id $id -ErrorAction SilentlyContinue
        # Windows reuses numbers, so the start time must match too.
        if ($process -and "$($process.StartTime.Ticks)" -eq $ticks) { taskkill /PID $id /T /F | Out-Null }
    }
    Remove-Item $list
}

if ($Stop) {
    Stop-Started
    docker compose -f "$root\docker-compose.yml" stop
    Write-Host 'CampusFix is stopped.'
    exit
}

# A running server locks files that loading fresh data has to replace.
if ($Fresh) { Stop-Started }

Invoke-Step 'Starting the database (Docker Desktop must be running)...' {
    docker compose -f "$root\docker-compose.yml" up -d --wait
}
Push-Location "$root\server"
try {
    if ($Fresh) { Invoke-Step 'Loading fresh demo data...' { npm run db:reset } }
    else { Invoke-Step 'Checking the database collections...' { npx prisma db push --skip-generate } }
}
finally { Pop-Location }

if (-not (Test-Port 4000)) { Start-Hidden 'server' 'npm start' 'server.log' }
if (-not (Test-Port 5173)) { Start-Hidden 'client' 'npm run build && npm run preview -- --port 5173 --strictPort' 'website.log' }

Write-Host 'Waiting for the website...'
for ($i = 0; $i -lt 60; $i++) {
    if ((Test-Port 4000) -and (Test-Port 5173)) { break }
    Start-Sleep -Seconds 1
}
if (-not ((Test-Port 4000) -and (Test-Port 5173))) { throw 'The server or website did not start. Look in server.log and website.log.' }
Start-Process 'http://localhost:5173'
Write-Host 'Ready: http://localhost:5173 (you can close this window)'
