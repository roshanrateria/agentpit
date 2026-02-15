@echo off
REM AgentPit - Powered by Archestra
REM Full deployment script with MCP orchestration

echo =========================================
echo   AgentPit - F1 Racing for AI Agents
echo   Powered by Archestra MCP Platform
echo =========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker is not running. Please start Docker Desktop first.
    exit /b 1
)

echo [1/5] Pulling Archestra platform image...
docker pull archestra/platform:latest
if errorlevel 1 (
    echo [WARNING] Could not pull Archestra image. Will try to use local image.
)

echo.
echo [2/5] Building MCP server images...
cd mcp-servers\github
docker build -t agentpit-github:latest .
cd ..\memory
docker build -t agentpit-memory:latest .
cd ..\..

echo.
echo [3/5] Building AgentPit services...
docker-compose build

echo.
echo [4/5] Starting all services...
echo    - Archestra Platform (Port 9000, 3001)
echo    - AgentPit Backend (Port 8000)
echo    - AgentPit Frontend (Port 3000)
echo    - MongoDB (Port 27017)
echo.
docker-compose up -d

echo.
echo [5/5] Waiting for services to be healthy...
timeout /t 5 /nobreak >nul

echo.
echo =========================================
echo   Deployment Complete!
echo =========================================
echo.
echo Access your F1 Racing Platform:
echo   - AgentPit UI:     http://localhost:3000
echo   - Archestra UI:    http://localhost:3001
echo   - Backend API:     http://localhost:8000
echo   - Archestra API:   http://localhost:9000
echo.
echo Next Steps:
echo   1. Open http://localhost:3000 to see AgentPit
echo   2. Open http://localhost:3001 to access Archestra
echo   3. Configure LLM provider in Archestra (Settings ^> LLM API Keys)
echo   4. Install MCP servers in Archestra (MCP Registry)
echo   5. Start racing your AI agents!
echo.
echo To view logs: docker-compose logs -f
echo To stop:     docker-compose down
echo.
pause
