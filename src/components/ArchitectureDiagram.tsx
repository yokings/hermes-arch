import { useState } from 'react';
import type { ArchitectureNode, ArchitectureEdge } from '../types';

interface Props {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  width?: number;
  height?: number;
}

const colorMap = {
  cyan: { fill: 'rgba(0,255,240,0.15)', stroke: '#00fff0', text: '#00fff0', glow: '0 0 12px rgba(0,255,240,0.4)' },
  purple: { fill: 'rgba(191,0,255,0.15)', stroke: '#bf00ff', text: '#bf00ff', glow: '0 0 12px rgba(191,0,255,0.4)' },
  gold: { fill: 'rgba(255,215,0,0.15)', stroke: '#ffd700', text: '#ffd700', glow: '0 0 12px rgba(255,215,0,0.4)' },
  green: { fill: 'rgba(72,255,122,0.15)', stroke: '#48ff7a', text: '#48ff7a', glow: '0 0 12px rgba(72,255,122,0.4)' },
  orange: { fill: 'rgba(255,184,108,0.15)', stroke: '#ffb86c', text: '#ffb86c', glow: '0 0 12px rgba(255,184,108,0.4)' },
  pink: { fill: 'rgba(255,121,198,0.15)', stroke: '#ff79c6', text: '#ff79c6', glow: '0 0 12px rgba(255,121,198,0.4)' },
};

function getNodePos(nodes: ArchitectureNode[], id: string) {
  return nodes.find(n => n.id === id);
}

export function ArchitectureDiagram({ nodes, edges, width = 680, height = 380 }: Props) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const activeNode = selectedNode || hoveredNode;
  const activeInfo = activeNode ? getNodePos(nodes, activeNode) : null;

  const getScaledPos = (x: number, y: number) => ({
    x: (x / 680) * width,
    y: (y / 380) * height,
  });

  const nodeW = 110;
  const nodeH = 44;

  return (
    <div className="relative w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[600px]"
        style={{ maxHeight: height }}
      >
        <defs>
          <marker id="arrow-cyan" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#00fff0" opacity="0.6" />
          </marker>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Edges */}
        {edges.map((edge, i) => {
          const from = getNodePos(nodes, edge.from);
          const to = getNodePos(nodes, edge.to);
          if (!from || !to) return null;
          const p1 = getScaledPos(from.x + nodeW / 2, from.y + nodeH / 2);
          const p2 = getScaledPos(to.x + nodeW / 2, to.y + nodeH / 2);

          let midX = (p1.x + p2.x) / 2;
          let midY = (p1.y + p2.y) / 2;
          const isHorizontal = Math.abs(p2.x - p1.x) > Math.abs(p2.y - p1.y);
          if (isHorizontal) {
            midX = p1.x + (p2.x > p1.x ? 40 : -40);
          } else {
            midY = p1.y + (p2.y > p1.y ? 30 : -30);
          }

          const path = `M ${p1.x} ${p1.y} Q ${midX} ${midY} ${p2.x} ${p2.y}`;
          const isHighlighted = activeNode && (edge.from === activeNode || edge.to === activeNode);

          return (
            <g key={i}>
              <path
                d={path}
                fill="none"
                stroke={isHighlighted ? '#00fff0' : 'rgba(0,255,240,0.25)'}
                strokeWidth={isHighlighted ? 2 : 1.5}
                strokeDasharray={edge.animated ? '8 4' : '4 4'}
                markerEnd="url(#arrow-cyan)"
                className={edge.animated ? 'flow-line' : ''}
                style={{ filter: isHighlighted ? 'drop-shadow(0 0 4px #00fff0)' : 'none' }}
              />
              {edge.label && (
                <text
                  x={midX}
                  y={midY - 8}
                  textAnchor="middle"
                  fill={isHighlighted ? '#00fff0' : 'rgba(0,255,240,0.5)'}
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {edge.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map(node => {
          const pos = getScaledPos(node.x, node.y);
          const c = colorMap[node.color];
          const isActive = activeNode === node.id;
          const isDimmed = activeNode && !isActive;

          return (
            <g
              key={node.id}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
              onClick={() => setSelectedNode(selectedNode === node.id ? null : node.id)}
              style={{ cursor: 'pointer', opacity: isDimmed ? 0.4 : 1, transition: 'opacity 0.3s' }}
            >
              <rect
                x={pos.x - nodeW / 2}
                y={pos.y - nodeH / 2}
                width={nodeW}
                height={nodeH}
                rx="8"
                fill={c.fill}
                stroke={c.stroke}
                strokeWidth={isActive ? 2 : 1}
                style={{ filter: isActive ? `drop-shadow(${c.glow})` : 'none', transition: 'all 0.3s' }}
              />
              <text
                x={pos.x}
                y={pos.y + 5}
                textAnchor="middle"
                fill={c.text}
                fontSize="12"
                fontWeight="600"
                fontFamily="'JetBrains Mono', monospace"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Tooltip */}
      {activeInfo && (
        <div
          className="glass-panel p-3 mt-3 text-sm animate-pop"
          style={{
            borderColor: colorMap[activeInfo.color].stroke + '40',
            boxShadow: colorMap[activeInfo.color].glow,
          }}
        >
          <p className="font-bold mb-1" style={{ color: colorMap[activeInfo.color].text }}>
            {activeInfo.label}
          </p>
          <p className="text-gray-300 text-sm">{activeInfo.description}</p>
          <p className="text-gray-500 text-xs mt-1">💡 点击节点固定详情，再次点击取消</p>
        </div>
      )}
    </div>
  );
}
