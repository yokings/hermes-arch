import { useState } from 'react';

interface Props {
  code: string;
  language: string;
  title?: string;
}

function highlightPython(code: string): React.ReactNode[] {
  const lines = code.split('\n');
  return lines.map((line, li) => {
    const tokens: React.ReactNode[] = [];
    let remaining = line;
    let key = 0;

    const patterns: [RegExp, string][] = [
      [/^(\s*)(#.*)/, 'comment'],
      [/^(\s*)(def|class|from|import|return|if|elif|else|for|while|try|except|with|as|in|not|and|or|is|None|True|False|async|await|yield|pass|break|continue|lambda)(\s|$|:|\(|\))/, 'keyword'],
      [/^(\s*)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/, 'string'],
      [/^(\s*)(\d+\.?\d*)/, 'number'],
      [/^(\s*)([a-zA-Z_][a-zA-Z0-9_]*)(?=\s*\()/, 'function'],
      [/^(\s*)(self|cls)(?=\.|:|\)|\s|,|=)/, 'variable'],
    ];

    while (remaining.length > 0) {
      let matched = false;
      for (const [pattern, type] of patterns) {
        const match = remaining.match(pattern);
        if (match) {
          if (match[1]) tokens.push(<span key={key++}>{match[1]}</span>);
          const text = match[2];
          if (type === 'comment') {
            tokens.push(<span key={key++} className="code-comment">{text}</span>);
          } else if (type === 'keyword') {
            tokens.push(<span key={key++} className="code-keyword">{text}</span>);
            if (match[3]) tokens.push(<span key={key++}>{match[3]}</span>);
            remaining = remaining.slice(match[0].length);
            matched = true;
            break;
          } else if (type === 'string') {
            tokens.push(<span key={key++} className="code-string">{text}</span>);
          } else if (type === 'number') {
            tokens.push(<span key={key++} className="code-number">{text}</span>);
          } else if (type === 'function') {
            tokens.push(<span key={key++} className="code-function">{text}</span>);
          } else if (type === 'variable') {
            tokens.push(<span key={key++} className="code-variable">{text}</span>);
          }
          remaining = remaining.slice(match[0].length);
          matched = true;
          break;
        }
      }
      if (!matched) {
        tokens.push(<span key={key++}>{remaining[0]}</span>);
        remaining = remaining.slice(1);
      }
    }

    return (
      <div key={li}>
        <span className="text-gray-600 select-none inline-block w-8 text-right mr-4 text-xs">{li + 1}</span>
        {tokens}
      </div>
    );
  });
}

export function CodeBlock({ code, language, title }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="code-block relative group">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <div className="w-3 h-3 rounded-full bg-green-500/60" />
          </div>
          <span className="text-gray-500 text-xs font-mono ml-2">{title || language}</span>
        </div>
        <button
          onClick={copy}
          className="text-gray-500 hover:text-cyan-glow text-xs font-mono transition-colors opacity-0 group-hover:opacity-100"
        >
          {copied ? '✓ 已复制' : '📋 复制'}
        </button>
      </div>
      <div className="overflow-x-auto">
        {language === 'python' ? highlightPython(code) : <pre className="text-gray-300">{code}</pre>}
      </div>
    </div>
  );
}
