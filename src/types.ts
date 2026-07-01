export interface CodeExample {
  title: string;
  language: string;
  code: string;
  explanation: string;
}

export interface ArchitectureNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color: 'cyan' | 'purple' | 'gold' | 'green' | 'orange';
  description: string;
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
  animated?: boolean;
}

export interface CoreModule {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: 'cyan' | 'purple' | 'gold' | 'green' | 'orange' | 'pink';
  fileLocation: string;
  designIntent: string;
  keyFiles: string[];
  keyPoints: string[];
  codeExamples: CodeExample[];
  architectureNodes?: ArchitectureNode[];
  architectureEdges?: ArchitectureEdge[];
  philosophy: string[];
}
