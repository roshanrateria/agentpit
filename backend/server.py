#!/usr/bin/env python3
"""
AgentPit Backend - Archestra Edition
Powered by Archestra MCP Orchestration Platform

This is a thin orchestration layer that:
- Uses Archestra for agent management, MCP tools, and LLM inference
- Maintains F1 racing metaphor and race state in MongoDB
- Provides unified API for the beautiful F1-themed frontend
"""

from fastapi import FastAPI, APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import asyncio
import json
import httpx

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# ============================================
# ARCHESTRA CONFIGURATION
# ============================================
ARCHESTRA_URL = os.environ.get('ARCHESTRA_URL', 'http://localhost:9000')
ARCHESTRA_ENABLED = os.environ.get('ARCHESTRA_ENABLED', 'true').lower() == 'true'
ARCHESTRA_AUTH_TOKEN = os.environ.get('ARCHESTRA_AUTH_TOKEN', '')

# Groq API Configuration (fallback when Archestra is not available)
GROQ_API_KEY = os.environ.get('GROQ_API_KEY', '')
GROQ_API_URL = "https://api.groq.com/openai/v1"

# Archestra HTTP client with auth
archestra_headers = {"Content-Type": "application/json"}
if ARCHESTRA_AUTH_TOKEN:
    archestra_headers["Authorization"] = f"Bearer {ARCHESTRA_AUTH_TOKEN}"

archestra_client = httpx.AsyncClient(
    base_url=ARCHESTRA_URL,
    timeout=60.0,
    headers=archestra_headers
) if ARCHESTRA_ENABLED else None

# Groq HTTP client for direct API access
groq_client = httpx.AsyncClient(
    base_url=GROQ_API_URL,
    timeout=60.0,
    headers={
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
) if GROQ_API_KEY else None

# ============================================
# DATABASE CONFIGURATION
# ============================================
mongo_url = os.environ.get('MONGODB_URL', 'mongodb://localhost:27017/agentpit')
client = AsyncIOMotorClient(mongo_url)
db_name = os.environ.get('DB_NAME', 'agentpit')
db = client[db_name]

# ============================================
# FASTAPI APP
# ============================================
app = FastAPI(
    title="AgentPit - AI Agent Racing Control Center",
    description="Powered by Archestra MCP Orchestration Platform",
    version="2.0.0-archestra"
)

api_router = APIRouter(prefix="/api")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================
# ARCHESTRA SERVICE
# ============================================
class ArchestraService:
    """Service for interacting with Archestra Platform"""
    
    def __init__(self):
        self.base_url = ARCHESTRA_URL
        self.enabled = ARCHESTRA_ENABLED
        self.client = archestra_client
    
    async def health_check(self) -> Dict[str, Any]:
        """Check Archestra platform health"""
        if not self.enabled:
            return {"status": "disabled"}
        try:
            response = await self.client.get("/health")
            return response.json()
        except Exception as e:
            return {"status": "error", "error": str(e)}
    
    async def list_prompts(self) -> List[Dict[str, Any]]:
        """List all agents (prompts) in Archestra"""
        if not self.enabled:
            return []
        try:
            response = await self.client.get("/api/prompts")
            
            # Check for auth errors
            if response.status_code == 401:
                logger.warning("Archestra authentication failed (401)")
                return []
            
            # Check for success
            if response.status_code != 200:
                logger.warning(f"Archestra returned status {response.status_code}")
                return []
            
            return response.json()
        except Exception as e:
            logger.error(f"Failed to list prompts: {e}")
            return []
    
    async def create_prompt(self, name: str, system_prompt: str, 
                           model: str = "llama-3.3-70b-versatile",
                           metadata: Dict[str, Any] = None) -> Dict[str, Any]:
        """Create a new agent (prompt) in Archestra"""
        if not self.enabled:
            raise HTTPException(500, "Archestra not enabled")
        
        payload = {
            "name": name,
            "systemPrompt": system_prompt,
            "metadata": metadata or {}
        }
        
        try:
            response = await self.client.post("/api/prompts", json=payload)
            
            # Check for auth errors
            if response.status_code == 401:
                logger.warning("Archestra authentication failed (401) - returning empty prompt ID")
                return {"id": None, "name": name}
            
            # Check for other errors
            if response.status_code >= 400:
                logger.error(f"Archestra error {response.status_code}: {response.text}")
                raise HTTPException(response.status_code, f"Archestra error: {response.text}")
            
            return response.json()
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Failed to create prompt: {e}")
            raise HTTPException(500, f"Archestra error: {str(e)}")
    
    async def get_prompt(self, prompt_id: str) -> Dict[str, Any]:
        """Get agent details from Archestra"""
        if not self.enabled:
            raise HTTPException(500, "Archestra not enabled")
        
        try:
            response = await self.client.get(f"/api/prompts/{prompt_id}")
            return response.json()
        except Exception as e:
            logger.error(f"Failed to get prompt: {e}")
            raise HTTPException(500, f"Archestra error: {str(e)}")
    
    async def delete_prompt(self, prompt_id: str) -> bool:
        """Delete agent from Archestra"""
        if not self.enabled:
            return False
        
        try:
            response = await self.client.delete(f"/api/prompts/{prompt_id}")
            return response.status_code == 200
        except Exception as e:
            logger.error(f"Failed to delete prompt: {e}")
            return False
    
    async def list_mcp_servers(self) -> List[Dict[str, Any]]:
        """List all MCP servers registered in Archestra"""
        if not self.enabled:
            return []
        
        try:
            response = await self.client.get("/api/mcp/servers")
            
            # Check for auth errors
            if response.status_code == 401:
                logger.warning("Archestra authentication failed (401)")
                return []
            
            # Check for success
            if response.status_code != 200:
                logger.warning(f"Archestra returned status {response.status_code}")
                return []
            
            # Parse JSON response
            data = response.json()
            
            # Handle if response is a string or error
            if isinstance(data, str):
                logger.error(f"Unexpected string response: {data}")
                return []
            
            # Handle if data is a dict with an error
            if isinstance(data, dict) and 'error' in data:
                logger.error(f"Archestra error: {data.get('error')}")
                return []
            
            # Return list (could be empty)
            if isinstance(data, list):
                return data
            
            # If it's a dict, might be wrapped
            if isinstance(data, dict) and 'servers' in data:
                return data['servers']
            
            return []
        except Exception as e:
            logger.error(f"Failed to list MCP servers: {e}")
            return []
    
    async def chat_completion(self, prompt_id: str, messages: List[Dict[str, str]], 
                             stream: bool = False) -> Any:
        """Send chat completion request via Archestra LLM Proxy"""
        
        # Use Archestra with proper authentication
        if self.enabled:
            try:
                payload = {
                    "model": "groq/llama-3.3-70b-versatile",
                    "messages": messages,
                    "stream": stream,
                    "temperature": 0.7,
                    "max_tokens": 2048
                }
                
                # Build headers with Archestra auth token
                headers = {"Content-Type": "application/json"}
                if ARCHESTRA_AUTH_TOKEN:
                    headers["Authorization"] = f"Bearer {ARCHESTRA_AUTH_TOKEN}"
                if prompt_id and prompt_id.strip():
                    headers["X-Archestra-Prompt-Id"] = prompt_id
                
                response = await self.client.post(
                    "/v1/chat/completions",
                    json=payload,
                    headers=headers
                )
                
                # Check for errors
                if response.status_code == 401:
                    logger.warning("Archestra authentication failed (401)")
                    raise HTTPException(401, "Archestra authentication failed. Please check your API token.")
                elif response.status_code >= 400:
                    logger.error(f"Archestra error {response.status_code}: {response.text}")
                    raise HTTPException(response.status_code, f"Archestra error: {response.text}")
                
                return response
            except HTTPException:
                raise
            except Exception as e:
                logger.error(f"Archestra chat failed: {e}")
                raise HTTPException(500, f"Chat service error: {str(e)}")
        
        # Fallback to Groq API
        if not groq_client:
            raise HTTPException(500, "Neither Archestra nor Groq API is configured")
        
        try:
            payload = {
                "model": "llama-3.3-70b-versatile",
                "messages": messages,
                "stream": stream,
                "temperature": 0.7,
                "max_tokens": 2048
            }
            
            response = await groq_client.post(
                "/chat/completions",
                json=payload
            )
            
            if response.status_code >= 400:
                raise HTTPException(response.status_code, f"Groq API error: {response.text}")
            
            return response
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Groq API chat failed: {e}")
            raise HTTPException(500, f"LLM error: {str(e)}")
    
    async def a2a_send_message(self, prompt_id: str, message: str) -> Dict[str, Any]:
        """Send A2A message to trigger agent execution"""
        if not self.enabled:
            raise HTTPException(500, "Archestra not enabled")
        
        # Validate prompt_id
        if not prompt_id or prompt_id.strip() == '' or prompt_id == 'None':
            raise HTTPException(400, "Valid prompt_id is required for A2A messaging")
        
        payload = {
            "jsonrpc": "2.0",
            "id": str(uuid.uuid4()),
            "method": "message/send",
            "params": {
                "message": {
                    "parts": [{"kind": "text", "text": message}]
                }
            }
        }
        
        try:
            response = await self.client.post(
                f"/v1/a2a/{prompt_id}",
                json=payload
            )
            
            # Check for errors
            if response.status_code == 401:
                raise HTTPException(401, "Archestra authentication failed")
            elif response.status_code >= 400:
                raise HTTPException(response.status_code, f"Archestra A2A error: {response.text}")
            
            return response.json()
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"A2A message failed: {e}")
            raise HTTPException(500, f"Archestra A2A error: {str(e)}")

# Initialize Archestra service
archestra = ArchestraService()

# ============================================
# PYDANTIC MODELS
# ============================================
class Agent(BaseModel):
    """Agent model with Archestra integration"""
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    archestra_prompt_id: Optional[str] = None  # Link to Archestra
    name: str
    model: str = "llama-3.3-70b-versatile"
    avatar: str = "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=100&h=100&fit=crop"
    system_prompt: str = "You are a helpful AI assistant."
    performance_tier: str = "turbo"  # turbo, nitro, standard
    tools: List[str] = []
    total_races: int = 0
    wins: int = 0
    tokens_used: int = 0
    avg_response_time: float = 0.0
    status: str = "idle"  # idle, racing, pit_stop
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AgentCreate(BaseModel):
    name: str
    model: str = "llama-3.3-70b-versatile"
    avatar: Optional[str] = None
    system_prompt: str = "You are a helpful AI assistant."
    performance_tier: str = "turbo"
    tools: List[str] = []

class AgentUpdate(BaseModel):
    name: Optional[str] = None
    model: Optional[str] = None
    avatar: Optional[str] = None
    system_prompt: Optional[str] = None
    performance_tier: Optional[str] = None
    tools: Optional[List[str]] = None

class Race(BaseModel):
    """Race model - F1 racing metaphor"""
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    task: str
    agent_ids: List[str]  # MongoDB agent IDs
    archestra_race_master_id: Optional[str] = None  # Archestra Race Master
    status: str = "pending"  # pending, racing, finished
    winner_id: Optional[str] = None
    results: List[Dict[str, Any]] = []
    telemetry: Dict[str, Any] = {}  # Real-time race data
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RaceCreate(BaseModel):
    name: str
    task: str
    agent_ids: List[str]

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    agent_id: str
    messages: List[ChatMessage]
    stream: bool = True

class MCPTool(BaseModel):
    """MCP Tool from Archestra"""
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    archestra_server_id: Optional[str] = None
    name: str
    description: str
    icon: str
    category: str  # data, code, communication, analytics
    status: str = "connected"
    calls_today: int = 0
    avg_latency_ms: float = 0.0

# ============================================
# HEALTH CHECK
# ============================================
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    archestra_health = await archestra.health_check()
    
    return {
        "status": "healthy",
        "service": "agentpit-backend",
        "version": "2.0.0-archestra",
        "archestra": archestra_health,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

# ============================================
# ARCHESTRA STATUS ENDPOINT
# ============================================
@api_router.get("/archestra/status")
async def get_archestra_status():
    """Get Archestra platform status"""
    health = await archestra.health_check()
    
    return {
        "enabled": ARCHESTRA_ENABLED,
        "url": ARCHESTRA_URL,
        "authenticated": bool(ARCHESTRA_AUTH_TOKEN),
        "status": health.get("status", "unknown"),
        "health": health
    }

# ============================================
# METRICS ENDPOINTS
# ============================================
@api_router.get("/archestra/info")
async def get_archestra_info():
    """Get Archestra platform information"""
    if not ARCHESTRA_ENABLED:
        raise HTTPException(503, "Archestra not enabled")
    
    try:
        response = await archestra_client.get("/api/info")
        return response.json()
    except Exception as e:
        raise HTTPException(500, f"Failed to get Archestra info: {str(e)}")

# ============================================
# AGENT ENDPOINTS (Archestra-Powered)
# ============================================
@api_router.post("/agents", response_model=Agent)
async def create_agent(input: AgentCreate):
    """Create a new agent in both MongoDB and Archestra"""
    
    # Select avatar based on performance tier - Using Unsplash
    avatars = {
        "turbo": "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=100&h=100&fit=crop",
        "nitro": "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=100&h=100&fit=crop",
        "standard": "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=100&h=100&fit=crop"
    }
    
    avatar = input.avatar or avatars.get(input.performance_tier, avatars["standard"])
    
    # Create in Archestra first
    archestra_prompt_id = None
    if ARCHESTRA_ENABLED:
        try:
            archestra_agent = await archestra.create_prompt(
                name=input.name,
                system_prompt=input.system_prompt,
                model=input.model,
                metadata={
                    "agentpit_agent": True,
                    "performance_tier": input.performance_tier,
                    "avatar": avatar,
                    "tools": input.tools
                }
            )
            archestra_prompt_id = archestra_agent.get("id")
        except Exception as e:
            logger.warning(f"Failed to create Archestra prompt: {e}")
    
    # Create in MongoDB
    agent_dict = {
        "id": str(uuid.uuid4()),
        "archestra_prompt_id": archestra_prompt_id,
        "name": input.name,
        "model": input.model,
        "avatar": avatar,
        "system_prompt": input.system_prompt,
        "performance_tier": input.performance_tier,
        "tools": input.tools,
        "total_races": 0,
        "wins": 0,
        "tokens_used": 0,
        "avg_response_time": 0.0,
        "status": "idle",
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.agents.insert_one(agent_dict)
    
    # Convert datetime for response
    agent_dict['created_at'] = agent_dict['created_at'].isoformat()
    return Agent(**agent_dict)

@api_router.get("/agents", response_model=List[Agent])
async def get_agents():
    """Get all agents from MongoDB"""
    agents = await db.agents.find({}, {"_id": 0}).to_list(100)
    
    for agent in agents:
        if isinstance(agent.get('created_at'), str):
            agent['created_at'] = datetime.fromisoformat(agent['created_at'])
    
    return agents

@api_router.get("/agents/{agent_id}", response_model=Agent)
async def get_agent(agent_id: str):
    """Get agent by ID"""
    agent = await db.agents.find_one({"id": agent_id}, {"_id": 0})
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    
    if isinstance(agent.get('created_at'), str):
        agent['created_at'] = datetime.fromisoformat(agent['created_at'])
    
    return agent

@api_router.put("/agents/{agent_id}", response_model=Agent)
async def update_agent(agent_id: str, input: AgentUpdate):
    """Update agent"""
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    result = await db.agents.update_one({"id": agent_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Agent not found")
    
    agent = await db.agents.find_one({"id": agent_id}, {"_id": 0})
    if isinstance(agent.get('created_at'), str):
        agent['created_at'] = datetime.fromisoformat(agent['created_at'])
    
    return agent

@api_router.delete("/agents/{agent_id}")
async def delete_agent(agent_id: str):
    """Delete agent from both MongoDB and Archestra"""
    agent = await db.agents.find_one({"id": agent_id}, {"_id": 0})
    
    # Delete from Archestra if exists
    if agent and agent.get('archestra_prompt_id') and ARCHESTRA_ENABLED:
        await archestra.delete_prompt(agent['archestra_prompt_id'])
    
    # Delete from MongoDB
    result = await db.agents.delete_one({"id": agent_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Agent not found")
    
    return {"message": "Agent deleted successfully"}

# ============================================
# RACE ENDPOINTS (F1 Racing Metaphor)
# ============================================
@api_router.post("/races", response_model=Race)
async def create_race(input: RaceCreate):
    """Create a new race"""
    race_dict = {
        "id": str(uuid.uuid4()),
        "name": input.name,
        "task": input.task,
        "agent_ids": input.agent_ids,
        "archestra_race_master_id": None,
        "status": "pending",
        "winner_id": None,
        "results": [],
        "telemetry": {},
        "start_time": None,
        "end_time": None,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.races.insert_one(race_dict)
    
    # Convert datetime for response
    if race_dict.get('created_at'):
        race_dict['created_at'] = race_dict['created_at'].isoformat()
    
    return Race(**race_dict)

@api_router.get("/races", response_model=List[Race])
async def get_races():
    """Get all races"""
    races = await db.races.find({}, {"_id": 0}).to_list(100)
    
    for race in races:
        for field in ['created_at', 'start_time', 'end_time']:
            if isinstance(race.get(field), str):
                race[field] = datetime.fromisoformat(race[field])
    
    return races

@api_router.get("/races/{race_id}", response_model=Race)
async def get_race(race_id: str):
    """Get race by ID"""
    race = await db.races.find_one({"id": race_id}, {"_id": 0})
    if not race:
        raise HTTPException(status_code=404, detail="Race not found")
    
    for field in ['created_at', 'start_time', 'end_time']:
        if isinstance(race.get(field), str):
            race[field] = datetime.fromisoformat(race[field])
    
    return race

@api_router.post("/races/{race_id}/start")
async def start_race(race_id: str, background_tasks: BackgroundTasks):
    """Start a race - executes agents and collects results"""
    race = await db.races.find_one({"id": race_id}, {"_id": 0})
    if not race:
        raise HTTPException(status_code=404, detail="Race not found")
    
    start_time = datetime.now(timezone.utc)
    
    # Update race status
    await db.races.update_one(
        {"id": race_id},
        {
            "$set": {
                "status": "racing",
                "start_time": start_time.isoformat()
            }
        }
    )
    
    # Update agent statuses
    for agent_id in race.get('agent_ids', []):
        await db.agents.update_one(
            {"id": agent_id},
            {"$set": {"status": "racing"}}
        )
    
    # Start race execution in background
    background_tasks.add_task(execute_race, race_id)
    
    return {
        "message": "Race started!",
        "race_id": race_id,
        "start_time": start_time.isoformat()
    }

async def execute_race(race_id: str):
    """Execute race - run all agents and determine winner"""
    try:
        race = await db.races.find_one({"id": race_id}, {"_id": 0})
        if not race:
            logger.error(f"Race {race_id} not found")
            return
        
        task = race['task']
        agent_ids = race.get('agent_ids', [])
        results = []
        
        # Execute each agent
        for agent_id in agent_ids:
            agent = await db.agents.find_one({"id": agent_id}, {"_id": 0})
            if not agent:
                continue
            
            agent_start = datetime.now(timezone.utc)
            
            try:
                # Execute agent task using Groq
                response = await execute_agent_task(agent, task)
                
                agent_end = datetime.now(timezone.utc)
                response_time = (agent_end - agent_start).total_seconds()
                
                results.append({
                    "agent_id": agent_id,
                    "agent_name": agent['name'],
                    "response": response,
                    "response_time": response_time,
                    "tokens": len(response.split())
                })
                
                # Update agent stats
                await db.agents.update_one(
                    {"id": agent_id},
                    {
                        "$inc": {"tokens_used": len(response.split()), "total_races": 1},
                        "$set": {"avg_response_time": response_time, "status": "idle"}
                    }
                )
                
            except Exception as e:
                logger.error(f"Agent {agent_id} failed: {e}")
                results.append({
                    "agent_id": agent_id,
                    "agent_name": agent['name'],
                    "error": str(e),
                    "response_time": 999
                })
                await db.agents.update_one(
                    {"id": agent_id},
                    {"$set": {"status": "idle"}}
                )
        
        # Determine winner (fastest response time without errors)
        valid_results = [r for r in results if 'error' not in r]
        if valid_results:
            winner = min(valid_results, key=lambda x: x['response_time'])
            winner_id = winner['agent_id']
        else:
            winner_id = agent_ids[0] if agent_ids else None
        
        # Complete race
        await db.races.update_one(
            {"id": race_id},
            {
                "$set": {
                    "status": "finished",
                    "winner_id": winner_id,
                    "end_time": datetime.now(timezone.utc).isoformat(),
                    "results": results
                }
            }
        )
        
        # Update winner stats
        if winner_id:
            await db.agents.update_one(
                {"id": winner_id},
                {"$inc": {"wins": 1}}
            )
        
        logger.info(f"Race {race_id} completed. Winner: {winner_id}")
        
    except Exception as e:
        logger.error(f"Race execution failed: {e}")
        await db.races.update_one(
            {"id": race_id},
            {"$set": {"status": "error", "error": str(e)}}
        )

async def execute_agent_task(agent: Dict[str, Any], task: str) -> str:
    """Execute a single agent task using Groq"""
    system_prompt = agent.get('system_prompt', 'You are a helpful AI assistant.')
    
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": task}
    ]
    
    try:
        # Try Archestra first if available
        if ARCHESTRA_ENABLED and groq_client:
            payload = {
                "model": "groq/llama-3.3-70b-versatile",
                "messages": messages,
                "temperature": 0.7,
                "max_tokens": 2048
            }
            
            headers = {"Content-Type": "application/json"}
            if ARCHESTRA_AUTH_TOKEN:
                headers["Authorization"] = f"Bearer {ARCHESTRA_AUTH_TOKEN}"
            
            response = await archestra.client.post(
                "/v1/chat/completions",
                json=payload,
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                return data['choices'][0]['message']['content']
    except Exception as e:
        logger.warning(f"Archestra failed, falling back to Groq: {e}")
    
    # Fallback to Groq
    if not groq_client:
        raise HTTPException(500, "Groq API not configured")
    
    payload = {
        "model": "llama-3.3-70b-versatile",
        "messages": messages,
        "temperature": 0.7,
        "max_tokens": 2048
    }
    
    response = await groq_client.post("/chat/completions", json=payload)
    
    if response.status_code >= 400:
        raise HTTPException(response.status_code, f"Groq API error: {response.text}")
    
    data = response.json()
    return data['choices'][0]['message']['content']

@api_router.post("/races/{race_id}/complete")
async def complete_race(race_id: str, winner_id: str, results: List[Dict[str, Any]] = None):
    """Complete a race and declare winner"""
    end_time = datetime.now(timezone.utc)
    
    update_data = {
        "status": "finished",
        "winner_id": winner_id,
        "end_time": end_time.isoformat()
    }
    if results:
        update_data["results"] = results
    
    result = await db.races.update_one({"id": race_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Race not found")
    
    # Update winner stats
    await db.agents.update_one(
        {"id": winner_id},
        {
            "$inc": {"wins": 1, "total_races": 1},
            "$set": {"status": "idle"}
        }
    )
    
    # Update other agents
    race = await db.races.find_one({"id": race_id}, {"_id": 0})
    for agent_id in race.get('agent_ids', []):
        if agent_id != winner_id:
            await db.agents.update_one(
                {"id": agent_id},
                {
                    "$inc": {"total_races": 1},
                    "$set": {"status": "idle"}
                }
            )
    
    return {
        "message": "Race completed!",
        "race_id": race_id,
        "winner_id": winner_id,
        "end_time": end_time.isoformat()
    }

# ============================================
# CHAT ENDPOINTS (Via Archestra LLM Proxy)
# ============================================
async def stream_chat(agent_id: str, messages: List[Dict[str, str]]):
    """Stream chat completion via Archestra LLM Proxy or Groq API"""
    agent = await db.agents.find_one({"id": agent_id}, {"_id": 0})
    if not agent:
        yield f"data: {json.dumps({'error': 'Agent not found'})}\n\n"
        return
    
    if not ARCHESTRA_ENABLED and not GROQ_API_KEY:
        yield f"data: {json.dumps({'error': 'Neither Archestra nor Groq API is configured'})}\n\n"
        return
    
    # Prepare messages with system prompt
    system_message = {
        "role": "system",
        "content": agent.get('system_prompt', 'You are a helpful AI assistant.')
    }
    full_messages = [system_message] + messages
    
    try:
        start_time = datetime.now(timezone.utc)
        
        # Call LLM (Archestra or Groq)
        response = await archestra.chat_completion(
            prompt_id=agent.get('archestra_prompt_id', ''),
            messages=full_messages,
            stream=True
        )
        
        total_tokens = 0
        
        # Stream the response
        async for line in response.aiter_lines():
            if line.startswith('data: '):
                data = line[6:]
                if data == '[DONE]':
                    break
                try:
                    chunk = json.loads(data)
                    if chunk.get('choices'):
                        content = chunk['choices'][0].get('delta', {}).get('content', '')
                        if content:
                            total_tokens += len(content.split())
                            yield f"data: {json.dumps({'content': content, 'agent_id': agent_id})}\n\n"
                except json.JSONDecodeError:
                    continue
        
        # Update agent stats
        end_time = datetime.now(timezone.utc)
        response_time = (end_time - start_time).total_seconds() * 1000
        
        await db.agents.update_one(
            {"id": agent_id},
            {
                "$inc": {"tokens_used": total_tokens},
                "$set": {"avg_response_time": response_time}
            }
        )
        
        yield f"data: {json.dumps({'done': True, 'tokens': total_tokens, 'response_time_ms': response_time})}\n\n"
        
    except Exception as e:
        logger.error(f"Streaming error: {e}")
        yield f"data: {json.dumps({'error': str(e)})}\n\n"

@api_router.post("/chat")
async def chat_with_agent(request: ChatRequest):
    """Chat with an agent via Archestra"""
    messages = [{"role": m.role, "content": m.content} for m in request.messages]
    
    if request.stream:
        return StreamingResponse(
            stream_chat(request.agent_id, messages),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
            }
        )
    else:
        # Non-streaming response
        agent = await db.agents.find_one({"id": request.agent_id}, {"_id": 0})
        if not agent:
            raise HTTPException(status_code=404, detail="Agent not found")
        
        if not ARCHESTRA_ENABLED and not GROQ_API_KEY:
            raise HTTPException(503, "Neither Archestra nor Groq API is configured")
        
        system_message = {
            "role": "system",
            "content": agent.get('system_prompt', 'You are a helpful AI assistant.')
        }
        full_messages = [system_message] + messages
        
        try:
            response = await archestra.chat_completion(
                prompt_id=agent.get('archestra_prompt_id', ''),
                messages=full_messages,
                stream=False
            )
            
            data = response.json()
            return {
                "content": data['choices'][0]['message']['content'],
                "agent_id": request.agent_id,
                "tokens": data['usage']['total_tokens']
            }
        except Exception as e:
            raise HTTPException(500, f"Chat failed: {str(e)}")

# ============================================
# MCP TOOLS ENDPOINTS (Via Archestra)
# ============================================
@api_router.get("/mcp-tools", response_model=List[MCPTool])
async def get_mcp_tools():
    """Get all MCP tools from Archestra"""
    
    if not ARCHESTRA_ENABLED:
        # Return default tools if Archestra is disabled
        return [
            MCPTool(name="GitHub MCP", description="Repository management, PRs, Issues", 
                   icon="github", category="code", calls_today=142, avg_latency_ms=45.2),
            MCPTool(name="Memory MCP", description="Persistent agent memory", 
                   icon="brain", category="storage", calls_today=89, avg_latency_ms=12.5),
            MCPTool(name="File System", description="Read/write files, directory ops", 
                   icon="folder", category="data", calls_today=56, avg_latency_ms=15.3),
        ]
    
    # Get tools from Archestra
    try:
        servers = await archestra.list_mcp_servers()
        tools = []
        
        for server in servers:
            tool = MCPTool(
                archestra_server_id=server.get('id'),
                name=server.get('name', 'Unknown'),
                description=server.get('description', ''),
                icon="tool",  # Default icon
                category=server.get('category', 'general'),
                status="connected" if server.get('status') == 'running' else "disconnected",
                calls_today=server.get('metrics', {}).get('requests', 0),
                avg_latency_ms=server.get('metrics', {}).get('latency_ms', 0)
            )
            tools.append(tool)
        
        return tools
    except Exception as e:
        logger.error(f"Failed to get MCP tools: {e}")
        return []

# ============================================
# METRICS ENDPOINTS
# ============================================
@api_router.get("/metrics/dashboard")
async def get_dashboard_metrics():
    """Get dashboard metrics"""
    agents = await db.agents.find({}, {"_id": 0}).to_list(100)
    races = await db.races.find({}, {"_id": 0}).to_list(100)
    
    total_tokens = sum(a.get('tokens_used', 0) for a in agents)
    active_races = sum(1 for r in races if r.get('status') == 'racing')
    total_races = len(races)
    avg_response_time_sec = sum(a.get('avg_response_time', 0) for a in agents) / max(len(agents), 1)
    avg_response_time_ms = avg_response_time_sec * 1000  # Convert to milliseconds
    
    return {
        "agents_online": len(agents),
        "races_completed": sum(1 for r in races if r.get('status') == 'finished'),
        "active_races": active_races,
        "total_tokens": total_tokens,
        "avg_response_time_ms": round(avg_response_time_ms, 0),
        "total_cost": round(total_tokens * 0.00001, 4),  # Estimated cost
        "archestra_connected": ARCHESTRA_ENABLED
    }

@api_router.get("/metrics/leaderboard")
async def get_leaderboard():
    """Get agent leaderboard"""
    agents = await db.agents.find({}, {"_id": 0}).sort("wins", -1).to_list(10)
    
    leaderboard = []
    for i, agent in enumerate(agents):
        win_rate = (agent.get('wins', 0) / max(agent.get('total_races', 1), 1)) * 100
        leaderboard.append({
            "rank": i + 1,
            "agent_id": agent['id'],
            "id": agent['id'],
            "name": agent['name'],
            "avatar": agent.get('avatar', 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Robot_icon.svg/480px-Robot_icon.svg.png'),
            "wins": agent.get('wins', 0),
            "total_races": agent.get('total_races', 0),
            "win_rate": round(win_rate, 1),
            "tokens_used": agent.get('tokens_used', 0),
            "avg_response_time": agent.get('avg_response_time', 0),
            "performance_tier": agent.get('performance_tier', 'standard')
        })
    
    return leaderboard

# ============================================
# SEED DATA
# ============================================
@api_router.post("/seed")
async def seed_data():
    """Seed demo data"""
    # Create demo agents
    demo_agents = [
        {
            "name": "Turbo Racer",
            "model": "llama-3.3-70b-versatile",
            "system_prompt": "You are a high-performance AI racer optimized for speed and accuracy.",
            "performance_tier": "turbo",
            "avatar": "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=100&h=100&fit=crop"
        },
        {
            "name": "Nitro Runner",
            "model": "llama-3.3-70b-versatile",
            "system_prompt": "You are a balanced AI agent with excellent problem-solving skills.",
            "performance_tier": "nitro",
            "avatar": "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=100&h=100&fit=crop"
        },
        {
            "name": "Standard Bot",
            "model": "llama-3.3-70b-versatile",
            "system_prompt": "You are a reliable AI assistant ready to help.",
            "performance_tier": "standard",
            "avatar": "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=100&h=100&fit=crop"
        }
    ]
    
    for agent_data in demo_agents:
        agent_data.update({
            "id": str(uuid.uuid4()),
            "archestra_prompt_id": None,
            "tools": [],
            "total_races": 0,
            "wins": 0,
            "tokens_used": 0,
            "avg_response_time": 0.0,
            "status": "idle",
            "created_at": datetime.now(timezone.utc)
        })
        
        # Check if agent already exists
        existing = await db.agents.find_one({"name": agent_data["name"]})
        if not existing:
            await db.agents.insert_one(agent_data)
    
    return {"message": "Demo data seeded successfully!"}

# ============================================
# ROOT ENDPOINT
# ============================================
@api_router.get("/")
async def root():
    return {
        "message": "AgentPit API - Racing AI Agents at Full Speed!",
        "version": "2.0.0-archestra",
        "powered_by": "Archestra MCP Orchestration Platform",
        "archestra_connected": ARCHESTRA_ENABLED,
        "archestra_url": ARCHESTRA_URL
    }

# Include router
app.include_router(api_router)

# ============================================
# MAIN
# ============================================
if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get('BACKEND_PORT', 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
