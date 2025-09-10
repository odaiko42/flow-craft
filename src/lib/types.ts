// Core types for the Node Graph System

export enum DataType {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  IMAGE = 'image',
  AUDIO = 'audio',
  VIDEO = 'video',
  TENSOR = 'tensor',
  MODEL = 'model',
  CONDITIONING = 'conditioning',
  LATENT = 'latent',
  MASK = 'mask',
  ANY = 'any'
}

export interface Point2D {
  x: number;
  y: number;
}

export interface SocketDefinition {
  name: string;
  type: DataType;
  required: boolean;
  multiple?: boolean;
  description?: string;
}

export interface ParameterDefinition {
  name: string;
  type: string;
  defaultValue?: any;
  constraints?: any;
  ui?: any;
}

export interface NodeDefinition {
  id: string;
  type: string;
  name: string;
  category: string;
  description?: string;
  inputs: SocketDefinition[];
  outputs: SocketDefinition[];
  parameters: ParameterDefinition[];
  color?: string;
}

export interface NodeInstance {
  id: string;
  definitionId: string;
  position: Point2D;
  parameters: Map<string, any>;
  selected?: boolean;
}

export interface Edge {
  id: string;
  sourceNodeId: string;
  sourceSocket: string;
  targetNodeId: string;
  targetSocket: string;
  type: DataType;
}

export interface GraphData {
  nodes: NodeInstance[];
  edges: Edge[];
}

export const DATA_TYPE_COLORS: Record<DataType, string> = {
  [DataType.STRING]: '#f59e0b',
  [DataType.NUMBER]: '#10b981',
  [DataType.BOOLEAN]: '#8b5cf6',
  [DataType.IMAGE]: '#ec4899',
  [DataType.AUDIO]: '#06b6d4',
  [DataType.VIDEO]: '#ef4444',
  [DataType.TENSOR]: '#6366f1',
  [DataType.MODEL]: '#f97316',
  [DataType.CONDITIONING]: '#84cc16',
  [DataType.LATENT]: '#a855f7',
  [DataType.MASK]: '#64748b',
  [DataType.ANY]: '#6b7280'
};