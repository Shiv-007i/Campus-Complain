# Starts CampusFix on this computer: database, server and website, then opens the browser.
#   .\start-demo.ps1          start with the data as it is
#   .\start-demo.ps1 -Fresh   first wipe the local database and load new demo data
param([switch]$Fresh)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot

function Invoke-Step($Text, [scriptblock]$Command) {
    Write-Host $Text
    & $Command
    if ($LASTEXITCODE -ne 0) { throw "This step failed: $Text" }
}

function Test-Port($Port) {
    [bool](Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)
}

Invoke-Step 'Starting the database (Docker Desktop must be running)...' {
    docker compose -f "$root\docker-compose.yml" up -d --wait
}
Push-Location "$root\server"
try {
    if ($Fresh) { Invoke-Step 'Loading fresh demo data...' { npm run db:reset } }
    else { Invoke-Step 'Checking the database tables...' { npx prisma migrate deploy } }
}
finally { Pop-Location }

# Each one gets its own window; close the window to stop it.
if (-not (Test-Port 4000)) { Start-Process cmd -ArgumentList '/k npm start' -WorkingDirectory "$root\server" }
if (-not (Test-Port 5173)) { Start-Process cmd -ArgumentList '/k npm run build && npm run preview -- --port 5173 --strictPort' -WorkingDirectory "$root\client" }

Write-Host 'Waiting for the website...'
for ($i = 0; $i -lt 60; $i++) {
    if ((Test-Port 4000) -and (Test-Port 5173)) { break }
    Start-Sleep -Seconds 1
}
if (-not ((Test-Port 4000) -and (Test-Port 5173))) { throw 'The server or website did not start. Look at the two new windows.' }
Start-Process 'http://localhost:5173'
Write-Host 'Ready: http://localhost:5173'
