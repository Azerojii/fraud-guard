# Run the Fraud Guard React dashboard
# Run from fraud-guard/ root:  .\scripts\run_frontend.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location "$root\frontend"
npm run dev
