#!/usr/bin/env python3
"""
AgentPit GitHub MCP Server - Archestra Compatible
Powered by Archestra MCP Orchestrator

This MCP server provides GitHub integration via HTTP transport for Archestra deployment.
Supports SSE (Server-Sent Events) for real-time communication.
"""

import asyncio
import json
import os
from typing import Any
from mcp.server import Server
from mcp.server.sse import SseServerTransport
from mcp.types import Tool, TextContent
from starlette.applications import Starlette
from starlette.routing import Route, Mount
from starlette.responses import JSONResponse
import httpx

# Server metadata
SERVER_NAME = "agentpit-github"
SERVER_VERSION = "1.1.0"

# GitHub API configuration
GITHUB_TOKEN = os.environ.get("GITHUB_PERSONAL_ACCESS_TOKEN", "")
GITHUB_API_URL = "https://api.github.com"

# Create MCP server instance
server = Server(SERVER_NAME)

@server.list_tools()
async def list_tools() -> list[Tool]:
    """List all available GitHub tools"""
    return [
        Tool(
            name="github_search_repos",
            description="Search GitHub repositories by query",
            inputSchema={
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "Search query for repositories"
                    },
                    "sort": {
                        "type": "string",
                        "enum": ["stars", "forks", "updated"],
                        "description": "Sort criteria",
                        "default": "stars"
                    },
                    "limit": {
                        "type": "integer",
                        "description": "Maximum results to return",
                        "default": 10
                    }
                },
                "required": ["query"]
            }
        ),
        Tool(
            name="github_get_repo",
            description="Get detailed information about a GitHub repository",
            inputSchema={
                "type": "object",
                "properties": {
                    "owner": {
                        "type": "string",
                        "description": "Repository owner username"
                    },
                    "repo": {
                        "type": "string",
                        "description": "Repository name"
                    }
                },
                "required": ["owner", "repo"]
            }
        ),
        Tool(
            name="github_list_issues",
            description="List issues for a GitHub repository",
            inputSchema={
                "type": "object",
                "properties": {
                    "owner": {
                        "type": "string",
                        "description": "Repository owner username"
                    },
                    "repo": {
                        "type": "string",
                        "description": "Repository name"
                    },
                    "state": {
                        "type": "string",
                        "enum": ["open", "closed", "all"],
                        "description": "Issue state filter",
                        "default": "open"
                    }
                },
                "required": ["owner", "repo"]
            }
        ),
        Tool(
            name="github_create_issue",
            description="Create a new issue in a GitHub repository",
            inputSchema={
                "type": "object",
                "properties": {
                    "owner": {
                        "type": "string",
                        "description": "Repository owner username"
                    },
                    "repo": {
                        "type": "string",
                        "description": "Repository name"
                    },
                    "title": {
                        "type": "string",
                        "description": "Issue title"
                    },
                    "body": {
                        "type": "string",
                        "description": "Issue description"
                    }
                },
                "required": ["owner", "repo", "title"]
            }
        )
    ]

@server.call_tool()
async def call_tool(name: str, arguments: Any) -> list[TextContent]:
    """Execute a GitHub tool"""
    
    if not GITHUB_TOKEN:
        return [TextContent(
            type="text",
            text=json.dumps({"error": "GITHUB_PERSONAL_ACCESS_TOKEN not configured"})
        )]
    
    headers = {
        "Authorization": f"token {GITHUB_TOKEN}",
        "Accept": "application/vnd.github.v3+json"
    }
    
    async with httpx.AsyncClient() as client:
        if name == "github_search_repos":
            query = arguments["query"]
            sort = arguments.get("sort", "stars")
            limit = arguments.get("limit", 10)
            
            response = await client.get(
                f"{GITHUB_API_URL}/search/repositories",
                params={"q": query, "sort": sort, "per_page": limit},
                headers=headers
            )
            data = response.json()
            
            return [TextContent(
                type="text",
                text=json.dumps(data.get("items", []), indent=2)
            )]
            
        elif name == "github_get_repo":
            owner = arguments["owner"]
            repo = arguments["repo"]
            
            response = await client.get(
                f"{GITHUB_API_URL}/repos/{owner}/{repo}",
                headers=headers
            )
            data = response.json()
            
            return [TextContent(
                type="text",
                text=json.dumps(data, indent=2)
            )]
            
        elif name == "github_list_issues":
            owner = arguments["owner"]
            repo = arguments["repo"]
            state = arguments.get("state", "open")
            
            response = await client.get(
                f"{GITHUB_API_URL}/repos/{owner}/{repo}/issues",
                params={"state": state},
                headers=headers
            )
            data = response.json()
            
            return [TextContent(
                type="text",
                text=json.dumps(data, indent=2)
            )]
            
        elif name == "github_create_issue":
            owner = arguments["owner"]
            repo = arguments["repo"]
            title = arguments["title"]
            body = arguments.get("body", "")
            
            response = await client.post(
                f"{GITHUB_API_URL}/repos/{owner}/{repo}/issues",
                json={"title": title, "body": body},
                headers=headers
            )
            data = response.json()
            
            return [TextContent(
                type="text",
                text=json.dumps(data, indent=2)
            )]
    
    raise ValueError(f"Unknown tool: {name}")

# Create SSE transport for Archestra
sse = SseServerTransport("/messages/")

async def handle_sse(request):
    """Handle SSE connections"""
    async with sse.connect_sse(
        request.scope, request.receive, request._send
    ) as (read_stream, write_stream):
        await server.run(
            read_stream,
            write_stream,
            server.create_initialization_options()
        )

async def health_check(request):
    """Health check endpoint"""
    return JSONResponse({
        "status": "healthy",
        "server": SERVER_NAME,
        "version": SERVER_VERSION,
        "archestra_ready": True
    })

# Create Starlette app
starlette_app = Starlette(
    debug=False,
    routes=[
        Route("/health", health_check),
        Route("/sse", handle_sse),
        Mount("/messages/", app=sse.handle_post_message),
    ]
)

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", "3000"))
    uvicorn.run(starlette_app, host="0.0.0.0", port=port)
