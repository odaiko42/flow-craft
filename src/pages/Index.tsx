import React, { useRef } from 'react';
import { NodeCanvas } from '@/components/NodeCanvas';
import { NodeLibrary } from '@/components/NodeLibrary';
import { NodeProperties } from '@/components/NodeProperties';
import { Toolbar } from '@/components/Toolbar';
import { SettingsDialog } from '@/components/SettingsDialog';
import { AppThemeProvider } from '@/components/ThemeProvider';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { useNodeGraph } from '@/hooks/useNodeGraph';
import { NodeDefinition, Point2D } from '@/lib/types';
import { toast } from 'sonner';
import { useSettings } from '@/contexts/SettingsContext';

const IndexContent = () => {
  const {
    nodes,
    edges,
    selectedNodeId,
    nodeDefinitions,
    zoom,
    addNode,
    removeNode,
    moveNode,
    selectNode,
    addEdge,
    removeEdge,
    updateNodeParameter,
    clearGraph,
    getSelectedNode,
    getSelectedNodeDefinition,
    exportGraph,
    importGraph,
    zoomIn,
    zoomOut,
    resetView,
    recenter,
    executeGraph
  } = useNodeGraph();

  const { gridSettings } = useSettings();
  const [camera, setCamera] = React.useState({ x: 0, y: 0 });
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Utility function to snap position to grid
  const snapToGrid = React.useCallback((position: Point2D): Point2D => {
    if (!gridSettings.snapToGrid) return position;
    
    const gridSize = gridSettings.gridSize;
    return {
      x: Math.round(position.x / gridSize) * gridSize,
      y: Math.round(position.y / gridSize) * gridSize,
    };
  }, [gridSettings.snapToGrid, gridSettings.gridSize]);

  const handleNodeDragStart = (nodeDefinition: NodeDefinition) => {
    // This will be handled by the drop event
  };

  const handleCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    try {
      const nodeDefinition = JSON.parse(e.dataTransfer.getData('application/json'));
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const rawPosition: Point2D = {
          x: e.clientX - rect.left - 100,
          y: e.clientY - rect.top - 75
        };
        const snappedPosition = snapToGrid(rawPosition);
        const newNode = addNode(nodeDefinition, snappedPosition);
        toast.success(`Added ${nodeDefinition.name} node`);
      }
    } catch (error) {
      toast.error('Failed to add node');
    }
  };

  const handleCanvasDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleExecute = () => {
    if (nodes.length === 0) {
      toast.error('No nodes to execute');
      return;
    }
    
    const result = executeGraph();
    if (result.success) {
      toast.success('Graph executed successfully!');
    } else {
      toast.error(`Execution failed: ${result.error}`);
    }
  };

  const handleSave = () => {
    const graphData = exportGraph();
    localStorage.setItem('nodeGraph', JSON.stringify(graphData));
    toast.success('Graph saved successfully');
  };

  const handleLoad = () => {
    try {
      const savedGraph = localStorage.getItem('nodeGraph');
      if (savedGraph) {
        importGraph(JSON.parse(savedGraph));
        toast.success('Graph loaded successfully');
      } else {
        toast.error('No saved graph found');
      }
    } catch (error) {
      toast.error('Failed to load graph');
    }
  };

  const handleClear = () => {
    clearGraph();
    toast.success('Graph cleared');
  };

  const handleExport = () => {
    const graphData = exportGraph();
    const blob = new Blob([JSON.stringify(graphData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'node-graph.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Graph exported successfully');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          try {
            const graphData = JSON.parse(e.target.result);
            importGraph(graphData);
            toast.success('Graph imported successfully');
          } catch (error) {
            toast.error('Failed to import graph');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleRecenter = () => {
    setCamera({ x: 0, y: 0 });
    // Force une réinitialisation pour éviter les conflits d'état
    setTimeout(() => {
      setCamera({ x: 0, y: 0 });
    }, 0);
    toast.info('Canvas recentered');
  };

  const handleSettings = () => {
    setIsSettingsOpen(true);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Toolbar - Fixed at top */}
      <div className="sticky top-0 z-50 bg-background border-b">
        <Toolbar
          onExecute={handleExecute}
          onSave={handleSave}
          onLoad={handleLoad}
          onClear={handleClear}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onResetView={resetView}
          onRecenter={handleRecenter}
          onExport={handleExport}
          onImport={handleImport}
          onSettings={handleSettings}
          nodeCount={nodes.length}
          edgeCount={edges.length}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Node Library Sidebar - Fixed left panel */}
        <div className="w-80 flex-shrink-0 bg-background border-r overflow-y-auto">
          <NodeLibrary
            nodeDefinitions={nodeDefinitions}
            onNodeDragStart={handleNodeDragStart}
          />
        </div>

        {/* Canvas Area */}
        <div 
          ref={canvasRef}
          className="flex-1 relative bg-background overflow-hidden"
          onDrop={handleCanvasDrop}
          onDragOver={handleCanvasDragOver}
        >
          <NodeCanvas
            nodes={nodes}
            edges={edges}
            onNodeMove={moveNode}
            onNodeSelect={selectNode}
            onEdgeCreate={addEdge}
            onEdgeDelete={removeEdge}
            selectedNodeId={selectedNodeId}
            nodeDefinitions={nodeDefinitions}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onResetView={resetView}
            onRecenter={handleRecenter}
            zoom={zoom}
            camera={camera}
            onCameraChange={setCamera}
          />
        </div>

        {/* Properties Sidebar - Fixed right panel */}
        <div className="w-80 flex-shrink-0 bg-background border-l overflow-y-auto">
          <NodeProperties
            selectedNode={getSelectedNode()}
            nodeDefinition={getSelectedNodeDefinition()}
            onParameterChange={updateNodeParameter}
            onNodeDelete={removeNode}
          />
        </div>
      </div>

      {/* Settings Dialog */}
      <SettingsDialog 
        isOpen={isSettingsOpen} 
        onOpenChange={setIsSettingsOpen} 
      />
    </div>
  );
};

const Index = () => {
  return (
    <AppThemeProvider>
      <SettingsProvider>
        <IndexContent />
      </SettingsProvider>
    </AppThemeProvider>
  );
};

export default Index;