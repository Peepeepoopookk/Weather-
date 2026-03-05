$lockPath = Join-Path $PSScriptRoot "..\.next\dev\lock"

if (Test-Path $lockPath) {
    write-host "Stale dev lock found. Clearing..." -ForegroundColor Yellow
    Remove-Item $lockPath -Force
    write-host "Successfully cleared stale Next.js dev lock." -ForegroundColor Green
} else {
    write-host "No stale dev lock found. Proceeding..." -ForegroundColor Gray
}
