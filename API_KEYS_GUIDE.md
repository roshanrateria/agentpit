# 🔑 API Keys & Setup Guide - AgentPit

## 📋 **OVERVIEW**

AgentPit requires **minimal setup** - just **ONE required API key** and a few optional ones for enhanced features.

---

## ✅ **REQUIRED API KEYS**

### **1. Groq API Key** (REQUIRED)

**What it's for**: Powers the AI agents (LLM inference)

#### **How to Get:**

1. Visit: **https://console.groq.com/keys**
2. Sign up for a free account (email + password)
3. Click "Create API Key"
4. Copy the key (starts with `gsk_`)

#### **Free Tier Details:**

- ✅ **Cost**: FREE
- ✅ **Rate Limit**: 30 requests/minute
- ✅ **Context Window**: Up to 128K tokens
- ✅ **Models Available**:
  - `llama-3.3-70b-versatile` (recommended)
  - `llama-3.1-8b-instant`
  - `mixtral-8x7b-32768`
  - `gemma2-9b-it`

#### **Setup in AgentPit:**

Edit the `.env` file:

```bash
GROQ_API_KEY=gsk_your_actual_key_here
```

#### **Testing:**

After starting AgentPit, go to:
- http://localhost:8000/docs
- Try the `GET /api/` endpoint
- Should return: `{"message": "AgentPit API - Racing AI Agents at Full Speed!"}`

---

## 🔧 **OPTIONAL API KEYS** (For Enhanced Features)

These unlock additional MCP tools but are **NOT required** for core functionality.

---

### **2. GitHub Token** (Optional)

**What it's for**: Enables GitHub MCP tools (read repos, create issues, etc.)

#### **How to Get:**

1. Go to: **https://github.com/settings/tokens**
2. Click "Generate new token" → "Classic"
3. Select scopes:
   - ✅ `repo` (full repo access)
   - ✅ `read:org` (read org data)
   - ✅ `workflow` (update workflows)
4. Click "Generate token"
5. Copy the token (starts with `ghp_`)

#### **Setup:**

Add to `.env`:

```bash
GITHUB_PERSONAL_ACCESS_TOKEN=ghp_your_github_token
```

#### **Enables:**

- 🔧 Read repository contents
- 🔧 Create/update issues
- 🔧 Manage pull requests
- 🔧 Search code
- 🔧 Access GitHub Actions

#### **Testing:**

```bash
curl http://localhost:8000/api/mcp/tools | grep github
```

Should show GitHub tool as `"status": "connected"`

---

### **3. OpenAI API Key** (Optional)

**What it's for**: Use GPT-4 models alongside Groq

#### **How to Get:**

1. Visit: **https://platform.openai.com/api-keys**
2. Sign up/login
3. Click "Create new secret key"
4. Copy the key (starts with `sk-`)

#### **Setup:**

Add to `.env`:

```bash
OPENAI_API_KEY=sk_your_openai_key
```

#### **Cost:**

- ⚠️ **NOT FREE** (pay-as-you-go)
- GPT-4 Turbo: ~$0.01 / 1K tokens
- GPT-3.5 Turbo: ~$0.001 / 1K tokens

#### **Enables:**

- 🔧 GPT-4 model selection in Agent Garage
- 🔧 Agent vs Agent races (Groq vs OpenAI)
- 🔧 Fallback if Groq rate-limited

---

### **4. Anthropic API Key** (Optional)

**What it's for**: Use Claude models

#### **How to Get:**

1. Visit: **https://console.anthropic.com/keys**
2. Sign up/login
3. Create API key
4. Copy the key (starts with `sk-ant-`)

#### **Setup:**

Add to `.env`:

```bash
ANTHROPIC_API_KEY=sk-ant-your_anthropic_key
```

#### **Cost:**

- ⚠️ **NOT FREE** (pay-as-you-go)
- Claude 3 Opus: ~$0.015 / 1K tokens
- Claude 3 Sonnet: ~$0.003 / 1K tokens
- Claude 3 Haiku: ~$0.00025 / 1K tokens

#### **Enables:**

- 🔧 Claude model selection
- 🔧 Long context windows (200K tokens)
- 🔧 Multi-agent comparisons

---

## 🏗️ **ARCHESTRA SETUP** (Optional)

**What it's for**: Enhanced MCP server orchestration

#### **Is Archestra Required?**

**NO** - AgentPit works standalone! But Archestra adds:

- Centralized MCP server management
- Advanced tool routing
- Multi-agent collaboration
- Enterprise features

#### **How to Set Up:**

1. Visit: **https://archestra.ai** (or your Archestra instance)
2. Sign up for account
3. Install Archestra CLI:

```bash
npm install -g @archestra/cli
```

4. Download AgentPit's MCP config:

```bash
curl http://localhost:8000/api/archestra/config > agentpit-mcp.json
```

5. Import to Archestra:

```bash
archestra import agentpit-mcp.json
```

#### **Environment Variables:**

Add to `.env`:

```bash
ARCHESTRA_API_URL=https://your-archestra-instance.com
ARCHESTRA_API_KEY=your_archestra_api_key
```

#### **Testing:**

```bash
archestra list-servers
# Should show: agentpit-github, agentpit-memory, agentpit-filesystem
```

---

## 🗄️ **DATABASE SETUP** (Auto-Configured)

### **MongoDB** (Runs in Docker)

**No API key needed!** MongoDB runs locally in a Docker container.

#### **Automatic Setup:**

When you run `docker-compose up`, MongoDB:

- ✅ Starts on port `27017`
- ✅ Creates `agentpit` database
- ✅ Persists data in Docker volume
- ✅ Runs health checks automatically

#### **Manual Connection (Optional):**

If you want to explore the database:

```bash
# Install MongoDB Compass (GUI)
# Or use mongosh CLI:

docker exec -it agentpit-mongodb mongosh

# Inside mongosh:
use agentpit
db.agents.find()  # View all agents
db.races.find()   # View all races
```

#### **Connection String:**

```
mongodb://localhost:27017/agentpit
```

---

## 🔐 **COMPLETE `.env` FILE TEMPLATE**

Here's a fully configured `.env` file:

```bash
# ===================================
# REQUIRED
# ===================================
GROQ_API_KEY=gsk_your_groq_key_here

# ===================================
# DATABASE (Auto-configured)
# ===================================
MONGODB_URL=mongodb://mongodb:27017/agentpit
DB_NAME=agentpit

# ===================================
# BACKEND
# ===================================
BACKEND_PORT=8000
BACKEND_HOST=0.0.0.0

# ===================================
# FRONTEND
# ===================================
REACT_APP_BACKEND_URL=http://localhost:8000
WDS_SOCKET_PORT=3000
ENABLE_HEALTH_CHECK=false

# ===================================
# OPTIONAL: Multi-LLM Support
# ===================================
# OPENAI_API_KEY=sk_your_openai_key
# ANTHROPIC_API_KEY=sk-ant-your_anthropic_key

# ===================================
# OPTIONAL: MCP Tool Integrations
# ===================================
# GITHUB_PERSONAL_ACCESS_TOKEN=ghp_your_github_token

# ===================================
# OPTIONAL: Archestra Integration
# ===================================
# ARCHESTRA_API_URL=https://archestra.ai
# ARCHESTRA_API_KEY=your_archestra_key
```

---

## ✅ **VERIFICATION CHECKLIST**

After setting up API keys, verify everything works:

### **1. Check Backend Health:**

```bash
curl http://localhost:8000/health
```

**Expected Output:**

```json
{
  "status": "healthy",
  "service": "agentpit-backend",
  "timestamp": "2026-02-14T12:00:00.000000+00:00"
}
```

### **2. Test Groq Connection:**

```bash
curl http://localhost:8000/api/
```

**Expected Output:**

```json
{
  "message": "AgentPit API - Racing AI Agents at Full Speed!"
}
```

### **3. Check MCP Tools:**

```bash
curl http://localhost:8000/api/mcp/tools
```

**Expected Output (array of tools)**:

```json
[
  {
    "id": "github",
    "name": "GitHub",
    "status": "connected",
    "category": "code"
  },
  ...
]
```

### **4. Test Agent Creation:**

```bash
curl -X POST http://localhost:8000/api/agents \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Agent",
    "model": "llama-3.3-70b-versatile",
    "performance_tier": "turbo"
  }'
```

**Expected Output:**

```json
{
  "id": "uuid-here",
  "name": "Test Agent",
  "model": "llama-3.3-70b-versatile",
  "status": "idle",
  ...
}
```

---

## 🆘 **TROUBLESHOOTING**

### **Error: "Invalid Groq API Key"**

**Solution:**

1. Double-check key starts with `gsk_`
2. No extra spaces in `.env` file
3. Restart Docker containers:

```bash
docker-compose down
docker-compose up
```

### **Error: "MongoDB connection failed"**

**Solution:**

1. Check if MongoDB container is running:

```bash
docker ps | grep mongodb
```

2. Check logs:

```bash
docker logs agentpit-mongodb
```

3. Restart MongoDB:

```bash
docker-compose restart mongodb
```

### **Error: "GitHub tool disconnected"**

**Solution:**

1. Verify token has correct scopes
2. Check token hasn't expired
3. Test manually:

```bash
curl -H "Authorization: token ghp_your_token" https://api.github.com/user
```

### **Error: "Rate limit exceeded"**

**Solution (Groq free tier):**

1. Wait 1 minute between requests
2. Upgrade to Groq paid plan
3. Add OpenAI key as fallback

---

## 💰 **COST BREAKDOWN**

### **Free Tier (Recommended for Demo):**

| Service | Cost | Limits |
|---------|------|--------|
| **Groq** | FREE | 30 req/min, unlimited tokens |
| **MongoDB** | FREE | Runs locally in Docker |
| **Docker** | FREE | Open source |
| **AgentPit** | FREE | Open source |
| **TOTAL** | **$0.00** | Perfect for hackathon! |

### **Paid Tier (For Production):**

| Service | Cost | Limits |
|---------|------|--------|
| **Groq Pro** | $0.27 / 1M tokens | No rate limits |
| **OpenAI GPT-4** | $10 / 1M tokens | Enterprise limits |
| **MongoDB Atlas** | $57/month | Cloud hosted |
| **Archestra** | TBD | Enterprise features |

**For this hackathon**: Stick with **FREE TIER** (Groq + Local MongoDB)!

---

## 🎓 **BEST PRACTICES**

### **Security:**

- ✅ Never commit `.env` to GitHub
- ✅ Use `.gitignore` to exclude `.env`
- ✅ Rotate API keys monthly
- ✅ Use environment-specific keys (dev/prod)

### **Performance:**

- ✅ Use Groq for fast inference (45ms response time)
- ✅ Cache responses in MongoDB
- ✅ Monitor token usage in Pit Stop Dashboard

### **Development:**

- ✅ Create `.env.example` with placeholder values
- ✅ Document all required keys in README
- ✅ Test without optional keys first

---

## 📚 **ADDITIONAL RESOURCES**

### **Documentation:**

- **Groq API Docs**: https://console.groq.com/docs
- **GitHub API Docs**: https://docs.github.com/en/rest
- **MongoDB Docs**: https://www.mongodb.com/docs
- **Archestra Docs**: https://archestra.ai/docs
- **MCP Specification**: https://modelcontextprotocol.io

### **Support:**

- **Groq Discord**: https://discord.gg/groq
- **Archestra Community**: https://community.archestra.ai
- **AgentPit Issues**: [Your GitHub Issues Page]

---

## 🏁 **QUICK RECAP**

To run AgentPit, you need:

1. **Groq API Key** (FREE, required)
2. **Docker Desktop** (FREE, required)
3. **GitHub Token** (optional, for GitHub tools)
4. **Archestra** (optional, for advanced orchestration)

That's it! **Most users only need Groq + Docker.**

---

## 🚀 **READY TO RACE?**

Once your `.env` file is configured:

```bash
# Start all services
docker-compose up --build

# Open browser
http://localhost:3000

# Create your first agent
# Start racing! 🏎️
```

---

## 📧 **QUESTIONS?**

If you're stuck setting up API keys:

1. Check the [QUICKSTART.md](./QUICKSTART.md)
2. Read error logs: `docker-compose logs`
3. Open an issue on GitHub
4. Join our community Discord (if available)

---

<div align="center">

**🔑 All keys configured? Time to START YOUR ENGINES! 🏎️**

*AgentPit - The Formula 1 Pit Wall for Your AI Agents*

</div>
