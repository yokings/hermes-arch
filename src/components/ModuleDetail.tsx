import type { CoreModule } from '../types';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { CodeBlock } from './CodeBlock';
import { FileCode, Lightbulb, FolderOpen, Key, Sparkles } from 'lucide-react';

interface Props {
  module: CoreModule;
}

const colorClasses = {
  cyan: {
    text: 'glow-text-cyan',
    border: 'border-cyan-glow/30',
    bg: 'bg-cyan-glow/10',
    badge: 'cyber-badge-cyan',
  },
  purple: {
    text: 'glow-text-purple',
    border: 'border-purple-glow/30',
    bg: 'bg-purple-glow/10',
    badge: 'cyber-badge-purple',
  },
  gold: {
    text: 'glow-text-gold',
    border: 'border-yellow-500/30',
    bg: 'bg-yellow-500/10',
    badge: 'cyber-badge-gold',
  },
  green: {
    text: 'text-green-400',
    border: 'border-green-500/30',
    bg: 'bg-green-500/10',
    badge: 'bg-green-500/10 text-green-400 border border-green-500/30 cyber-badge',
  },
  orange: {
    text: 'text-orange-400',
    border: 'border-orange-400/30',
    bg: 'bg-orange-400/10',
    badge: 'bg-orange-400/10 text-orange-400 border border-orange-400/30 cyber-badge',
  },
  pink: {
    text: 'text-pink-400',
    border: 'border-pink-500/30',
    bg: 'bg-pink-500/10',
    badge: 'bg-pink-500/10 text-pink-400 border border-pink-500/30 cyber-badge',
  },
};

export function ModuleDetail({ module }: Props) {
  const c = colorClasses[module.color];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`glass-panel p-6 border-t-2 ${c.border}`}>
        <div className="flex items-start gap-4 flex-wrap">
          <div className={`text-5xl w-16 h-16 rounded-xl ${c.bg} flex items-center justify-center flex-shrink-0`}>
            {module.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className={c.badge}>{module.fileLocation}</span>
            </div>
            <h2 className={`text-2xl md:text-3xl font-bold mb-2 ${c.text}`}>
              {module.title}
            </h2>
            <p className="text-gray-400 text-lg">{module.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Design Intent */}
      <div className="glass-panel p-6">
        <h3 className="section-title text-lg">
          <Sparkles className={`w-5 h-5 ${c.text}`} />
          <span className={c.text}>设计意图</span>
        </h3>
        <p className="text-gray-300 leading-relaxed">{module.designIntent}</p>
      </div>

      {/* Architecture Diagram */}
      {module.architectureNodes && module.architectureEdges && (
        <div className="glass-panel p-6">
          <h3 className="section-title text-lg">
            <span className={`${c.text} font-mono mr-1`}>◈</span>
            <span className={c.text}>架构图</span>
            <span className="text-gray-500 text-sm font-normal ml-2">悬停/点击节点查看详情</span>
          </h3>
          <ArchitectureDiagram
            nodes={module.architectureNodes}
            edges={module.architectureEdges}
            height={module.id === 'overview' ? 380 : 300}
          />
        </div>
      )}

      {/* Key Files */}
      <div className="glass-panel p-6">
        <h3 className="section-title text-lg">
          <FolderOpen className={`w-5 h-5 ${c.text}`} />
          <span className={c.text}>关键文件</span>
        </h3>
        <div className="space-y-2">
          {module.keyFiles.map((file, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5">
              <FileCode className="w-4 h-4 text-gray-500 flex-shrink-0" />
              <code className="text-sm text-gray-300 font-mono">{file}</code>
            </div>
          ))}
        </div>
      </div>

      {/* Key Points */}
      <div className="glass-panel p-6">
        <h3 className="section-title text-lg">
          <Key className={`w-5 h-5 ${c.text}`} />
          <span className={c.text}>核心要点</span>
        </h3>
        <div className="space-y-3">
          {module.keyPoints.map((point, i) => (
            <div key={i} className="flex gap-3 items-start">
              <div className={`w-6 h-6 rounded-md ${c.bg} ${c.text} flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5`}>
                {i + 1}
              </div>
              <p className="text-gray-300 leading-relaxed">{point}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Code Examples */}
      {module.codeExamples.length > 0 && (
        <div className="space-y-4">
          <h3 className="section-title text-lg pt-2">
            <span className="font-mono text-green-400 mr-1">{'</>'}</span>
            <span className="text-green-400">最小代码示例</span>
          </h3>
          {module.codeExamples.map((ex, i) => (
            <div key={i} className="glass-panel p-5">
              <h4 className="font-bold text-gray-200 mb-3 flex items-center gap-2">
                <span className={c.badge}>示例{i + 1}</span>
                {ex.title}
              </h4>
              <CodeBlock code={ex.code} language={ex.language} title={ex.title} />
              <div className="mt-3 flex gap-2 items-start">
                <span className="text-cyan-glow text-lg">💡</span>
                <p className="text-gray-400 text-sm leading-relaxed pt-1">{ex.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Design Philosophy */}
      <div className={`glass-panel p-6 ${c.border} border`} style={{ borderWidth: '1px' }}>
        <h3 className="section-title text-lg">
          <Lightbulb className={`w-5 h-5 ${c.text}`} />
          <span className={c.text}>设计哲学</span>
        </h3>
        <div className="grid md:grid-cols-2 gap-3">
          {module.philosophy.map((p, i) => (
            <div key={i} className={`p-4 rounded-xl ${c.bg} border ${c.border}`}>
              <p className="text-gray-200 text-sm leading-relaxed">{p}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
