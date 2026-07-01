import { useState, useMemo } from 'react';
import { modules } from './modules';
import { ModuleDetail } from './components/ModuleDetail';
import { CodeBlock } from './components/CodeBlock';
import { ArchitectureDiagram } from './components/ArchitectureDiagram';
import {
  Menu, X, Github, Terminal, Cpu, Database, Wrench, BookOpen,
  Brain, Plug, Link, Users, Globe, ChevronRight, Sparkles, Home
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  overview: <Home className="w-5 h-5" />,
  'conversation-loop': <Cpu className="w-5 h-5" />,
  'tool-registry': <Wrench className="w-5 h-5" />,
  skills: <BookOpen className="w-5 h-5" />,
  memory: <Brain className="w-5 h-5" />,
  providers: <Plug className="w-5 h-5" />,
  mcp: <Link className="w-5 h-5" />,
  delegate: <Users className="w-5 h-5" />,
  gateway: <Globe className="w-5 h-5" />,
};

function Particles() {
  const particles = useMemo(
    () => Array.from({ length: 25 }).map((_, i) => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${2 + Math.random() * 3}px`,
      duration: `${5 + Math.random() * 8}s`,
      delay: `${Math.random() * 5}s`,
      color: ['#00fff0', '#bf00ff', '#ffd700'][Math.floor(Math.random() * 3)],
    })),
    []
  );

  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {particles.map((p, i) => (
        <div
          key={i}
          className="particle rounded-full"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDuration: p.duration,
            animationDelay: p.delay,
            boxShadow: `0 0 6px ${p.color}`,
          }}
        />
      ))}
    </div>
  );
}

function App() {
  const [activeId, setActiveId] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeModule = modules.find(m => m.id === activeId)!;

  return (
    <div className="relative z-10 min-h-screen">
      <Particles />

      {/* Top Bar */}
      <header className="sticky top-0 z-40 glass-panel border-t-0 border-l-0 border-r-0 rounded-none border-b border-white/5">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-cyan-glow"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2">
              <span className="text-2xl glow-text-cyan font-bold font-mono">☤</span>
              <div>
                <h1 className="text-lg font-bold text-white leading-none">Hermes Agent</h1>
                <p className="text-xs text-gray-500 font-mono">核心架构拆解 · Interactive Guide</p>
              </div>
            </div>
          </div>
          <a
            href="https://github.com/NousResearch/hermes-agent"
            target="_blank"
            rel="noopener noreferrer"
            className="cyber-button-cyan flex items-center gap-2 text-xs"
          >
            <Github className="w-4 h-4" />
            <span className="hidden sm:inline">NousResearch/hermes-agent</span>
          </a>
        </div>
      </header>

      <div className="container mx-auto px-4 flex gap-6 pt-6">
        {/* Sidebar */}
        <aside className={`
          fixed md:sticky top-16 left-0 h-[calc(100vh-4rem)] w-72 z-30
          glass-panel rounded-none md:rounded-2xl border-l-0 md:border-l
          transition-transform duration-300 p-3 overflow-y-auto
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <p className="text-xs text-gray-500 font-mono px-4 py-2 uppercase tracking-wider">
            // Core Modules
          </p>
          <nav className="space-y-1">
            {modules.map(m => (
              <button
                key={m.id}
                onClick={() => { setActiveId(m.id); setSidebarOpen(false); }}
                className={`sidebar-item ${activeId === m.id ? 'active' : 'text-gray-400 hover:text-gray-200'}`}
              >
                <span className={activeId === m.id ? 'text-cyan-glow' : ''}>
                  {iconMap[m.id]}
                </span>
                <div className="flex-1 text-left min-w-0">
                  <div className="text-sm truncate">{m.title}</div>
                  <div className="text-xs text-gray-500 truncate">{m.subtitle}</div>
                </div>
                {activeId === m.id && <ChevronRight className="w-4 h-4 text-cyan-glow flex-shrink-0" />}
              </button>
            ))}
          </nav>

          <div className="mt-6 p-4 border-t border-white/5">
            <p className="text-xs text-gray-500 mb-2 font-mono">// Quick Start</p>
            <div className="bg-bg-900/80 rounded-lg p-3 font-mono text-xs text-green-400 mb-3">
              <div><span className="text-gray-500">$</span> pip install hermes-agent</div>
              <div><span className="text-gray-500">$</span> hermes</div>
            </div>
            <a
              href="https://hermes-agent.nousresearch.com/docs/"
              target="_blank"
              rel="noopener noreferrer"
              className="cyber-button-purple w-full text-center text-xs py-2 block"
            >
              📖 官方文档
            </a>
          </div>
        </aside>

        {/* Sidebar overlay (mobile) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-20 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 pb-16">
          {/* Hero for overview */}
          {activeId === 'overview' && (
            <div className="mb-8 text-center">
              <div className="text-6xl mb-4 animate-float">
                <span className="glow-text-gold">☤</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold mb-4">
                <span className="bg-gradient-to-r from-cyan-glow via-purple-glow to-yellow-400 bg-clip-text text-transparent">
                  Hermes Agent
                </span>
              </h1>
              <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-6">
                由 <span className="text-purple-glow">Nous Research</span> 开发的自进化AI Agent。
                唯一具备<span className="glow-text-cyan">内置学习闭环</span>的Agent——
                从经验中创建技能、使用中自我改进、跨会话建立用户模型。
              </p>
              <div className="flex flex-wrap justify-center gap-2 mb-6">
                {['200+ Models', '10+ Platforms', 'MCP Protocol', 'Multi-Agent', 'Self-Learning', 'Runs Anywhere'].map(tag => (
                  <span key={tag} className="cyber-badge-cyan">{tag}</span>
                ))}
              </div>

              {/* Quick install */}
              <div className="glass-panel p-5 max-w-xl mx-auto text-left font-mono text-sm">
                <div className="flex items-center gap-2 mb-3 text-gray-500 text-xs">
                  <Terminal className="w-4 h-4" />
                  Install & Run
                </div>
                <CodeBlock
                  language="bash"
                  code={`# Linux / macOS / WSL2
curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash

# Windows PowerShell
iex (irm https://hermes-agent.nousresearch.com/install.ps1)

hermes  # start chatting!`}
                />
              </div>
            </div>
          )}

          <ModuleDetail module={activeModule} />

          {/* Module Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-white/10">
            {(() => {
              const idx = modules.findIndex(m => m.id === activeId);
              const prev = idx > 0 ? modules[idx - 1] : null;
              const next = idx < modules.length - 1 ? modules[idx + 1] : null;
              return (
                <>
                  {prev ? (
                    <button
                      onClick={() => setActiveId(prev.id)}
                      className="glass-panel-hover p-4 text-left max-w-xs"
                    >
                      <div className="text-xs text-gray-500 mb-1">← 上一节</div>
                      <div className="text-sm font-medium text-gray-200 flex items-center gap-2">
                        {iconMap[prev.id]} {prev.title}
                      </div>
                    </button>
                  ) : <div />}
                  {next ? (
                    <button
                      onClick={() => setActiveId(next.id)}
                      className="glass-panel-hover p-4 text-right max-w-xs ml-auto"
                    >
                      <div className="text-xs text-gray-500 mb-1">下一节 →</div>
                      <div className="text-sm font-medium text-cyan-glow flex items-center gap-2 justify-end">
                        {next.title} {iconMap[next.id]}
                      </div>
                    </button>
                  ) : (
                    <div className="glass-panel p-4 text-center max-w-xs ml-auto">
                      <Sparkles className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
                      <div className="text-sm text-yellow-400">全部核心模块已覆盖！</div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </main>
      </div>

      <footer className="text-center py-8 text-gray-600 text-sm font-mono border-t border-white/5 mt-8">
        <p>☤ Hermes Agent Architecture Guide · Interactive Learning</p>
        <p className="text-xs mt-1">Based on <a href="https://github.com/NousResearch/hermes-agent" className="text-cyan-glow/60 hover:text-cyan-glow" target="_blank" rel="noopener">NousResearch/hermes-agent</a></p>
      </footer>
    </div>
  );
}

export default App;
