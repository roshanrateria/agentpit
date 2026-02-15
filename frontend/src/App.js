import { useState, useEffect, useCallback } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Gauge, Users, Trophy, Zap, Activity, MessageSquare, 
  Settings, ChevronRight, Plus, Play, Pause, Trash2,
  Github, Cloud, Database, BarChart3, Folder, Bot,
  Clock, DollarSign, Cpu, Send, X, Menu, Home,
  Flag, Timer, Award, TrendingUp, Wrench, Server, ExternalLink
} from "lucide-react";
import { archestraService } from "@/services/archestra";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const ARCHESTRA_UI_URL = process.env.REACT_APP_ARCHESTRA_UI_URL || 'http://localhost:3001';

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } }
};

// ==================== ARCHESTRA STATUS COMPONENT ====================
const ArchestraStatus = () => {
  const [status, setStatus] = useState('checking');
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const health = await archestraService.healthCheck();
        setStatus(health.status === 'healthy' ? 'connected' : 'error');
      } catch (error) {
        setStatus('error');
      }
    };
    
    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = () => {
    switch (status) {
      case 'connected': return 'text-accent-lime';
      case 'checking': return 'text-accent-warning';
      case 'error': return 'text-accent-danger';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'connected': return 'Archestra Online';
      case 'checking': return 'Connecting...';
      case 'error': return 'Archestra Offline';
      default: return 'Unknown';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDetails(!showDetails)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border hover:bg-surface/80 transition-colors"
      >
        <Server className={`w-4 h-4 ${getStatusColor()}`} />
        <span className={`text-xs font-medium ${getStatusColor()}`}>
          {getStatusText()}
        </span>
      </button>
      
      {showDetails && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="absolute right-0 top-full mt-2 w-64 p-4 bg-surface border border-border rounded-lg shadow-xl z-50"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="font-medium text-sm">Archestra Platform</span>
            <Badge variant={status === 'connected' ? 'default' : 'destructive'}>
              {status}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            MCP Orchestration, LLM Proxy, and Agent Management
          </p>
          <a
            href={ARCHESTRA_UI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full px-3 py-2 bg-primary text-primary-foreground rounded text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Open Archestra UI
          </a>
        </motion.div>
      )}
    </div>
  );
};

// ==================== HERO LANDING PAGE ====================
const LandingPage = ({ onEnter }) => {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 grid-bg opacity-50" />
      <div className="absolute inset-0 mesh-gradient" />
      
      {/* Hero Image Overlay */}
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1764258560163-198782335017?w=1920')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/80 to-background" />
      
      <div className="relative z-10 container mx-auto px-6 py-20 min-h-screen flex flex-col justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl"
        >
          {/* Badge */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-full mb-8"
          >
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="font-mono text-sm text-primary">POWERED BY ARCHESTRA MCP</span>
          </motion.div>
          
          {/* Main Heading */}
          <h1 className="font-heading font-black text-6xl md:text-8xl lg:text-9xl tracking-tighter uppercase mb-6 leading-none">
            <span className="text-white">AGENT</span>
            <span className="text-primary neon-text">PIT</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mb-8 font-light">
            The <span className="text-primary">Formula 1 Pit Wall</span> for your AI Agents. 
            Monitor, orchestrate, and race your agents through tasks at blazing speed.
          </p>
          
          {/* Stats Row */}
          <div className="flex flex-wrap gap-8 mb-12">
            {[
              { label: "Avg Response", value: "45ms", icon: Zap },
              { label: "Active Agents", value: "∞", icon: Bot },
              { label: "MCP Tools", value: "100+", icon: Wrench },
            ].map((stat, i) => (
              <motion.div 
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="w-12 h-12 rounded-lg bg-surface border border-border flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
          
          {/* CTA Buttons */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex flex-wrap gap-4"
          >
            <Button 
              onClick={onEnter}
              data-testid="enter-dashboard-btn"
              className="btn-racing bg-primary text-primary-foreground font-bold uppercase tracking-wider px-8 py-6 text-lg"
            >
              <span>Enter Pit Lane</span>
              <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              variant="outline"
              data-testid="learn-more-btn"
              className="btn-racing border-white/20 text-white uppercase tracking-wider px-8 py-6 text-lg hover:bg-white/10"
            >
              <span>Learn More</span>
            </Button>
          </motion.div>
        </motion.div>
        
        {/* Floating Tech Badges */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-10 right-10 hidden lg:flex flex-col gap-2"
        >
          {["GROQ LPU", "MCP NATIVE", "REAL-TIME"].map((tech, i) => (
            <div key={tech} className="px-3 py-1 bg-surface/80 border border-border rounded text-xs font-mono text-muted-foreground">
              {tech}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

// ==================== NAVIGATION ====================
const Navigation = ({ activeTab, setActiveTab }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const navItems = [
    { id: "dashboard", label: "Race Control", icon: Gauge },
    { id: "agents", label: "Garage", icon: Bot },
    { id: "races", label: "Races", icon: Flag },
    { id: "tools", label: "MCP Tools", icon: Wrench },
    { id: "chat", label: "Comms", icon: MessageSquare },
  ];
  
  return (
    <nav className="glass sticky top-0 z-50 border-b border-white/10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Gauge className="w-5 h-5 text-primary" />
            </div>
            <div>
              <span className="font-heading font-bold text-xl uppercase tracking-tight">
                Agent<span className="text-primary">Pit</span>
              </span>
            </div>
          </div>
          
          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                data-testid={`nav-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded transition-all ${
                  activeTab === item.id 
                    ? "bg-primary/10 text-primary border border-primary/30" 
                    : "text-muted-foreground hover:text-white hover:bg-white/5"
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span className="text-sm font-medium uppercase tracking-wider">{item.label}</span>
              </button>
            ))}
          </div>
          
          {/* Archestra Status - Desktop */}
          <div className="hidden md:block">
            <ArchestraStatus />
          </div>
          
          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-btn"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
        
        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-white/10 py-4"
            >
              {navItems.map((item) => (
                <button
                  key={item.id}
                  data-testid={`mobile-nav-${item.id}`}
                  onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                  className={`flex items-center gap-3 w-full px-4 py-3 rounded transition-all ${
                    activeTab === item.id 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:text-white"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="uppercase tracking-wider">{item.label}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

// ==================== METRIC CARD ====================
const MetricCard = ({ title, value, subtitle, icon: Icon, trend, color = "primary" }) => {
  const colors = {
    primary: "text-primary",
    lime: "text-accent-lime",
    danger: "text-accent-danger",
    warning: "text-accent-warning",
  };
  
  return (
    <motion.div variants={fadeInUp} className="racing-card p-6">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-lg bg-${color === 'primary' ? 'primary' : `accent-${color}`}/10 flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${colors[color]}`} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-mono ${trend > 0 ? 'text-accent-lime' : 'text-accent-danger'}`}>
            <TrendingUp className={`w-3 h-3 ${trend < 0 ? 'rotate-180' : ''}`} />
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="font-mono text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-xs text-muted-foreground uppercase tracking-wider">{title}</div>
      {subtitle && <div className="text-xs text-muted-foreground mt-1">{subtitle}</div>}
    </motion.div>
  );
};

// ==================== DASHBOARD ====================
const Dashboard = ({ metrics, agents, onRefresh }) => {
  return (
    <motion.div 
      variants={stagger}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-bold text-3xl uppercase tracking-tight">Race Control</h2>
          <p className="text-muted-foreground text-sm">Real-time monitoring and orchestration</p>
        </div>
        <Button 
          onClick={onRefresh}
          variant="outline" 
          size="sm"
          data-testid="refresh-dashboard-btn"
          className="border-white/20 hover:bg-white/10"
        >
          <Activity className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Active Agents"
          value={metrics.total_agents || 0}
          subtitle={`${metrics.racing_agents || 0} currently racing`}
          icon={Bot}
          color="primary"
        />
        <MetricCard 
          title="Total Races"
          value={metrics.total_races || 0}
          subtitle={`${metrics.active_races || 0} in progress`}
          icon={Flag}
          color="lime"
        />
        <MetricCard 
          title="Tokens Used"
          value={metrics.total_tokens?.toLocaleString() || 0}
          subtitle={`$${metrics.estimated_cost || 0} estimated`}
          icon={Zap}
          color="warning"
        />
        <MetricCard 
          title="Avg Latency"
          value={`${metrics.avg_latency_ms || 0}ms`}
          subtitle={`${metrics.total_tool_calls || 0} tool calls`}
          icon={Timer}
          color="primary"
        />
      </div>
      
      {/* Leaderboard & Agent Tiers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaderboard */}
        <motion.div variants={fadeInUp} className="lg:col-span-2 racing-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-heading font-bold text-xl uppercase tracking-tight flex items-center gap-2">
              <Trophy className="w-5 h-5 text-accent-lime" />
              Leaderboard
            </h3>
          </div>
          <div className="space-y-2">
            {agents.slice(0, 5).map((agent, i) => (
              <div 
                key={agent.id}
                data-testid={`leaderboard-agent-${i}`}
                className="leaderboard-row flex items-center gap-4 p-3 rounded bg-surface/50"
              >
                <div className={`w-8 h-8 rounded flex items-center justify-center font-heading font-bold ${
                  i === 0 ? 'bg-accent-lime/20 text-accent-lime' : 
                  i === 1 ? 'bg-primary/20 text-primary' : 
                  i === 2 ? 'bg-accent-warning/20 text-accent-warning' : 
                  'bg-muted text-muted-foreground'
                }`}>
                  {i + 1}
                </div>
                <img 
                  src={agent.avatar} 
                  alt={agent.name}
                  className="w-10 h-10 rounded-lg object-cover border border-white/10"
                />
                <div className="flex-1">
                  <div className="font-medium text-white">{agent.name}</div>
                  <div className="text-xs text-muted-foreground font-mono">
                    {agent.wins || 0}W / {agent.total_races || 0}R
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-lg font-bold text-primary">
                    {agent.win_rate || 0}%
                  </div>
                  <div className="text-xs text-muted-foreground">WIN RATE</div>
                </div>
              </div>
            ))}
            {agents.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No agents yet. Create your first agent in the Garage!
              </div>
            )}
          </div>
        </motion.div>
        
        {/* Agent Tiers */}
        <motion.div variants={fadeInUp} className="racing-card p-6">
          <h3 className="font-heading font-bold text-xl uppercase tracking-tight mb-6 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-primary" />
            Performance Tiers
          </h3>
          <div className="space-y-4">
            {[
              { tier: "TURBO", count: metrics.agents_by_tier?.turbo || 0, color: "bg-primary", desc: "Max Speed" },
              { tier: "NITRO", count: metrics.agents_by_tier?.nitro || 0, color: "bg-accent-lime", desc: "Balanced" },
              { tier: "STANDARD", count: metrics.agents_by_tier?.standard || 0, color: "bg-accent-warning", desc: "Economy" },
            ].map((item) => (
              <div key={item.tier} className="flex items-center gap-4">
                <div className={`w-3 h-3 rounded-full ${item.color}`} />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm text-white">{item.tier}</span>
                    <span className="font-mono text-xl font-bold text-white">{item.count}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

// ==================== AGENT GARAGE ====================
const AgentGarage = ({ agents, onCreateAgent, onDeleteAgent, onRefresh }) => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newAgent, setNewAgent] = useState({
    name: "",
    model: "llama-3.3-70b-versatile",
    system_prompt: "You are a helpful AI racing agent.",
    performance_tier: "turbo",
    tools: []
  });
  
  const handleCreate = async () => {
    if (!newAgent.name) {
      toast.error("Agent name is required");
      return;
    }
    await onCreateAgent(newAgent);
    setIsCreateOpen(false);
    setNewAgent({
      name: "",
      model: "llama-3.3-70b-versatile",
      system_prompt: "You are a helpful AI racing agent.",
      performance_tier: "turbo",
      tools: []
    });
  };
  
  const tierColors = {
    turbo: "bg-primary/20 text-primary border-primary/30",
    nitro: "bg-accent-lime/20 text-accent-lime border-accent-lime/30",
    standard: "bg-accent-warning/20 text-accent-warning border-accent-warning/30",
  };
  
  const statusColors = {
    idle: "bg-muted-foreground",
    racing: "bg-primary animate-pulse",
    pit_stop: "bg-accent-warning",
  };
  
  return (
    <motion.div 
      variants={stagger}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-bold text-3xl uppercase tracking-tight">Agent Garage</h2>
          <p className="text-muted-foreground text-sm">Create and configure your racing agents</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={onRefresh}
            variant="outline" 
            size="sm"
            className="border-white/20 hover:bg-white/10"
          >
            <Activity className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button 
                data-testid="create-agent-btn"
                className="btn-racing bg-primary text-primary-foreground"
              >
                <span className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  New Agent
                </span>
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10 max-w-md">
              <DialogHeader>
                <DialogTitle className="font-heading text-2xl uppercase">Create New Agent</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">Agent Name</Label>
                  <Input 
                    data-testid="agent-name-input"
                    value={newAgent.name}
                    onChange={(e) => setNewAgent({...newAgent, name: e.target.value})}
                    placeholder="Turbo-X1"
                    className="bg-surface border-white/10 mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">Performance Tier</Label>
                  <Select 
                    value={newAgent.performance_tier}
                    onValueChange={(v) => setNewAgent({...newAgent, performance_tier: v})}
                  >
                    <SelectTrigger data-testid="agent-tier-select" className="bg-surface border-white/10 mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-white/10">
                      <SelectItem value="turbo">TURBO - Max Speed</SelectItem>
                      <SelectItem value="nitro">NITRO - Balanced</SelectItem>
                      <SelectItem value="standard">STANDARD - Economy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">System Prompt</Label>
                  <Textarea 
                    data-testid="agent-prompt-input"
                    value={newAgent.system_prompt}
                    onChange={(e) => setNewAgent({...newAgent, system_prompt: e.target.value})}
                    placeholder="You are a helpful AI assistant..."
                    className="bg-surface border-white/10 mt-1 min-h-[100px]"
                  />
                </div>
                <Button 
                  data-testid="submit-create-agent"
                  onClick={handleCreate}
                  className="w-full btn-racing bg-primary text-primary-foreground"
                >
                  <span>Create Agent</span>
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {agents.map((agent, i) => (
          <motion.div 
            key={agent.id}
            variants={fadeInUp}
            data-testid={`agent-card-${i}`}
            className="racing-card p-6 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img 
                    src={agent.avatar} 
                    alt={agent.name}
                    className="w-14 h-14 rounded-lg object-cover border border-white/10"
                  />
                  <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-card ${statusColors[agent.status]}`} />
                </div>
                <div>
                  <h4 className="font-heading font-bold text-lg uppercase">{agent.name}</h4>
                  <Badge className={`${tierColors[agent.performance_tier]} border text-xs`}>
                    {agent.performance_tier}
                  </Badge>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon"
                data-testid={`delete-agent-${i}`}
                onClick={() => onDeleteAgent(agent.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-accent-danger hover:text-accent-danger hover:bg-accent-danger/10"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-surface rounded p-3">
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Races</div>
                <div className="font-mono text-xl font-bold text-white">{agent.total_races || 0}</div>
              </div>
              <div className="bg-surface rounded p-3">
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Wins</div>
                <div className="font-mono text-xl font-bold text-accent-lime">{agent.wins || 0}</div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Tokens Used</span>
                <span className="font-mono text-white">{(agent.tokens_used || 0).toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Avg Response</span>
                <span className="font-mono text-primary">{((agent.avg_response_time || 0) * 1000).toFixed(0)}ms</span>
              </div>
            </div>
          </motion.div>
        ))}
        
        {agents.length === 0 && (
          <motion.div 
            variants={fadeInUp}
            className="col-span-full racing-card p-12 text-center"
          >
            <Bot className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-heading text-xl uppercase mb-2">No Agents Yet</h3>
            <p className="text-muted-foreground mb-4">Create your first racing agent to get started</p>
            <Button 
              onClick={() => setIsCreateOpen(true)}
              className="btn-racing bg-primary text-primary-foreground"
            >
              <span className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Create First Agent
              </span>
            </Button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

// ==================== MCP TOOLS ====================
const MCPTools = ({ tools, onRefresh }) => {
  const iconMap = {
    github: Github,
    folder: Folder,
    cloud: Cloud,
    'message-square': MessageSquare,
    database: Database,
    'bar-chart': BarChart3,
  };
  
  const categoryColors = {
    code: "bg-primary/20 text-primary",
    data: "bg-accent-lime/20 text-accent-lime",
    communication: "bg-accent-warning/20 text-accent-warning",
    analytics: "bg-purple-500/20 text-purple-400",
  };
  
  return (
    <motion.div 
      variants={stagger}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-bold text-3xl uppercase tracking-tight">MCP Tools</h2>
          <p className="text-muted-foreground text-sm">Connected Model Context Protocol servers</p>
        </div>
        <Button 
          onClick={onRefresh}
          variant="outline" 
          size="sm"
          className="border-white/20 hover:bg-white/10"
        >
          <Activity className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>
      
      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((tool, i) => {
          const IconComponent = iconMap[tool.icon] || Wrench;
          return (
            <motion.div 
              key={tool.id}
              variants={fadeInUp}
              data-testid={`mcp-tool-${i}`}
              className="racing-card p-6 group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-lg ${categoryColors[tool.category]} flex items-center justify-center`}>
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-heading font-bold text-lg uppercase">{tool.name}</h4>
                    <Badge variant="outline" className="text-xs border-white/10">
                      {tool.category}
                    </Badge>
                  </div>
                </div>
                <div className={`w-3 h-3 rounded-full ${
                  tool.status === 'connected' ? 'bg-accent-lime' : 
                  tool.status === 'error' ? 'bg-accent-danger' : 'bg-muted-foreground'
                }`} />
              </div>
              
              <p className="text-sm text-muted-foreground mb-4">{tool.description}</p>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-surface rounded p-3">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Calls Today</div>
                  <div className="font-mono text-xl font-bold text-white">{tool.calls_today}</div>
                </div>
                <div className="bg-surface rounded p-3">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Latency</div>
                  <div className="font-mono text-xl font-bold text-primary">{tool.avg_latency_ms}ms</div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
      
      {/* Archestra Integration Notice */}
      <motion.div variants={fadeInUp} className="racing-card p-6 border-primary/30">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
            <Gauge className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h4 className="font-heading font-bold text-lg uppercase mb-2">Powered by Archestra</h4>
            <p className="text-sm text-muted-foreground mb-4">
              AgentPit leverages Archestra's MCP-native platform for secure, scalable agent orchestration. 
              Deploy your own MCP servers and connect them seamlessly.
            </p>
            <div className="flex flex-wrap gap-2">
              {["Private Registry", "Auto-Scaling", "Security Guardrails", "Cost Control"].map((feature) => (
                <Badge key={feature} variant="outline" className="border-primary/30 text-primary text-xs">
                  {feature}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ==================== RACES ====================
const Races = ({ races, agents, onCreateRace, onStartRace, onRefresh }) => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newRace, setNewRace] = useState({
    name: "",
    task: "",
    agent_ids: []
  });
  
  const handleCreate = async () => {
    if (!newRace.name || !newRace.task || newRace.agent_ids.length < 2) {
      toast.error("Please fill all fields and select at least 2 agents");
      return;
    }
    await onCreateRace(newRace);
    setIsCreateOpen(false);
    setNewRace({ name: "", task: "", agent_ids: [] });
  };
  
  const toggleAgent = (agentId) => {
    setNewRace(prev => ({
      ...prev,
      agent_ids: prev.agent_ids.includes(agentId) 
        ? prev.agent_ids.filter(id => id !== agentId)
        : [...prev.agent_ids, agentId]
    }));
  };
  
  const statusColors = {
    pending: "bg-muted-foreground",
    racing: "bg-primary animate-pulse",
    finished: "bg-accent-lime",
  };
  
  return (
    <motion.div 
      variants={stagger}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-bold text-3xl uppercase tracking-tight">Race Track</h2>
          <p className="text-muted-foreground text-sm">Create and manage agent races</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={onRefresh}
            variant="outline" 
            size="sm"
            className="border-white/20 hover:bg-white/10"
          >
            <Activity className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button 
                data-testid="create-race-btn"
                className="btn-racing bg-accent-lime text-black"
                disabled={agents.length < 2}
              >
                <span className="flex items-center gap-2">
                  <Flag className="w-4 h-4" />
                  New Race
                </span>
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10 max-w-lg">
              <DialogHeader>
                <DialogTitle className="font-heading text-2xl uppercase">Create New Race</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">Race Name</Label>
                  <Input 
                    data-testid="race-name-input"
                    value={newRace.name}
                    onChange={(e) => setNewRace({...newRace, name: e.target.value})}
                    placeholder="Sprint Challenge #1"
                    className="bg-surface border-white/10 mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">Task / Challenge</Label>
                  <Textarea 
                    data-testid="race-task-input"
                    value={newRace.task}
                    onChange={(e) => setNewRace({...newRace, task: e.target.value})}
                    placeholder="Write a Python function that..."
                    className="bg-surface border-white/10 mt-1 min-h-[80px]"
                  />
                </div>
                <div>
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">
                    Select Racers (min 2)
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    {agents.map((agent) => (
                      <button
                        key={agent.id}
                        onClick={() => toggleAgent(agent.id)}
                        className={`p-3 rounded border transition-all text-left ${
                          newRace.agent_ids.includes(agent.id)
                            ? 'bg-primary/20 border-primary'
                            : 'bg-surface border-white/10 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <img src={agent.avatar} alt={agent.name} className="w-8 h-8 rounded" />
                          <span className="font-medium text-sm">{agent.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <Button 
                  data-testid="submit-create-race"
                  onClick={handleCreate}
                  className="w-full btn-racing bg-accent-lime text-black"
                  disabled={newRace.agent_ids.length < 2}
                >
                  <span>Start Your Engines</span>
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      {/* Races List */}
      <div className="space-y-4">
        {races.map((race, i) => {
          const raceAgents = agents.filter(a => race.agent_ids?.includes(a.id));
          return (
            <motion.div 
              key={race.id}
              variants={fadeInUp}
              data-testid={`race-card-${i}`}
              className="racing-card p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${statusColors[race.status]}`} />
                  <div>
                    <h4 className="font-heading font-bold text-xl uppercase">{race.name}</h4>
                    <Badge variant="outline" className="text-xs border-white/10 uppercase">
                      {race.status}
                    </Badge>
                  </div>
                </div>
                {race.status === 'pending' && (
                  <Button 
                    data-testid={`start-race-${i}`}
                    onClick={() => onStartRace(race.id)}
                    className="btn-racing bg-accent-lime text-black"
                    size="sm"
                  >
                    <span className="flex items-center gap-2">
                      <Play className="w-4 h-4" />
                      Start
                    </span>
                  </Button>
                )}
              </div>
              
              <p className="text-sm text-muted-foreground mb-4 bg-surface p-3 rounded font-mono">
                {race.task}
              </p>
              
              {/* Racers */}
              <div className="flex items-center gap-4">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Racers:</span>
                <div className="flex -space-x-2">
                  {raceAgents.map((agent) => (
                    <img 
                      key={agent.id}
                      src={agent.avatar}
                      alt={agent.name}
                      title={agent.name}
                      className="w-8 h-8 rounded-full border-2 border-card"
                    />
                  ))}
                </div>
                {race.winner_id && (
                  <div className="flex items-center gap-2 ml-auto">
                    <Trophy className="w-4 h-4 text-accent-lime" />
                    <span className="text-sm text-accent-lime font-mono">
                      {agents.find(a => a.id === race.winner_id)?.name || 'Winner'}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
        
        {races.length === 0 && (
          <motion.div 
            variants={fadeInUp}
            className="racing-card p-12 text-center"
          >
            <Flag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-heading text-xl uppercase mb-2">No Races Yet</h3>
            <p className="text-muted-foreground mb-4">Create your first race to see agents compete</p>
            {agents.length < 2 ? (
              <p className="text-accent-warning text-sm">You need at least 2 agents to start a race</p>
            ) : (
              <Button 
                onClick={() => setIsCreateOpen(true)}
                className="btn-racing bg-accent-lime text-black"
              >
                <span className="flex items-center gap-2">
                  <Flag className="w-4 h-4" />
                  Create First Race
                </span>
              </Button>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

// ==================== CHAT INTERFACE ====================
const ChatInterface = ({ agents, onSendMessage }) => {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const handleSend = async () => {
    if (!input.trim() || !selectedAgent || isLoading) return;
    
    const userMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    
    try {
      const response = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: selectedAgent.id,
          messages: [...messages, userMessage],
          stream: true
        })
      });
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";
      
      setMessages(prev => [...prev, { role: "assistant", content: "", loading: true }]);
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                assistantContent += data.content;
                setMessages(prev => {
                  const newMessages = [...prev];
                  newMessages[newMessages.length - 1] = { 
                    role: "assistant", 
                    content: assistantContent,
                    loading: false 
                  };
                  return newMessages;
                });
              }
              if (data.error) {
                toast.error(data.error);
              }
            } catch (e) {}
          }
        }
      }
    } catch (error) {
      toast.error("Failed to send message");
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <motion.div 
      variants={stagger}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      {/* Header */}
      <div>
        <h2 className="font-heading font-bold text-3xl uppercase tracking-tight">Agent Comms</h2>
        <p className="text-muted-foreground text-sm">Chat with your racing agents</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Agent Selector */}
        <motion.div variants={fadeInUp} className="racing-card p-4">
          <h3 className="font-heading font-bold uppercase text-sm mb-4 text-muted-foreground">Select Agent</h3>
          <div className="space-y-2">
            {agents.map((agent) => (
              <button
                key={agent.id}
                data-testid={`select-chat-agent-${agent.id}`}
                onClick={() => { setSelectedAgent(agent); setMessages([]); }}
                className={`w-full p-3 rounded flex items-center gap-3 transition-all ${
                  selectedAgent?.id === agent.id
                    ? 'bg-primary/20 border border-primary'
                    : 'bg-surface border border-transparent hover:border-white/20'
                }`}
              >
                <img src={agent.avatar} alt={agent.name} className="w-10 h-10 rounded-lg" />
                <div className="text-left">
                  <div className="font-medium text-sm">{agent.name}</div>
                  <div className="text-xs text-muted-foreground">{agent.performance_tier}</div>
                </div>
              </button>
            ))}
            {agents.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                Create agents in the Garage first
              </p>
            )}
          </div>
        </motion.div>
        
        {/* Chat Area */}
        <motion.div variants={fadeInUp} className="lg:col-span-3 racing-card flex flex-col h-[600px]">
          {selectedAgent ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-white/10 flex items-center gap-3">
                <img src={selectedAgent.avatar} alt={selectedAgent.name} className="w-10 h-10 rounded-lg" />
                <div>
                  <div className="font-heading font-bold uppercase">{selectedAgent.name}</div>
                  <div className="text-xs text-muted-foreground font-mono">{selectedAgent.model}</div>
                </div>
              </div>
              
              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Start a conversation with {selectedAgent.name}</p>
                    </div>
                  )}
                  {messages.map((msg, i) => (
                    <div 
                      key={i}
                      data-testid={`chat-message-${i}`}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] p-4 rounded-lg ${
                        msg.role === 'user' 
                          ? 'chat-bubble-user' 
                          : 'chat-bubble-agent'
                      }`}>
                        {msg.loading ? (
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                          </div>
                        ) : (
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              
              {/* Input */}
              <div className="p-4 border-t border-white/10">
                <div className="flex gap-2">
                  <Input 
                    data-testid="chat-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type your message..."
                    className="bg-surface border-white/10"
                    disabled={isLoading}
                  />
                  <Button 
                    data-testid="chat-send-btn"
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    className="btn-racing bg-primary text-primary-foreground"
                  >
                    <span><Send className="w-4 h-4" /></span>
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Bot className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Select an agent to start chatting</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

// ==================== MAIN APP ====================
function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [agents, setAgents] = useState([]);
  const [races, setRaces] = useState([]);
  const [tools, setTools] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [loading, setLoading] = useState(true);
  
  const fetchData = useCallback(async () => {
    try {
      const [agentsRes, racesRes, toolsRes, metricsRes, leaderboardRes] = await Promise.all([
        axios.get(`${API}/agents`),
        axios.get(`${API}/races`),
        axios.get(`${API}/mcp-tools`),
        axios.get(`${API}/metrics/dashboard`),
        axios.get(`${API}/metrics/leaderboard`)
      ]);
      
      setAgents(leaderboardRes.data.length > 0 ? leaderboardRes.data : agentsRes.data);
      setRaces(racesRes.data);
      setTools(toolsRes.data);
      setMetrics(metricsRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  const handleCreateAgent = async (agentData) => {
    try {
      await axios.post(`${API}/agents`, agentData);
      toast.success("Agent created successfully!");
      fetchData();
    } catch (error) {
      toast.error("Failed to create agent");
    }
  };
  
  const handleDeleteAgent = async (agentId) => {
    try {
      await axios.delete(`${API}/agents/${agentId}`);
      toast.success("Agent deleted");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete agent");
    }
  };
  
  const handleCreateRace = async (raceData) => {
    try {
      await axios.post(`${API}/races`, raceData);
      toast.success("Race created!");
      fetchData();
    } catch (error) {
      toast.error("Failed to create race");
    }
  };
  
  const handleStartRace = async (raceId) => {
    try {
      await axios.post(`${API}/races/${raceId}/start`);
      toast.success("Race started! 🏁");
      fetchData();
    } catch (error) {
      toast.error("Failed to start race");
    }
  };
  
  const handleSeedData = async () => {
    try {
      await axios.post(`${API}/seed`);
      toast.success("Demo data seeded!");
      fetchData();
    } catch (error) {
      toast.error("Failed to seed data");
    }
  };
  
  if (showLanding) {
    return (
      <>
        <LandingPage onEnter={() => setShowLanding(false)} />
        <Toaster position="bottom-right" theme="dark" />
      </>
    );
  }
  
  return (
    <div className="min-h-screen bg-background">
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="container mx-auto px-4 py-8">
        {/* Seed Data Button (for demo) */}
        {agents.length === 0 && !loading && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 racing-card border-accent-warning/30 flex items-center justify-between"
          >
            <div>
              <h4 className="font-heading font-bold uppercase text-accent-warning">Demo Mode</h4>
              <p className="text-sm text-muted-foreground">Load sample agents and data to explore the dashboard</p>
            </div>
            <Button 
              data-testid="seed-data-btn"
              onClick={handleSeedData}
              className="btn-racing bg-accent-warning text-black"
            >
              <span>Load Demo Data</span>
            </Button>
          </motion.div>
        )}
        
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <Dashboard 
              key="dashboard"
              metrics={metrics} 
              agents={agents} 
              onRefresh={fetchData}
            />
          )}
          {activeTab === "agents" && (
            <AgentGarage 
              key="agents"
              agents={agents} 
              onCreateAgent={handleCreateAgent}
              onDeleteAgent={handleDeleteAgent}
              onRefresh={fetchData}
            />
          )}
          {activeTab === "races" && (
            <Races 
              key="races"
              races={races}
              agents={agents}
              onCreateRace={handleCreateRace}
              onStartRace={handleStartRace}
              onRefresh={fetchData}
            />
          )}
          {activeTab === "tools" && (
            <MCPTools 
              key="tools"
              tools={tools}
              onRefresh={fetchData}
            />
          )}
          {activeTab === "chat" && (
            <ChatInterface 
              key="chat"
              agents={agents}
              onSendMessage={() => {}}
            />
          )}
        </AnimatePresence>
      </main>
      
      <Toaster position="bottom-right" theme="dark" />
    </div>
  );
}

export default App;
