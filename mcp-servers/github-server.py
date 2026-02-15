#!/usr/bin/env python3
"""
AgentPit GitHub MCP Server
Powered by Archestra

This MCP server provides GitHub integration tools for AgentPit agents.
Deployed and orchestrated via Archestra for centralized management,
security, and observability.
"""

import asyncio
import json
import os
from typing import Any
from mcp.server.models import InitializationOptions
from mcp.server import NotificationOptions, Server
from mcp.server.stdio import stdio_server
from mcp.types import Tool, TextContent
import httpx

# Server metadata
SERVER_NAME = "agentpit-github"
SERVER_VERSION = "1.0.0"

# GitHub API configuration
GITHUB_TOKEN = os.environ.get("GITHUB_PERSONAL_ACCESS_TOKEN", "")
GITHUB_API_URL = "https://api.github.com"

# Create MCP server instance
app = Server(SERVER_NAME)

@app.list_tools()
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

@app.call_tool()
async def call_tool(name: str, arguments: Any) -> list[TextContent]:
    """Execute a GitHub tool"""
    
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

async def main():
    """Run the GitHub MCP server"""
    async with stdio_server() as (read_stream, write_stream):
        await app.run(
            read_stream,
            write_stream,
            InitializationOptions(
                server_name=SERVER_NAME,
                server_version=SERVER_VERSION,
                capabilities=app.get_capabilities(
                    notification_options=NotificationOptions(),
                    experimental_capabilities={}
                )
            )
        )

if __name__ == "__main__":
    asyncio.run(main())
