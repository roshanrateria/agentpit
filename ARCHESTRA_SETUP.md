# Archestra Integration Guide

AgentPit is now powered by **Archestra** - the open-source MCP orchestration platform. This document explains how Archestra is integrated and how to use it effectively.

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    AGENTPIT FRONTEND                        │
│              (Your Beautiful F1 Racing UI)                  │
│         React + Tailwind + Framer Motion                    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   ARCHESTRA PLATFORM                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ MCP Gateway  │  │ LLM Proxy    │  │ Agent Builder    │  │
│  │ (Tools)      │  │ (Groq)       │  │ (Prompts)        │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ A2A Protocol │  │ Orchestrator │  │ Security Layer   │  │
│  │ (Races!)     │  │ (K8s/Local)  │  │ (Lethal Trifecta)│  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
│  ┌──────────────┐  ┌──────────────┐                        │
│  │ OTEL Metrics │  │ Chat UI      │                        │
│  │ (Telemetry)  │  │ (Optional)   │                        │
│  └──────────────┘  └──────────────┘                        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              AGENTPIT BACKEND (Thin Layer)                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Race Orchestrator Service (FastAPI)                 │  │
│  │  - Race state management                             │  │
│  │  - F1-themed metadata enrichment                     │  │
│  │  - Leaderboard aggregation                           │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## 🔌 Archestra Features Used

### 1. **MCP Orchestrator** ⭐ (Core)
- Manages all MCP servers (GitHub, Memory, File System)
- Auto-scaling and lifecycle management
- Centralized credential management
- Health monitoring

### 2. **MCP Gateway** ⭐ (Core)
- Unified tool access for agents
- OAuth 2.1 / Bearer token authentication
- Tool discovery and dynamic assignment
- Rate limiting and security

### 3. **LLM Proxy** ⭐ (Core)
- Routes Groq API calls through Archestra
- Automatic cost tracking per race
- Rate limiting and usage quotas
- **Security layer prevents "rogue agents"**

### 4. **A2A Protocol** ⭐ (Innovation)
- Agent-to-Agent communication for races
- Race Master agent orchestrates competitors
- Delegation chains for multi-agent workflows
- JSON-RPC 2.0 gateway

### 5. **Observability**
- OTEL metrics for race telemetry
- Cost tracking per agent/race
- Performance dashboards
- Audit logging

## 🚀 Getting Started

### Quick Start

```bash
# Start everything (including Archestra)
./start-archestra.bat          # Windows
./start-archestra.ps1          # Windows PowerShell
./start-archestra.sh           # Linux/Mac
```

### Manual Steps

1. **Start Archestra Platform:**
```bash
docker-compose up -d archestra
```
Wait for Archestra to be healthy (check http://localhost:9000/health)

2. **Configure LLM Provider:**
   - Open Archestra UI: http://localhost:3001
   - Go to Settings → LLM API Keys
   - Add your Groq API key
   - Select "Groq" as provider

3. **Install MCP Servers:**
   - In Archestra UI, go to MCP Registry
   - Install `agentpit-github` (our custom GitHub MCP)
   - Install `agentpit-memory` (our custom Memory MCP)
   - Or install from public registry: filesystem, playwright, etc.

4. **Start AgentPit:**
```bash
docker-compose up -d backend frontend
```

5. **Access Applications:**
   - AgentPit: http://localhost:3000
   - Archestra: http://localhost:3001

## 🏎️ How Races Work with Archestra

### Race Flow

1. **Create Agents in AgentPit:**
   - Frontend creates agent in MongoDB
   - Backend syncs to Archestra as a "Prompt"
   - Archestra assigns archestra_prompt_id

2. **Create Race:**
   - Select multiple agents
   - Define task
   - Stored in MongoDB with race metadata

3. **Start Race (A2A Magic):**
   ```javascript
   // Backend creates Race Master in Archestra
   const raceMaster = await archestra.createPrompt({
     name: "Race Master - Monaco GP",
     systemPrompt: "Coordinate agents racing on: ${task}",
     metadata: { race_master: true, race_id: raceId }
   });
   
   // Trigger via A2A
   await archestra.a2aSendMessage(raceMaster.id, task);
   ```

4. **Archestra Orchestration:**
   - Race Master spawns sub-agent tasks
   - Each agent executes via LLM Proxy
   - MCP tools available via Gateway
   - Real-time metrics via OTEL

5. **Results:**
   - Archestra returns results via A2A
   - Backend updates MongoDB
   - Frontend displays winner on podium!

## 🔧 MCP Server Development

### Creating Custom MCP Servers

We've packaged our GitHub and Memory servers for Archestra:

```yaml
# mcp-servers/github/archestra.yaml
name: agentpit-github
description: GitHub integration for AgentPit agents
version: 1.1.0
category: code

server:
  transport: sse  # HTTP with Server-Sent Events
  port: 3000

env:
  - name: GITHUB_PERSONAL_ACCESS_TOKEN
    description: GitHub API token
    required: true
    secret: true
```

### Building and Deploying

```bash
cd mcp-servers/github
docker build -t agentpit-github:latest .

# Push to registry (optional)
docker tag agentpit-github:latest your-registry/agentpit-github:latest
docker push your-registry/agentpit-github:latest
```

## 📊 Monitoring & Observability

### Archestra Metrics

Access Archestra's built-in observability:

```bash
# Health check
curl http://localhost:9000/health

# MCP servers status
curl http://localhost:9000/api/mcp/servers

# Agent/Prompt status
curl http://localhost:9000/api/prompts

# Cost tracking
curl http://localhost:9000/api/costs
```

### AgentPit Dashboard

The F1-themed dashboard shows:
- **Real-time telemetry** from Archestra OTEL
- **Cost tracking** per agent/race
- **Performance metrics** (latency, tokens)
- **Leaderboards** aggregated from race results

## 🔐 Security Features

### Lethal Trifecta Prevention
Archestra's security layer prevents:
1. **Data exfiltration** - Agents can't leak sensitive data
2. **Tool misuse** - Strict tool permission controls
3. **Prompt injection** - Input validation and sanitization

### Authentication
- **OAuth 2.1** for MCP clients (Claude, Cursor)
- **Bearer tokens** for API access
- **JWKS validation** for enterprise IdP integration

### Rate Limiting
```yaml
# Per-agent limits
rate_limit: 100/min

# Global limits
global_rate_limit: 1000/min
```

## 🎯 Best Practices

### 1. **Use Archestra for Heavy Lifting**
- Let Archestra handle MCP orchestration
- Use AgentPit backend only for F1-specific logic
- Keep MongoDB for race state persistence

### 2. **Leverage A2A for Complex Workflows**
- Multi-agent races via delegation chains
- Parent agents orchestrating sub-agents
- Track full execution context

### 3. **Monitor Costs**
- Archestra tracks every token
- Set usage quotas per agent
- Review cost reports regularly

### 4. **Secure by Default**
- Enable all security features
- Use secrets management for API keys
- Regular audit log reviews

## 🐛 Troubleshooting

### Common Issues

**Issue:** Archestra won't start
```bash
# Check logs
docker-compose logs archestra

# Ensure Docker socket is mounted
# Linux/Mac: -v /var/run/docker.sock:/var/run/docker.sock
# Windows: Docker Desktop must be running
```

**Issue:** MCP servers not connecting
```bash
# Check MCP server health
curl http://localhost:9000/api/mcp/servers

# Verify credentials in Archestra UI
# Settings → Secrets Management
```

**Issue:** LLM calls failing
```bash
# Verify LLM provider configured
curl http://localhost:9000/api/llm/providers

# Check API key in Archestra UI
# Settings → LLM API Keys
```

### Debug Mode

```bash
# Enable debug logging
docker-compose exec archestra sh
export ARCHESTRA_LOG_LEVEL=debug
```

## 📚 Additional Resources

- **Archestra Docs:** https://archestra.ai/docs
- **MCP Protocol:** https://modelcontextprotocol.io
- **A2A Protocol:** https://github.com/a2a-protocol/spec
- **AgentPit Issues:** https://github.com/yourrepo/agentpit/issues

## 🏆 Hackathon Integration

### Why This Wins

1. **Maximum Archestra Usage:**
   - MCP Orchestrator ✅
   - MCP Gateway ✅
   - LLM Proxy ✅
   - A2A Protocol ✅
   - Security Layer ✅
   - Observability ✅

2. **Unique Value:**
   - F1 racing metaphor (never done before)
   - Competitive agent racing
   - Beautiful visualizations

3. **Production Ready:**
   - Security by default
   - Cost tracking
   - Scalable architecture

---

**Powered by Archestra** | **Built for Speed** | **F1 Racing for AI Agents**
