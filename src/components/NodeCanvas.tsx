import React, { useRef, useEffect, useState, useCallback } from 'react';
import { NodeInstance, Edge, Point2D, DataType, DATA_TYPE_COLORS } from '@/lib/types';
import { useSettings } from '@/contexts/SettingsContext';

interface NodeCanvasProps {
  nodes: NodeInstance[];
  edges: Edge[];
  onNodeMove: (nodeId: string, position: Point2D) => void;
  onNodeSelect: (nodeId: string) => void;
  onEdgeCreate: (edge: Omit<Edge, 'id'>) => void;
  onEdgeDelete: (edgeId: string) => void;
  selectedNodeId?: string;
  nodeDefinitions: any[];
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onRecenter: () => void;
  zoom: number;
  camera: { x: number; y: number };
  onCameraChange: (camera: { x: number; y: number }) => void;
}

interface DragState {
  isDragging: boolean;
  nodeId?: string;
  offset?: Point2D;
  startPos?: Point2D;
}

interface PanState {
  isPanning: boolean;
  startPos?: Point2D;
  startCamera?: Point2D;
}

interface ConnectionState {
  isConnecting: boolean;
  sourceNodeId?: string;
  sourceSocket?: string;
  sourceSocketType?: DataType;
  sourcePos?: Point2D;
  currentPos?: Point2D;
  isReconnecting?: boolean;
  originalEdgeId?: string;
}

interface HoverState {
  nodeId?: string;
  socketName?: string;
  socketType?: 'input' | 'output';
}

interface AlignmentGuide {
  type: 'horizontal' | 'vertical';
  position: number;
  startX?: number;
  endX?: number;
  startY?: number;
  endY?: number;
}

interface AlignmentState {
  isActive: boolean;
  guides: AlignmentGuide[];
}

export const NodeCanvas: React.FC<NodeCanvasProps> = ({
  nodes,
  edges,
  onNodeMove,
  onNodeSelect,
  onEdgeCreate,
  onEdgeDelete,
  selectedNodeId,
  nodeDefinitions,
  onZoomIn,
  onZoomOut,
  onResetView,
  onRecenter,
  zoom,
  camera: cameraProps,
  onCameraChange
}) => {
  const { gridSettings, themeSettings } = useSettings();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dragState, setDragState] = useState<DragState>({ isDragging: false });
  const [panState, setPanState] = useState<PanState>({ isPanning: false, startPos: null, startCamera: null });
  const [connectionState, setConnectionState] = useState<ConnectionState>({ isConnecting: false });
  const [hoverState, setHoverState] = useState<HoverState>({});
  const [alignmentState, setAlignmentState] = useState<AlignmentState>({ isActive: false, guides: [] });
  const [nodeZIndex, setNodeZIndex] = useState<Map<string, number>>(new Map());
  const [maxZIndex, setMaxZIndex] = useState(0);
  const [camera, setCamera] = useState({ x: cameraProps.x, y: cameraProps.y, zoom: zoom || 1 });

  const NODE_WIDTH = 200;
  const NODE_HEIGHT = 150;
  const SOCKET_RADIUS = 8;

  // Utility function to snap position to grid
  const snapToGrid = useCallback((position: Point2D): Point2D => {
    if (!gridSettings.snapToGrid) return position;
    
    const gridSize = gridSettings.gridSize;
    return {
      x: Math.round(position.x / gridSize) * gridSize,
      y: Math.round(position.y / gridSize) * gridSize,
    };
  }, [gridSettings.snapToGrid, gridSettings.gridSize]);

  // Function to calculate alignment guides
  const calculateAlignmentGuides = useCallback((draggedNodeId: string, draggedPosition: Point2D): AlignmentGuide[] => {
    const guides: AlignmentGuide[] = [];
    const tolerance = 5;
    
    const draggedCenterX = draggedPosition.x + NODE_WIDTH / 2;
    const draggedCenterY = draggedPosition.y + NODE_HEIGHT / 2;
    const draggedTop = draggedPosition.y;
    const draggedBottom = draggedPosition.y + NODE_HEIGHT;
    const draggedLeft = draggedPosition.x;
    const draggedRight = draggedPosition.x + NODE_WIDTH;

    nodes.forEach(node => {
      if (node.id === draggedNodeId) return;
      
      const nodeCenterX = node.position.x + NODE_WIDTH / 2;
      const nodeCenterY = node.position.y + NODE_HEIGHT / 2;
      const nodeTop = node.position.y;
      const nodeBottom = node.position.y + NODE_HEIGHT;
      const nodeLeft = node.position.x;
      const nodeRight = node.position.x + NODE_WIDTH;

      // Vertical alignment (centers)
      if (Math.abs(draggedCenterX - nodeCenterX) <= tolerance) {
        const minY = Math.min(draggedTop, nodeTop);
        const maxY = Math.max(draggedBottom, nodeBottom);
        guides.push({
          type: 'vertical',
          position: nodeCenterX,
          startY: minY - 20,
          endY: maxY + 20
        });
      }

      // Vertical alignment (left edges)
      if (Math.abs(draggedLeft - nodeLeft) <= tolerance) {
        const minY = Math.min(draggedTop, nodeTop);
        const maxY = Math.max(draggedBottom, nodeBottom);
        guides.push({
          type: 'vertical',
          position: nodeLeft,
          startY: minY - 20,
          endY: maxY + 20
        });
      }

      // Vertical alignment (right edges)
      if (Math.abs(draggedRight - nodeRight) <= tolerance) {
        const minY = Math.min(draggedTop, nodeTop);
        const maxY = Math.max(draggedBottom, nodeBottom);
        guides.push({
          type: 'vertical',
          position: nodeRight,
          startY: minY - 20,
          endY: maxY + 20
        });
      }

      // Horizontal alignment (centers)
      if (Math.abs(draggedCenterY - nodeCenterY) <= tolerance) {
        const minX = Math.min(draggedLeft, nodeLeft);
        const maxX = Math.max(draggedRight, nodeRight);
        guides.push({
          type: 'horizontal',
          position: nodeCenterY,
          startX: minX - 20,
          endX: maxX + 20
        });
      }

      // Horizontal alignment (top edges)
      if (Math.abs(draggedTop - nodeTop) <= tolerance) {
        const minX = Math.min(draggedLeft, nodeLeft);
        const maxX = Math.max(draggedRight, nodeRight);
        guides.push({
          type: 'horizontal',
          position: nodeTop,
          startX: minX - 20,
          endX: maxX + 20
        });
      }

      // Horizontal alignment (bottom edges)
      if (Math.abs(draggedBottom - nodeBottom) <= tolerance) {
        const minX = Math.min(draggedLeft, nodeLeft);
        const maxX = Math.max(draggedRight, nodeRight);
        guides.push({
          type: 'horizontal',
          position: nodeBottom,
          startX: minX - 20,
          endX: maxX + 20
        });
      }
    });

    return guides;
  }, [nodes, NODE_WIDTH, NODE_HEIGHT]);

  // Function to bring node to front
  const bringNodeToFront = useCallback((nodeId: string) => {
    const newMaxZIndex = maxZIndex + 1;
    setNodeZIndex(prev => new Map(prev).set(nodeId, newMaxZIndex));
    setMaxZIndex(newMaxZIndex);
  }, [maxZIndex]);

  // Function to get sorted nodes by z-index
  const getSortedNodes = useCallback(() => {
    return [...nodes].sort((a, b) => {
      const zIndexA = nodeZIndex.get(a.id) || 0;
      const zIndexB = nodeZIndex.get(b.id) || 0;
      return zIndexA - zIndexB;
    });
  }, [nodes, nodeZIndex]);

  const getNodeDefinition = useCallback((nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return null;
    return nodeDefinitions.find(def => def.id === node.definitionId);
  }, [nodes, nodeDefinitions]);

  const getSocketPosition = useCallback((nodeId: string, socketName: string, type: 'input' | 'output'): Point2D | null => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return null;

    const definition = getNodeDefinition(nodeId);
    if (!definition) return null;

    const sockets = type === 'input' ? definition.inputs : definition.outputs;
    const socketIndex = sockets.findIndex((s: any) => s.name === socketName);
    if (socketIndex === -1) return null;

    const baseY = node.position.y + 40 + (socketIndex * 25);
    const baseX = type === 'input' ? node.position.x : node.position.x + NODE_WIDTH;

    return { x: baseX, y: baseY };
  }, [nodes, getNodeDefinition]);

  const getCanvasPosition = useCallback((clientX: number, clientY: number): Point2D => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / camera.zoom - camera.x,
      y: (clientY - rect.top) / camera.zoom - camera.y
    };
  }, [camera]);

  const isPointInNode = useCallback((point: Point2D, nodeId: string): boolean => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return false;

    return point.x >= node.position.x && 
           point.x <= node.position.x + NODE_WIDTH &&
           point.y >= node.position.y && 
           point.y <= node.position.y + NODE_HEIGHT;
  }, [nodes]);

  const getSocketAtPosition = useCallback((point: Point2D) => {
    for (const node of nodes) {
      const definition = getNodeDefinition(node.id);
      if (!definition) continue;

      // Check input sockets
      for (let i = 0; i < definition.inputs.length; i++) {
        const socketPos = getSocketPosition(node.id, definition.inputs[i].name, 'input');
        if (socketPos) {
          const distance = Math.sqrt(
            Math.pow(point.x - socketPos.x, 2) + Math.pow(point.y - socketPos.y, 2)
          );
          if (distance <= SOCKET_RADIUS) {
            return { nodeId: node.id, socketName: definition.inputs[i].name, type: 'input' as const };
          }
        }
      }

      // Check output sockets
      for (let i = 0; i < definition.outputs.length; i++) {
        const socketPos = getSocketPosition(node.id, definition.outputs[i].name, 'output');
        if (socketPos) {
          const distance = Math.sqrt(
            Math.pow(point.x - socketPos.x, 2) + Math.pow(point.y - socketPos.y, 2)
          );
          if (distance <= SOCKET_RADIUS) {
            return { nodeId: node.id, socketName: definition.outputs[i].name, type: 'output' as const };
          }
        }
      }
    }
    return null;
  }, [nodes, getNodeDefinition, getSocketPosition]);

  const getEdgeAtPosition = useCallback((point: Point2D): Edge | null => {
    for (const edge of edges) {
      const sourcePos = getSocketPosition(edge.sourceNodeId, edge.sourceSocket, 'output');
      const targetPos = getSocketPosition(edge.targetNodeId, edge.targetSocket, 'input');
      
      if (!sourcePos || !targetPos) continue;

      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const controlPoint1 = { x: sourcePos.x + 80, y: sourcePos.y };
        const controlPoint2 = { x: targetPos.x - 80, y: targetPos.y };
        
        const x = Math.pow(1 - t, 3) * sourcePos.x + 
                 3 * Math.pow(1 - t, 2) * t * controlPoint1.x + 
                 3 * (1 - t) * Math.pow(t, 2) * controlPoint2.x + 
                 Math.pow(t, 3) * targetPos.x;
        const y = Math.pow(1 - t, 3) * sourcePos.y + 
                 3 * Math.pow(1 - t, 2) * t * controlPoint1.y + 
                 3 * (1 - t) * Math.pow(t, 2) * controlPoint2.y + 
                 Math.pow(t, 3) * targetPos.y;

        const distance = Math.sqrt(Math.pow(point.x - x, 2) + Math.pow(point.y - y, 2));
        if (distance <= 8) {
          return edge;
        }
      }
    }
    return null;
  }, [edges, getSocketPosition]);

  const getConnectedEdgeForSocket = useCallback((nodeId: string, socketName: string, type: 'input' | 'output'): Edge | null => {
    // Return the first connected edge for this socket
    // Note: There might be multiple edges for input sockets now
    return edges.find(edge => {
      if (type === 'input') {
        return edge.targetNodeId === nodeId && edge.targetSocket === socketName;
      } else {
        return edge.sourceNodeId === nodeId && edge.sourceSocket === socketName;
      }
    }) || null;
  }, [edges]);

  // New function to get all connected edges for a socket
  const getAllConnectedEdgesForSocket = useCallback((nodeId: string, socketName: string, type: 'input' | 'output'): Edge[] => {
    return edges.filter(edge => {
      if (type === 'input') {
        return edge.targetNodeId === nodeId && edge.targetSocket === socketName;
      } else {
        return edge.sourceNodeId === nodeId && edge.sourceSocket === socketName;
      }
    });
  }, [edges]);

  const drawNode = useCallback((ctx: CanvasRenderingContext2D, node: NodeInstance) => {
    const definition = getNodeDefinition(node.id);
    if (!definition) return;

    const isSelected = node.id === selectedNodeId;
    const isDragging = dragState.isDragging && dragState.nodeId === node.id;
    
    // Animation effect - slight scale and glow when selected or dragging
    const scale = (themeSettings.nodeAnimations && (isSelected || isDragging)) ? 1.02 : 1;
    const shadowBlur = (themeSettings.nodeAnimations && isSelected) ? 10 : 0;
    
    ctx.save();
    if (scale !== 1) {
      // Apply scaling from center
      const centerX = node.position.x + NODE_WIDTH / 2;
      const centerY = node.position.y + NODE_HEIGHT / 2;
      ctx.translate(centerX, centerY);
      ctx.scale(scale, scale);
      ctx.translate(-centerX, -centerY);
    }
    
    // Add glow effect if animations are enabled and node is selected
    if (themeSettings.nodeAnimations && isSelected) {
      ctx.shadowColor = '#6366f1';
      ctx.shadowBlur = shadowBlur;
    }
    
    // Node background
    ctx.fillStyle = isSelected ? '#6366f1' : '#1f2937';
    ctx.strokeStyle = isSelected ? '#8b5cf6' : '#374151';
    ctx.lineWidth = 2;
    
    // Rounded rectangle
    const radius = 8;
    ctx.beginPath();
    ctx.roundRect(node.position.x, node.position.y, NODE_WIDTH, NODE_HEIGHT, radius);
    ctx.fill();
    ctx.stroke();

    // Reset shadow for other elements
    if (themeSettings.nodeAnimations) {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
    }

    // Header
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.roundRect(node.position.x, node.position.y, NODE_WIDTH, 30, [radius, radius, 0, 0]);
    ctx.fill();

    // Title
    ctx.fillStyle = '#f9fafb';
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(definition.name, node.position.x + NODE_WIDTH / 2, node.position.y + 20);

    // Input sockets
    definition.inputs.forEach((input: any, index: number) => {
      const socketPos = getSocketPosition(node.id, input.name, 'input');
      if (!socketPos) return;

      const isHovered = hoverState.nodeId === node.id && 
                       hoverState.socketName === input.name && 
                       hoverState.socketType === 'input';
      
      // Check if this input socket has multiple connections
      const connectedEdges = getAllConnectedEdgesForSocket(node.id, input.name, 'input');
      const hasMultipleConnections = connectedEdges.length > 1;
      
      // Socket animation - pulsing effect when hovered
      const socketScale = (themeSettings.nodeAnimations && isHovered) ? 1.2 : 1;
      const currentRadius = SOCKET_RADIUS * socketScale;
      
      // Different color/style for sockets with multiple connections
      let socketColor = DATA_TYPE_COLORS[input.type as DataType] || '#6b7280';
      if (isHovered) {
        socketColor = '#60a5fa';
      } else if (hasMultipleConnections) {
        socketColor = '#f59e0b'; // Orange color for multiple connections
      }
      
      ctx.fillStyle = socketColor;
      ctx.beginPath();
      ctx.arc(socketPos.x, socketPos.y, currentRadius, 0, Math.PI * 2);
      ctx.fill();
      
      // Draw a small indicator for multiple connections
      if (hasMultipleConnections && !isHovered) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(connectedEdges.length.toString(), socketPos.x, socketPos.y + 3);
      }

      // Socket label
      ctx.fillStyle = '#d1d5db';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(input.name, socketPos.x + 15, socketPos.y + 4);
    });

    // Output sockets
    definition.outputs.forEach((output: any, index: number) => {
      const socketPos = getSocketPosition(node.id, output.name, 'output');
      if (!socketPos) return;

      const isHovered = hoverState.nodeId === node.id && 
                       hoverState.socketName === output.name && 
                       hoverState.socketType === 'output';
      
      // Check if this output socket has multiple connections
      const connectedEdges = getAllConnectedEdgesForSocket(node.id, output.name, 'output');
      const hasMultipleConnections = connectedEdges.length > 1;
      
      // Socket animation - pulsing effect when hovered
      const socketScale = (themeSettings.nodeAnimations && isHovered) ? 1.2 : 1;
      const currentRadius = SOCKET_RADIUS * socketScale;
      
      // Different color/style for sockets with multiple connections
      let socketColor = DATA_TYPE_COLORS[output.type as DataType] || '#6b7280';
      if (isHovered) {
        socketColor = '#60a5fa';
      } else if (hasMultipleConnections) {
        socketColor = '#f59e0b'; // Orange color for multiple connections
      }
      
      ctx.fillStyle = socketColor;
      ctx.beginPath();
      ctx.arc(socketPos.x, socketPos.y, currentRadius, 0, Math.PI * 2);
      ctx.fill();
      
      // Draw a small indicator for multiple connections
      if (hasMultipleConnections && !isHovered) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(connectedEdges.length.toString(), socketPos.x, socketPos.y + 3);
      }

      // Socket label
      ctx.fillStyle = '#d1d5db';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(output.name, socketPos.x - 15, socketPos.y + 4);
    });

    // Display computed values in the center of the node
    const computedValues: string[] = [];
    node.parameters.forEach((value, key) => {
      if (key.startsWith('_computed_')) {
        const displayKey = key.replace('_computed_', '');
        computedValues.push(`${displayKey}: ${value}`);
      }
    });

    if (computedValues.length > 0) {
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      
      const startY = node.position.y + 50;
      computedValues.forEach((valueText, index) => {
        ctx.fillText(valueText, node.position.x + NODE_WIDTH / 2, startY + (index * 16));
      });
    }
    
    ctx.restore(); // Restore the transformation matrix
  }, [getNodeDefinition, selectedNodeId, getSocketPosition, hoverState, themeSettings, dragState, getAllConnectedEdgesForSocket]);

  const drawEdge = useCallback((ctx: CanvasRenderingContext2D, edge: Edge) => {
    const sourcePos = getSocketPosition(edge.sourceNodeId, edge.sourceSocket, 'output');
    const targetPos = getSocketPosition(edge.targetNodeId, edge.targetSocket, 'input');
    
    if (!sourcePos || !targetPos) return;

    const color = DATA_TYPE_COLORS[edge.type] || '#6b7280';
    
    // Edge animation - subtle pulsing effect when animations are enabled
    const lineWidth = themeSettings.nodeAnimations ? 3 + Math.sin(Date.now() * 0.003) * 0.5 : 3;
    
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.moveTo(sourcePos.x, sourcePos.y);
    
    const controlPoint1 = { x: sourcePos.x + 80, y: sourcePos.y };
    const controlPoint2 = { x: targetPos.x - 80, y: targetPos.y };
    
    ctx.bezierCurveTo(
      controlPoint1.x, controlPoint1.y,
      controlPoint2.x, controlPoint2.y,
      targetPos.x, targetPos.y
    );
    ctx.stroke();
  }, [getSocketPosition, themeSettings]);

  const drawConnectionPreview = useCallback((ctx: CanvasRenderingContext2D) => {
    if (!connectionState.isConnecting || !connectionState.sourcePos || !connectionState.currentPos) return;

    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(connectionState.sourcePos.x, connectionState.sourcePos.y);
    
    const controlPoint1 = { x: connectionState.sourcePos.x + 80, y: connectionState.sourcePos.y };
    const controlPoint2 = { x: connectionState.currentPos.x - 80, y: connectionState.currentPos.y };
    
    ctx.bezierCurveTo(
      controlPoint1.x, controlPoint1.y,
      controlPoint2.x, controlPoint2.y,
      connectionState.currentPos.x, connectionState.currentPos.y
    );
    ctx.stroke();
    ctx.setLineDash([]);
  }, [connectionState]);

  // Function to draw alignment guides
  const drawAlignmentGuides = useCallback((ctx: CanvasRenderingContext2D) => {
    if (!alignmentState.isActive) return;

    ctx.save();
    ctx.strokeStyle = '#ef4444'; // Red color for guides
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]); // Dashed line

    alignmentState.guides.forEach(guide => {
      ctx.beginPath();
      if (guide.type === 'vertical') {
        ctx.moveTo(guide.position, guide.startY!);
        ctx.lineTo(guide.position, guide.endY!);
      } else {
        ctx.moveTo(guide.startX!, guide.position);
        ctx.lineTo(guide.endX!, guide.position);
      }
      ctx.stroke();
    });

    ctx.setLineDash([]); // Reset line dash
    ctx.restore();
  }, [alignmentState]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Apply camera transform
    ctx.save();
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(camera.x, camera.y);

    // Draw grid (only if visible)
    if (gridSettings.gridVisible) {
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1 / camera.zoom;
      const gridSize = gridSettings.gridSize;
      
      const startX = Math.floor(-camera.x / gridSize) * gridSize;
      const endX = startX + Math.ceil(canvas.width / camera.zoom / gridSize) * gridSize + gridSize;
      const startY = Math.floor(-camera.y / gridSize) * gridSize;
      const endY = startY + Math.ceil(canvas.height / camera.zoom / gridSize) * gridSize + gridSize;
      
      for (let x = startX; x <= endX; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, startY);
        ctx.lineTo(x, endY);
        ctx.stroke();
      }
      for (let y = startY; y <= endY; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.lineTo(endX, y);
        ctx.stroke();
      }
    }

    // Draw edges
    edges.forEach(edge => drawEdge(ctx, edge));

    // Draw connection preview
    drawConnectionPreview(ctx);

    // Draw alignment guides
    drawAlignmentGuides(ctx);

    // Draw nodes sorted by z-index (back to front)
    const sortedNodes = getSortedNodes();
    sortedNodes.forEach(node => drawNode(ctx, node));

    ctx.restore();
  }, [nodes, edges, camera, hoverState, gridSettings, alignmentState, themeSettings, getSortedNodes, drawNode, drawEdge, drawConnectionPreview, drawAlignmentGuides]);

  // Mouse event handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const canvasPos = getCanvasPosition(e.clientX, e.clientY);
    
    // Vérifier si on clique sur un lien (clic droit pour supprimer)
    if (e.button === 2) { // Clic droit
      const clickedEdge = getEdgeAtPosition(canvasPos);
      if (clickedEdge) {
        onEdgeDelete(clickedEdge.id);
        return;
      }
    }

    // Vérifier si on clique sur un lien (clic gauche pour reconnecter)
    const clickedEdge = getEdgeAtPosition(canvasPos);
    if (clickedEdge && e.button === 0) {
      const sourcePos = getSocketPosition(clickedEdge.sourceNodeId, clickedEdge.sourceSocket, 'output');
      const socketDef = getNodeDefinition(clickedEdge.sourceNodeId)?.outputs.find((s: any) => s.name === clickedEdge.sourceSocket);
      
      if (sourcePos) {
        const existingEdge = getConnectedEdgeForSocket(clickedEdge.targetNodeId, clickedEdge.targetSocket, 'input');
        if (existingEdge) {
          setConnectionState({
            isConnecting: true,
            isReconnecting: true,
            originalEdgeId: existingEdge.id,
            sourceNodeId: existingEdge.sourceNodeId,
            sourceSocket: existingEdge.sourceSocket,
            sourceSocketType: socketDef?.type,
            sourcePos: sourcePos || undefined,
            currentPos: canvasPos
          });
          return;
        }
      }
    }

    // Vérifier si on clique sur un socket
    const clickedSocket = getSocketAtPosition(canvasPos);
    if (clickedSocket) {
      if (clickedSocket.type === 'output' && !connectionState.isConnecting) {
        // Commencer une nouvelle connexion depuis une sortie
        // Les sorties peuvent maintenant avoir plusieurs connexions sortantes
        const socketPos = getSocketPosition(clickedSocket.nodeId, clickedSocket.socketName, 'output');
        const socketDef = getNodeDefinition(clickedSocket.nodeId)?.outputs.find((s: any) => s.name === clickedSocket.socketName);
        
        setConnectionState({
          isConnecting: true,
          sourceNodeId: clickedSocket.nodeId,
          sourceSocket: clickedSocket.socketName,
          sourceSocketType: socketDef?.type,
          sourcePos: socketPos || undefined,
          currentPos: canvasPos
        });
      } else if (clickedSocket.type === 'output' && connectionState.isConnecting) {
        // Si on clique sur une sortie pendant une connexion, commencer une nouvelle connexion depuis cette sortie
        const socketPos = getSocketPosition(clickedSocket.nodeId, clickedSocket.socketName, 'output');
        const socketDef = getNodeDefinition(clickedSocket.nodeId)?.outputs.find((s: any) => s.name === clickedSocket.socketName);
        
        setConnectionState({
          isConnecting: true,
          sourceNodeId: clickedSocket.nodeId,
          sourceSocket: clickedSocket.socketName,
          sourceSocketType: socketDef?.type,
          sourcePos: socketPos || undefined,
          currentPos: canvasPos
        });
        } else if (clickedSocket.type === 'input' && !connectionState.isConnecting) {
        // Pour les entrées, ne plus entrer automatiquement en mode reconnexion
        // Laisser l'utilisateur créer de nouvelles connexions librement
        // La reconnexion se fera uniquement en cliquant sur un lien existant
        return;
      } else if (clickedSocket.type === 'input' && connectionState.isConnecting) {
        // Si on vient d'une sortie et qu'on arrive sur une entrée, terminer la connexion
        // Ceci sera géré dans handleMouseUp pour créer la connexion
        return;
      }
    }

    // Vérifier si on clique sur un node (on doit vérifier dans l'ordre inverse du z-index)
    const sortedNodes = getSortedNodes();
    const clickedNode = [...sortedNodes].reverse().find(node => isPointInNode(canvasPos, node.id));
    if (clickedNode) {
      // Bring the clicked node to front
      bringNodeToFront(clickedNode.id);
      onNodeSelect(clickedNode.id);
      setDragState({
        isDragging: true,
        nodeId: clickedNode.id,
        offset: {
          x: canvasPos.x - clickedNode.position.x,
          y: canvasPos.y - clickedNode.position.y
        },
        startPos: canvasPos
      });
    } else {
      // Pas de node cliqué, commencer le pan
      setPanState({
        isPanning: true,
        startPos: { x: e.clientX, y: e.clientY },
        startCamera: { x: camera.x, y: camera.y }
      });
    }
  }, [getCanvasPosition, getEdgeAtPosition, getSocketAtPosition, getSocketPosition, getNodeDefinition, getAllConnectedEdgesForSocket, getSortedNodes, isPointInNode, onNodeSelect, onEdgeDelete, bringNodeToFront, camera.x, camera.y]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const canvasPos = getCanvasPosition(e.clientX, e.clientY);

    // Update hover state for sockets
    const hoveredSocket = getSocketAtPosition(canvasPos);
    if (hoveredSocket) {
      setHoverState({
        nodeId: hoveredSocket.nodeId,
        socketName: hoveredSocket.socketName,
        socketType: hoveredSocket.type
      });
    } else {
      setHoverState({});
    }

    if (connectionState.isConnecting) {
      setConnectionState(prev => ({ ...prev, currentPos: canvasPos }));
    } else if (dragState.isDragging && dragState.nodeId && dragState.offset) {
      const rawPosition = {
        x: canvasPos.x - dragState.offset.x,
        y: canvasPos.y - dragState.offset.y
      };
      const snappedPosition = snapToGrid(rawPosition);
      
      // Calculate and show alignment guides
      const guides = calculateAlignmentGuides(dragState.nodeId, snappedPosition);
      setAlignmentState({ isActive: true, guides });
      
      onNodeMove(dragState.nodeId, snappedPosition);
    } else if (panState.isPanning && panState.startPos && panState.startCamera) {
      // Déplacement de la caméra
      const deltaX = e.clientX - panState.startPos.x;
      const deltaY = e.clientY - panState.startPos.y;
      
      setCamera({
        x: panState.startCamera.x + deltaX / camera.zoom,
        y: panState.startCamera.y + deltaY / camera.zoom,
        zoom: camera.zoom
      });
    }
  }, [getCanvasPosition, getSocketAtPosition, connectionState.isConnecting, dragState, panState, onNodeMove, camera.zoom, snapToGrid, calculateAlignmentGuides, themeSettings, bringNodeToFront]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    const canvasPos = getCanvasPosition(e.clientX, e.clientY);

    if (connectionState.isConnecting) {
      const socket = getSocketAtPosition(canvasPos);
      
      if (socket && socket.type === 'input' && 
          connectionState.sourceNodeId && connectionState.sourceSocket) {
        
        const sourceDefinition = getNodeDefinition(connectionState.sourceNodeId);
        const sourceSocketDef = sourceDefinition?.outputs.find((s: any) => s.name === connectionState.sourceSocket);
        
        // Vérifier la compatibilité des types et empêcher l'auto-connexion
        const targetDefinition = getNodeDefinition(socket.nodeId);
        const targetSocketDef = targetDefinition?.inputs.find((s: any) => s.name === socket.socketName);
        
        const typesCompatible = sourceSocketDef && targetSocketDef && (
          sourceSocketDef.type === targetSocketDef.type || 
          sourceSocketDef.type === DataType.ANY || 
          targetSocketDef.type === DataType.ANY
        );
        
        console.log('Connection attempt:', {
          sourceSocket: connectionState.sourceSocket,
          targetSocket: socket.socketName,
          sourceType: sourceSocketDef?.type,
          targetType: targetSocketDef?.type,
          typesCompatible,
          sourceNodeId: connectionState.sourceNodeId,
          targetNodeId: socket.nodeId
        });
        
        const isValidConnection = typesCompatible && connectionState.sourceNodeId !== socket.nodeId;
        
        if (isValidConnection) {
          const newEdge = {
            sourceNodeId: connectionState.sourceNodeId,
            sourceSocket: connectionState.sourceSocket,
            targetNodeId: socket.nodeId,
            targetSocket: socket.socketName,
            type: sourceSocketDef?.type || 'any'
          };
          
          // Simplement créer la nouvelle connexion - plus de logique de reconnexion
          onEdgeCreate(newEdge);
        }
      }
      
      setConnectionState({ isConnecting: false });
    }

    setDragState({ isDragging: false });
    setPanState({ isPanning: false, startPos: null, startCamera: null });
    
    // Hide alignment guides when dragging stops
    setAlignmentState({ isActive: false, guides: [] });
  }, [getCanvasPosition, connectionState, getSocketAtPosition, onEdgeCreate, onEdgeDelete]);

  // Zoom avec la molette
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    
    const zoomFactor = 0.1;
    const newZoom = e.deltaY > 0 ? 
      Math.max(0.2, camera.zoom - zoomFactor) : 
      Math.min(3, camera.zoom + zoomFactor);
    
    if (newZoom !== camera.zoom) {
      setCamera(prev => ({ ...prev, zoom: newZoom }));
    }
  }, [camera.zoom]);

  // Sync zoom with props
  useEffect(() => {
    setCamera(prev => ({ ...prev, zoom }));
  }, [zoom]);

  // Sync camera position with props and notify changes
  useEffect(() => {
    // Only sync if we're not currently panning (to avoid conflicts during drag)
    if (!panState.isPanning) {
      setCamera(prev => ({ ...prev, x: cameraProps.x, y: cameraProps.y }));
    }
  }, [cameraProps.x, cameraProps.y, panState.isPanning]);

  useEffect(() => {
    if (camera.x !== cameraProps.x || camera.y !== cameraProps.y) {
      onCameraChange({ x: camera.x, y: camera.y });
    }
  }, [camera.x, camera.y, cameraProps.x, cameraProps.y, onCameraChange]);

  // Canvas resize and render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      render();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [render]);

  useEffect(() => {
    render();
  }, [render]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full cursor-crosshair bg-background"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      onContextMenu={(e) => e.preventDefault()}
      style={{ background: '#111827' }}
    />
  );
};