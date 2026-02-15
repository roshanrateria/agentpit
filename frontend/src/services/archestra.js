// Archestra API Service
// Integration with Archestra Platform via Backend Proxy (avoids CORS issues)

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
const API_BASE = `${BACKEND_URL}/api`;

class ArchestraService {
  constructor() {
    this.baseUrl = API_BASE;
    this.token = localStorage.getItem('archestra_token') || '';
  }

  // Set authentication token
  setToken(token) {
    this.token = token;
    localStorage.setItem('archestra_token', token);
  }

  // Get headers for API calls
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  // ==================== HEALTH CHECK ====================
  async healthCheck() {
    try {
      // Use backend proxy to avoid CORS issues
      const response = await fetch(`${this.baseUrl}/archestra/status`);
      const data = await response.json();
      const isHealthy = data.enabled && data.health?.status === 'ok';
      return {
        status: isHealthy ? 'healthy' : 'error',
        archestraStatus: data.health?.status,
        version: data.health?.version,
        name: data.health?.name,
        enabled: data.enabled,
        authenticated: data.authenticated
      };
    } catch (error) {
      return { status: 'error', error: error.message };
    }
  }

  // ==================== AGENTS (PROMPTS) ====================
  async listPrompts() {
    try {
      const response = await fetch(`${this.baseUrl}/api/prompts`, {
        headers: this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to list prompts:', error);
      return [];
    }
  }

  async createPrompt(name, systemPrompt, metadata = {}) {
    try {
      const response = await fetch(`${this.baseUrl}/api/prompts`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          name,
          systemPrompt,
          metadata,
        }),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to create prompt:', error);
      throw error;
    }
  }

  async getPrompt(promptId) {
    try {
      const response = await fetch(`${this.baseUrl}/api/prompts/${promptId}`, {
        headers: this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to get prompt:', error);
      throw error;
    }
  }

  async deletePrompt(promptId) {
    try {
      const response = await fetch(`${this.baseUrl}/api/prompts/${promptId}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      return response.ok;
    } catch (error) {
      console.error('Failed to delete prompt:', error);
      return false;
    }
  }

  // ==================== MCP SERVERS ====================
  async listMCPServers() {
    try {
      const response = await fetch(`${this.baseUrl}/api/mcp/servers`, {
        headers: this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to list MCP servers:', error);
      return [];
    }
  }

  async installMCPServer(serverConfig) {
    try {
      const response = await fetch(`${this.baseUrl}/api/mcp/servers`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(serverConfig),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to install MCP server:', error);
      throw error;
    }
  }

  // ==================== CHAT (LLM PROXY) ====================
  async chatCompletion(promptId, messages, stream = false) {
    const response = await fetch(`${this.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        ...this.getHeaders(),
        'X-Archestra-Prompt-Id': promptId,
      },
      body: JSON.stringify({
        model: 'groq/llama-3.3-70b-versatile',
        messages,
        stream,
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });
    return response;
  }

  // Stream chat completion
  async *streamChatCompletion(promptId, messages) {
    const response = await this.chatCompletion(promptId, messages, true);
    
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') return;
          
          try {
            const parsed = JSON.parse(data);
            yield parsed;
          } catch (e) {
            // Ignore parse errors
          }
        }
      }
    }
  }

  // ==================== A2A (AGENT-TO-AGENT) ====================
  async sendA2AMessage(promptId, message) {
    try {
      const response = await fetch(`${this.baseUrl}/v1/a2a/${promptId}`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: Date.now().toString(),
          method: 'message/send',
          params: {
            message: {
              parts: [{ kind: 'text', text: message }],
            },
          },
        }),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to send A2A message:', error);
      throw error;
    }
  }

  async getAgentCard(promptId) {
    try {
      const response = await fetch(`${this.baseUrl}/v1/a2a/${promptId}/.well-known/agent.json`, {
        headers: this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to get agent card:', error);
      return null;
    }
  }

  // ==================== MCP GATEWAY ====================
  async getMCPGatewayConfig(gatewayId) {
    try {
      const response = await fetch(`${this.baseUrl}/api/mcp/gateways/${gatewayId}`, {
        headers: this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to get MCP gateway config:', error);
      return null;
    }
  }

  async executeMCPTool(gatewayId, toolName, params) {
    try {
      const response = await fetch(`${this.baseUrl}/v1/mcp/${gatewayId}/tools/${toolName}`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ params }),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to execute MCP tool:', error);
      throw error;
    }
  }

  // ==================== METRICS & OBSERVABILITY ====================
  async getMetrics() {
    try {
      const response = await fetch(`${this.baseUrl}/api/metrics`, {
        headers: this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to get metrics:', error);
      return null;
    }
  }

  async getCosts() {
    try {
      const response = await fetch(`${this.baseUrl}/api/costs`, {
        headers: this.getHeaders(),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to get costs:', error);
      return null;
    }
  }

  // ==================== UTILITY ====================
  isAvailable() {
    return !!this.baseUrl;
  }

  // Get MCP configuration for external clients (Claude, Cursor, etc.)
  getMCPClientConfig(gatewayId) {
    return {
      mcpServers: {
        archestra: {
          url: `${this.baseUrl}/v1/mcp/${gatewayId}`,
          headers: this.token ? {
            Authorization: `Bearer ${this.token}`,
          } : {},
        },
      },
    };
  }
}

// Export singleton instance
export const archestraService = new ArchestraService();
export default archestraService;
