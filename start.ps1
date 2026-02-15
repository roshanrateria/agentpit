# AgentPit Startup Script for Windows PowerShell

Write-Host "🏎️  AgentPit - AI Agent Racing Control Center" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
Write-Host "📋 Checking prerequisites..." -ForegroundColor Yellow
try {
    docker ps | Out-Null
    Write-Host "✅ Docker is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker is not running. Please start Docker Desktop first." -ForegroundColor Red
    Write-Host "   Download from: https://www.docker.com/products/docker-desktop/" -ForegroundColor Yellow
    exit 1
}

# Check for .env file
if (-not (Test-Path ".env")) {
    Write-Host "❌ .env file not found!" -ForegroundColor Red
    exit 1
}

# Check for Groq API key
$envContent = Get-Content ".env" -Raw
if ($envContent -match "GROQ_API_KEY=your_groq_api_key_here" -or $envContent -notmatch "GROQ_API_KEY=gsk_") {
    Write-Host ""
    Write-Host "⚠️  GROQ API KEY NOT CONFIGURED" -ForegroundColor Yellow
    Write-Host "================================================" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "You need a Groq API key to run AgentPit." -ForegroundColor White
    Write-Host ""
    Write-Host "Steps to get your FREE Groq API key:" -ForegroundColor Cyan
    Write-Host "1. Visit: https://console.groq.com/keys" -ForegroundColor White
    Write-Host "2. Sign up or log in" -ForegroundColor White
    Write-Host "3. Create a new API key" -ForegroundColor White
    Write-Host "4. Copy the key (starts with 'gsk_')" -ForegroundColor White
    Write-Host ""
    
    $response = Read-Host "Do you have a Groq API key? (y/n)"
    
    if ($response -eq "y" -or $response -eq "Y") {
        $apiKey = Read-Host "Enter your Groq API key"
        
        if ($apiKey -match "^gsk_") {
            # Update .env file
            $envContent = $envContent -replace "GROQ_API_KEY=.*", "GROQ_API_KEY=$apiKey"
            Set-Content -Path ".env" -Value $envContent
            Write-Host "✅ API key configured successfully!" -ForegroundColor Green
        } else {
            Write-Host "❌ Invalid API key format. Groq keys should start with 'gsk_'" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host ""
        Write-Host "Please get your API key from https://console.groq.com/keys" -ForegroundColor Yellow
        Write-Host "Then run this script again." -ForegroundColor Yellow
        exit 1
    }
}

Write-Host ""
Write-Host "🚀 Starting AgentPit + Archestra Platform..." -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "This will start:" -ForegroundColor White
Write-Host "  🏁 Archestra    → http://localhost:9000 (API) & http://localhost:3001 (UI)" -ForegroundColor Magenta
Write-Host "  🗄️  MongoDB      → localhost:27017" -ForegroundColor White
Write-Host "  ⚡ Backend API   → http://localhost:8000" -ForegroundColor White
Write-Host "  🎨 Frontend UI   → http://localhost:3000" -ForegroundColor White
Write-Host ""

# Step 1: Start Archestra Platform
Write-Host "🏁 Step 1/2: Starting Archestra Platform..." -ForegroundColor Cyan
Write-Host "   Pulling archestra/platform:latest..." -ForegroundColor Yellow

# Check if Archestra is already running
$archestraRunning = docker ps --filter "name=agentpit-archestra" --format "{{.Names}}"
if ($archestraRunning -eq "agentpit-archestra") {
    Write-Host "   ✅ Archestra is already running" -ForegroundColor Green
} else {
    # Stop and remove old Archestra container if exists
    docker stop agentpit-archestra 2>$null
    docker rm agentpit-archestra 2>$null
    
    # Pull latest Archestra image
    docker pull archestra/platform:latest
    
    # Start Archestra in background
    docker run -d `
        --name agentpit-archestra `
        -p 9000:9000 `
        -p 3001:3000 `
        -e ARCHESTRA_QUICKSTART=true `
        -v /var/run/docker.sock:/var/run/docker.sock `
        -v archestra-postgres-data:/var/lib/postgresql/data `
        -v archestra-app-data:/app/data `
        archestra/platform:latest
    
    Write-Host "   ✅ Archestra started successfully!" -ForegroundColor Green
    Write-Host "   📊 Archestra UI: http://localhost:3001" -ForegroundColor Cyan
    Write-Host "   🔌 Archestra API: http://localhost:9000" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "   ⏳ Waiting 10 seconds for Archestra to initialize..." -ForegroundColor Yellow
    Start-Sleep -Seconds 10
}

Write-Host ""
Write-Host "🏎️  Step 2/2: Starting AgentPit Stack..." -ForegroundColor Cyan
Write-Host "   Building and starting containers (this may take a few minutes)..." -ForegroundColor Yellow
Write-Host ""

# Start Docker Compose
docker-compose up --build

# This will run until user presses Ctrl+C
Write-Host ""
Write-Host "🛑 AgentPit stopped." -ForegroundColor Yellow
