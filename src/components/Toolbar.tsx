import React from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  Save, 
  FolderOpen, 
  Plus, 
  Trash2, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw,
  Move,
  Settings,
  Download,
  Upload
} from 'lucide-react';

interface ToolbarProps {
  onExecute: () => void;
  onSave: () => void;
  onLoad: () => void;
  onClear: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onRecenter: () => void;
  onExport: () => void;
  onImport: () => void;
  onSettings: () => void;
  nodeCount: number;
  edgeCount: number;
  isExecuting?: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onExecute,
  onSave,
  onLoad,
  onClear,
  onZoomIn,
  onZoomOut,
  onResetView,
  onRecenter,
  onExport,
  onImport,
  onSettings,
  nodeCount,
  edgeCount,
  isExecuting = false
}) => {
  return (
    <div className="h-14 bg-surface border-b border-border flex items-center px-4 gap-3">
      {/* Graph Actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="default"
          size="sm"
          onClick={onExecute}
          disabled={isExecuting}
          className="bg-gradient-to-r from-primary to-primary-glow hover:from-primary-dark hover:to-primary"
        >
          <Play className="w-4 h-4 mr-2" />
          {isExecuting ? 'Executing...' : 'Execute'}
        </Button>
        
        <Button variant="outline" size="sm" onClick={onSave}>
          <Save className="w-4 h-4 mr-2" />
          Save
        </Button>
        
        <Button variant="outline" size="sm" onClick={onLoad}>
          <FolderOpen className="w-4 h-4 mr-2" />
          Load
        </Button>
      </div>

      <Separator orientation="vertical" className="h-8" />

      {/* File Operations */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onImport}>
          <Upload className="w-4 h-4 mr-2" />
          Import
        </Button>
        
        <Button variant="ghost" size="sm" onClick={onExport}>
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </div>

      <Separator orientation="vertical" className="h-8" />

      {/* View Controls */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onZoomIn}>
          <ZoomIn className="w-4 h-4" />
        </Button>
        
        <Button variant="ghost" size="sm" onClick={onZoomOut}>
          <ZoomOut className="w-4 h-4" />
        </Button>
        
        <Button variant="ghost" size="sm" onClick={onResetView}>
          <RotateCcw className="w-4 h-4" />
        </Button>
        
        <Button variant="ghost" size="sm" onClick={onRecenter}>
          <Move className="w-4 h-4" />
        </Button>
      </div>

      <Separator orientation="vertical" className="h-8" />

      {/* Danger Zone */}
      <div className="flex items-center gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onClear}
          className="border-destructive/50 text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Clear All
        </Button>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Graph Stats */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {nodeCount} nodes
          </Badge>
          <Badge variant="outline" className="text-xs">
            {edgeCount} edges
          </Badge>
        </div>
        
        <Separator orientation="vertical" className="h-8" />
        
        <Button variant="ghost" size="sm" onClick={onSettings}>
          <Settings className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};