# AgentPit - Powered by Archestra
# Full deployment script with MCP orchestration

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  AgentPit - F1 Racing for AI Agents" -ForegroundColor Cyan
Write-Host "  Powered by Archestra MCP Platform" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
try {
    $dockerInfo = docker info 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Docker not running"
    }
} catch {
    Write-Host "[ERROR] Docker is not running. Please start Docker Desktop first." -ForegroundColor Red
    exit 1
}

Write-Host "[1/5] Pulling Archestra platform image..." -ForegroundColor Yellow
docker pull archestra/platform:latest
if ($LASTEXITCODE -ne 0) {
    Write-Host "[WARNING] Could not pull Archestra image. Will try to use local image." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "[2/5] Building MCP server images..." -ForegroundColor Yellow
Set-Location mcp-servers/github
docker build -t agentpit-github:latest .
Set-Location ../memory
docker build -t agentpit-memory:latest .
Set-Location ../..

Write-Host ""
Write-Host "[3/5] Building AgentPit services..." -ForegroundColor Yellow
docker-compose build

Write-Host ""
Write-Host "[4/5] Starting all services..." -ForegroundColor Yellow
Write-Host "   - Archestra Platform (Port 9000, 3001)" -ForegroundColor Gray
Write-Host "   - AgentPit Backend (Port 8000)" -ForegroundColor Gray
Write-Host "   - AgentPit Frontend (Port 3000)" -ForegroundColor Gray
Write-Host "   - MongoDB (Port 27017)" -ForegroundColor Gray
Write-Host ""
docker-compose up -d

Write-Host ""
Write-Host "[5/5] Waiting for services to be healthy..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "=========================================" -ForegroundColor Green
Write-Host "  Deployment Complete!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Access your F1 Racing Platform:" -ForegroundColor White
Write-Host "  - AgentPit UI:     http://localhost:3000" -ForegroundColor Cyan
Write-Host "  - Archestra UI:    http://localhost:3001" -ForegroundColor Cyan
Write-Host "  - Backend API:     http://localhost:8000" -ForegroundColor Cyan
Write-Host "  - Archestra API:   http://localhost:9000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Open http://localhost:3000 to see AgentPit" -ForegroundColor White
Write-Host "  2. Open http://localhost:3001 to access Archestra" -ForegroundColor White
Write-Host "  3. Configure LLM provider in Archestra (Settings > LLM API Keys)" -ForegroundColor White
Write-Host "  4. Install MCP servers in Archestra (MCP Registry)" -ForegroundColor White
Write-Host "  5. Start racing your AI agents!" -ForegroundColor White
Write-Host ""
Write-Host "To view logs: docker-compose logs -f" -ForegroundColor Gray
Write-Host "To stop:     docker-compose down" -ForegroundColor Gray
Write-Host ""

# Open browser automatically
Start-Process "http://localhost:3000"

Read-Host "Press Enter to exit"
