# Run the Fraud Guard FastAPI backend
# Run from fraud-guard/ root:  .\scripts\run_backend.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

Set-Location $root
& "$root\.venv\Scripts\uvicorn" app.main:app --reload --host 0.0.0.0 --port 8000 --app-dir "$root\backend"
