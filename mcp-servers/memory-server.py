#!/usr/bin/env python3
"""
AgentPit Memory MCP Server
Powered by Archestra

This MCP server provides persistent memory and knowledge base capabilities
for AgentPit agents. Orchestrated via Archestra for security and observability.
"""

import asyncio
import json
import os
from pathlib import Path
from typing import Any
from datetime import datetime
from mcp.server.models import InitializationOptions
from mcp.server import NotificationOptions, Server
from mcp.server.stdio import stdio_server
from mcp.types import Tool, TextContent, Resource, ResourceTemplate

# Server metadata
SERVER_NAME = "agentpit-memory"
SERVER_VERSION = "1.0.0"

# Memory storage path
MEMORY_DIR = Path(os.environ.get("AGENTPIT_MEMORY_PATH", "./memory"))
MEMORY_DIR.mkdir(exist_ok=True)

# Create MCP server instance
app = Server(SERVER_NAME)

@app.list_resources()
async def list_resources() -> list[Resource]:
    """List all memory resources"""
    resources = []
    
    for memory_file in MEMORY_DIR.glob("*.json"):
        resources.append(Resource(
            uri=f"memory://{memory_file.stem}",
            name=memory_file.stem,
            mimeType="application/json",
            description=f"Memory: {memory_file.stem}"
        ))
    
    return resources

@app.list_resource_templates()
async def list_resource_templates() -> list[ResourceTemplate]:
    """List resource templates"""
    return [
        ResourceTemplate(
            uriTemplate="memory://{memory_id}",
            name="Agent Memory",
            mimeType="application/json",
            description="Access agent memory by ID"
        )
    ]

@app.list_tools()
async def list_tools() -> list[Tool]:
    """List all available memory tools"""
    return [
        Tool(
            name="memory_store",
            description="Store information in agent memory",
            inputSchema={
                "type": "object",
                "properties": {
                    "key": {
                        "type": "string",
                        "description": "Memory key/identifier"
                    },
                    "value": {
                        "type": "object",
                        "description": "Data to store"
                    },
                    "tags": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "Tags for categorization"
                    }
                },
                "required": ["key", "value"]
            }
        ),
        Tool(
            name="memory_recall",
            description="Retrieve information from agent memory",
            inputSchema={
                "type": "object",
                "properties": {
                    "key": {
                        "type": "string",
                        "description": "Memory key to retrieve"
                    }
                },
                "required": ["key"]
            }
        ),
        Tool(
            name="memory_search",
            description="Search through agent memory",
            inputSchema={
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "Search query"
                    },
                    "tags": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "Filter by tags"
                    }
                },
                "required": ["query"]
            }
        ),
        Tool(
            name="memory_delete",
            description="Delete a memory entry",
            inputSchema={
                "type": "object",
                "properties": {
                    "key": {
                        "type": "string",
                        "description": "Memory key to delete"
                    }
                },
                "required": ["key"]
            }
        )
    ]

@app.call_tool()
async def call_tool(name: str, arguments: Any) -> list[TextContent]:
    """Execute a memory tool"""
    
    if name == "memory_store":
        key = arguments["key"]
        value = arguments["value"]
        tags = arguments.get("tags", [])
        
        memory_entry = {
            "key": key,
            "value": value,
            "tags": tags,
            "timestamp": datetime.now().isoformat(),
            "server": SERVER_NAME
        }
        
        memory_file = MEMORY_DIR / f"{key}.json"
        with open(memory_file, "w") as f:
            json.dump(memory_entry, f, indent=2)
        
        return [TextContent(
            type="text",
            text=f"Memory stored: {key}"
        )]
    
    elif name == "memory_recall":
        key = arguments["key"]
        memory_file = MEMORY_DIR / f"{key}.json"
        
        if not memory_file.exists():
            return [TextContent(
                type="text",
                text=f"Memory not found: {key}"
            )]
        
        with open(memory_file, "r") as f:
            memory_entry = json.load(f)
        
        return [TextContent(
            type="text",
            text=json.dumps(memory_entry, indent=2)
        )]
    
    elif name == "memory_search":
        query = arguments["query"].lower()
        filter_tags = set(arguments.get("tags", []))
        
        results = []
        for memory_file in MEMORY_DIR.glob("*.json"):
            with open(memory_file, "r") as f:
                entry = json.load(f)
            
            # Check tag filter
            if filter_tags and not filter_tags.intersection(entry.get("tags", [])):
                continue
            
            # Search in key and value
            entry_str = json.dumps(entry).lower()
            if query in entry_str:
                results.append(entry)
        
        return [TextContent(
            type="text",
            text=json.dumps(results, indent=2)
        )]
    
    elif name == "memory_delete":
        key = arguments["key"]
        memory_file = MEMORY_DIR / f"{key}.json"
        
        if memory_file.exists():
            memory_file.unlink()
            return [TextContent(
                type="text",
                text=f"Memory deleted: {key}"
            )]
        else:
            return [TextContent(
                type="text",
                text=f"Memory not found: {key}"
            )]
    
    raise ValueError(f"Unknown tool: {name}")

async def main():
    """Run the Memory MCP server"""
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
