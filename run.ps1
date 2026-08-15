# OrbitGuard one-click launcher
# Run this from inside the "craftndcode" folder (the one containing
# orbitguard-backend and orbitguard-frontend).

Write-Host "Starting backend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\orbitguard-backend'; mvn spring-boot:run"

Write-Host "Waiting 25s for backend to boot..." -ForegroundColor Yellow
Start-Sleep -Seconds 25

Write-Host "Loading mock demo data..." -ForegroundColor Cyan
try {
    Invoke-RestMethod -Uri "http://localhost:8080/api/ingest/mock" -Method Post | Out-Null
    Write-Host "Mock data loaded." -ForegroundColor Green
} catch {
    Write-Host "Could not reach backend yet - if this fails, wait a bit and run manually:" -ForegroundColor Red
    Write-Host '  Invoke-RestMethod -Uri "http://localhost:8080/api/ingest/mock" -Method Post'
}

try {
    Invoke-RestMethod -Uri "http://localhost:8080/api/screen" -Method Post | Out-Null
    Write-Host "Screening run complete." -ForegroundColor Green
} catch {
    Write-Host "Screening call failed - check the backend window for errors." -ForegroundColor Red
}

Write-Host "Starting frontend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\orbitguard-frontend'; npm run dev"

Start-Sleep -Seconds 5
Write-Host "Opening browser..." -ForegroundColor Cyan
Start-Process "http://localhost:5173"

Write-Host ""
Write-Host "Done. Two PowerShell windows are running your backend and frontend - leave them open." -ForegroundColor Green
Write-Host "Backend:  http://localhost:8080/api/objects" -ForegroundColor Gray
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Gray
