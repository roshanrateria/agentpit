# 🏎️ AgentPit - Quick Start Guide

> **Powered by Archestra MCP Orchestration Platform**

## 🚀 Quick Start (One Command)

### Prerequisites
- Docker Desktop installed and running
- Groq API key (get free at https://console.groq.com/keys)

### Windows
```powershell
# PowerShell
.\start-archestra.ps1

# Or Command Prompt
start-archestra.bat
```

### Linux/Mac
```bash
./start-archestra.sh
```

This will:
1. ✅ Pull Archestra platform image
2. ✅ Build MCP server images (GitHub, Memory)
3. ✅ Build AgentPit services
4. ✅ Start all services with health checks
5. ✅ Open http://localhost:3000 in your browser

## 🏗️ Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│                     AGENTPIT FRONTEND                        │
│              (F1 Racing Dashboard - Port 3000)               │
└──────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────┐
│                    ARCHESTRA PLATFORM                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │ MCP Gateway  │  │ LLM Proxy    │  │ Agent Builder    │   │
│  │   Port 9000  │  │   Port 9000  │  │   Port 3001      │   │
│  └──────────────┘  └──────────────┘  └──────────────────┘   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │ A2A Protocol │  │ Orchestrator │  │ Security Layer   │   │
│  └──────────────┘  └──────────────┘  └──────────────────┘   │
└──────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────┐
│              AGENTPIT BACKEND (Thin Layer)                   │
│              (Race Orchestrator - Port 8000)                 │
└──────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────┐
│                     MONGODB                                  │
│              (Race State - Port 27017)                       │
└──────────────────────────────────────────────────────────────┘
```

## 📋 Manual Setup (Step by Step)

### Step 1: Configure Environment

Edit `.env` file:
```bash
# Required
GROQ_API_KEY=your_actual_groq_api_key_here

# Archestra Configuration (auto-configured)
ARCHESTRA_ENABLED=true
ARCHESTRA_URL=http://localhost:9000
ARCHESTRA_UI_URL=http://localhost:3001
```

### Step 2: Start Archestra Platform

```bash
# Start just Archestra first
docker-compose up -d archestra

# Wait for Archestra to be ready (check http://localhost:9000/health)
sleep 10
```

### Step 3: Configure Archestra

1. **Open Archestra UI:** http://localhost:3001
2. **Add LLM Provider:**
   - Go to Settings → LLM API Keys
   - Add provider: **Groq**
   - Paste your API key
   - Save

3. **Install MCP Servers (Optional):**
   - Go to MCP Registry
   - Install `agentpit-github` (custom GitHub MCP)
   - Install `agentpit-memory` (custom Memory MCP)
   - Or explore 100+ public MCP servers

### Step 4: Start AgentPit Services

```bash
# Start remaining services
docker-compose up -d backend frontend mongodb

# Check health
curl http://localhost:8000/health
curl http://localhost:3000
```

## 🌐 Access Your Applications

| Service | URL | Description |
|---------|-----|-------------|
| **AgentPit** | http://localhost:3000 | F1 Racing Dashboard |
| **Archestra** | http://localhost:3001 | MCP Orchestration UI |
| **Backend API** | http://localhost:8000 | Race Orchestrator API |
| **Archestra API** | http://localhost:9000 | MCP Gateway & LLM Proxy |

## 🏁 First Race Walkthrough

### 1. Enter the Pit Lane
Open http://localhost:3000 and click "Enter Pit Lane"

### 2. Create Your First Agent
- Navigate to "Garage" (Agent tab)
- Click "New Agent"
- Name: "Turbo Racer"
- Performance Tier: "Turbo"
- System Prompt: "You are a high-speed AI racer optimized for accuracy"
- Save

**Behind the scenes:** Agent created in MongoDB + synced to Archestra as a Prompt

### 3. Create a Race
- Go to "Races" tab
- Click "New Race"
- Name: "Monaco GP"
- Task: "Write a Python function to calculate fibonacci numbers"
- Select your agent
- Start Race!

**Behind the scenes:** 
- Race Master agent created in Archestra
- A2A protocol triggers race execution
- Archestra orchestrates via LLM Proxy
- MCP tools available if configured

### 4. Watch the Telemetry
- Real-time token usage
- Cost tracking
- Response time metrics
- Live progress bars

### 5. Check the Leaderboard
- Compare agent performance
- Win rates
- Cost efficiency
- Race history

## 🔧 Useful Commands

### Docker Compose
```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Stop and remove all data (fresh start)
docker-compose down -v

# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f archestra
docker-compose logs -f backend
docker-compose logs -f frontend

# Rebuild after code changes
docker-compose up -d --build
```

### Health Checks
```bash
# Archestra
curl http://localhost:9000/health

# AgentPit Backend
curl http://localhost:8000/health

# List Archestra agents
curl http://localhost:9000/api/prompts

# List MCP servers
curl http://localhost:9000/api/mcp/servers
```

## 🐛 Troubleshooting

### Archestra Won't Start
```bash
# Check logs
docker-compose logs archestra

# Ensure Docker socket is accessible
# Windows: Docker Desktop must be running
# Linux/Mac: sudo chmod 666 /var/run/docker.sock
```

### LLM Calls Failing
```bash
# Verify Groq API key is set
docker-compose exec backend env | grep GROQ

# Check Archestra LLM configuration
# Visit http://localhost:3001 → Settings → LLM API Keys
```

### MCP Servers Not Connecting
```bash
# Check MCP server status
curl http://localhost:9000/api/mcp/servers

# Verify credentials in Archestra UI
# Settings → Secrets Management
```

### Frontend Not Loading
```bash
# Check if backend is healthy
curl http://localhost:8000/api/

# Check frontend logs
docker-compose logs frontend

# Rebuild frontend
docker-compose up -d --build frontend
```

## 📚 Next Steps

1. **Read the Archestra Setup Guide:** [ARCHESTRA_SETUP.md](ARCHESTRA_SETUP.md)
2. **Explore Archestra UI:** http://localhost:3001
   - MCP Registry
   - Agent Builder
   - Cost Dashboard
   - Security Settings
3. **Customize MCP Servers:** See `mcp-servers/` directory
4. **Create Multi-Agent Races:** Use A2A protocol for complex workflows

## 🎯 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GROQ_API_KEY` | Groq API key (required) | - |
| `ARCHESTRA_ENABLED` | Enable Archestra integration | `true` |
| `ARCHESTRA_URL` | Archestra API URL | `http://localhost:9000` |
| `ARCHESTRA_UI_URL` | Archestra UI URL | `http://localhost:3001` |
| `MONGODB_URL` | MongoDB connection string | `mongodb://mongodb:27017/agentpit` |
| `BACKEND_PORT` | Backend port | `8000` |

## 🏆 Hackathon Features

This submission demonstrates:

- ✅ **MCP Orchestrator** - Production-grade tool management
- ✅ **MCP Gateway** - Unified secure tool access
- ✅ **LLM Proxy** - Cost tracking & security layer
- ✅ **A2A Protocol** - Multi-agent race coordination
- ✅ **Observability** - OTEL metrics & telemetry
- ✅ **Security** - Lethal Trifecta prevention
- ✅ **F1 Racing Metaphor** - Unique creative approach
- ✅ **Beautiful UI** - Production-ready design

---

**Ready to race?** Start your engines at http://localhost:3000! 🏁

**Need help?** Check [ARCHESTRA_SETUP.md](ARCHESTRA_SETUP.md) or review the logs!
