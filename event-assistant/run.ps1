Write-Host "Starting Event Assistant Project..." -ForegroundColor Cyan

# Check if .env exists and warn if it's not configured
$envPath = Join-Path $PSScriptRoot "backend\.env"
if (Test-Path $envPath) {
    $envContent = Get-Content $envPath
    if ($envContent -match "your_openai_api_key_here") {
        Write-Host "WARNING: OpenAI API Key not configured in backend\.env" -ForegroundColor Red
        Write-Host "         Please update OPENAI_API_KEY in event-assistant\backend\.env before using the app." -ForegroundColor Red
    }
}

# 1. Start Backend
Write-Host "Launching Backend (FastAPI) at http://localhost:8000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; .\venv\Scripts\activate; uvicorn main:app --reload" -WorkingDirectory "$PSScriptRoot"

# Small delay to let the backend start first
Start-Sleep -Seconds 2

# 2. Start Frontend
Write-Host "Launching Frontend (Vite) at http://localhost:5173..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev" -WorkingDirectory "$PSScriptRoot"

Write-Host ""
Write-Host "--------------------------------------------------" -ForegroundColor Cyan
Write-Host " Both services are launching in separate windows. " -ForegroundColor Yellow
Write-Host "--------------------------------------------------" -ForegroundColor Cyan
Write-Host "  Backend API docs : http://localhost:8000/docs"
Write-Host "  Frontend         : http://localhost:5173"
Write-Host "--------------------------------------------------" -ForegroundColor Cyan
