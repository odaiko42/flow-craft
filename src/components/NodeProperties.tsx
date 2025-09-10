import React from 'react';
import { NodeInstance, NodeDefinition, DataType } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { GenericNodeConfig } from './GenericNodeConfig';

interface NodePropertiesProps {
  selectedNode: NodeInstance | null;
  nodeDefinition: NodeDefinition | null;
  onParameterChange: (nodeId: string, paramName: string, value: any) => void;
  onNodeDelete: (nodeId: string) => void;
}

export const NodeProperties: React.FC<NodePropertiesProps> = ({
  selectedNode,
  nodeDefinition,
  onParameterChange,
  onNodeDelete
}) => {
  if (!selectedNode || !nodeDefinition) {
    return (
      <div className="h-full bg-surface border-l border-border flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <p className="text-sm">Select a node to view properties</p>
        </div>
      </div>
    );
  }

  const handleParameterChange = (paramName: string, value: any) => {
    onParameterChange(selectedNode.id, paramName, value);
  };

  // Gestion spéciale pour les nodes génériques
  const isGenericNode = nodeDefinition.type === 'generic.custom';

  const handleGenericNodeNameChange = (name: string) => {
    handleParameterChange('nodeName', name);
  };

  const handleGenericInputSocketsChange = (sockets: Array<{name: string, type: DataType}>) => {
    handleParameterChange('inputSockets', JSON.stringify(sockets));
  };

  const handleGenericOutputSocketsChange = (sockets: Array<{name: string, type: DataType}>) => {
    handleParameterChange('outputSockets', JSON.stringify(sockets));
  };

  const getGenericSockets = (paramName: string) => {
    try {
      const socketsParam = selectedNode.parameters.get(paramName);
      if (typeof socketsParam === 'string') {
        return JSON.parse(socketsParam);
      }
      return socketsParam || [];
    } catch {
      return [];
    }
  };

  return (
    <div className="h-full bg-surface border-l border-border">
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground">Properties</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Configure the selected node
        </p>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6">
          {/* Node Info */}
          <Card className="bg-surface-elevated border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-foreground flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isGenericNode ? 
                    (selectedNode.parameters.get('nodeName') || nodeDefinition.name) :
                    nodeDefinition.name
                  }
                  <Badge variant="outline" className="text-xs">
                    {nodeDefinition.category}
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNodeDelete(selectedNode.id)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs font-medium text-muted-foreground">Node ID</Label>
                <p className="text-sm text-foreground font-mono">{selectedNode.id}</p>
              </div>

              {nodeDefinition.description && (
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Description</Label>
                  <p className="text-sm text-foreground">{nodeDefinition.description}</p>
                </div>
              )}

              <div>
                <Label className="text-xs font-medium text-muted-foreground">Position</Label>
                <p className="text-sm text-foreground font-mono">
                  X: {Math.round(selectedNode.position.x)}, Y: {Math.round(selectedNode.position.y)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Configuration spéciale pour les nodes génériques */}
          {isGenericNode ? (
            <GenericNodeConfig
              nodeName={selectedNode.parameters.get('nodeName') || 'Custom Node'}
              inputSockets={getGenericSockets('inputSockets')}
              outputSockets={getGenericSockets('outputSockets')}
              onNodeNameChange={handleGenericNodeNameChange}
              onInputSocketsChange={handleGenericInputSocketsChange}
              onOutputSocketsChange={handleGenericOutputSocketsChange}
            />
          ) : (
            <>
              {/* Parameters normaux */}
              {nodeDefinition.parameters.length > 0 && (
                <Card className="bg-surface-elevated border-border/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base text-foreground">Parameters</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {nodeDefinition.parameters.map(param => (
                      <div key={param.name} className="space-y-2">
                        <Label 
                          htmlFor={`param-${param.name}`}
                          className="text-sm font-medium text-foreground"
                        >
                          {param.name}
                          {param.type && (
                            <Badge variant="outline" className="ml-2 text-xs">
                              {param.type}
                            </Badge>
                          )}
                        </Label>
                        
                        <Input
                          id={`param-${param.name}`}
                          value={selectedNode.parameters.get(param.name) || param.defaultValue || ''}
                          onChange={(e) => handleParameterChange(param.name, e.target.value)}
                          className="bg-background border-border"
                          placeholder={`Enter ${param.name}...`}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Input Sockets */}
              {nodeDefinition.inputs.length > 0 && (
                <Card className="bg-surface-elevated border-border/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base text-foreground">Input Sockets</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {nodeDefinition.inputs.map(input => (
                      <div key={input.name} className="flex items-center justify-between p-2 rounded-md bg-background/50">
                        <div>
                          <p className="text-sm font-medium text-foreground">{input.name}</p>
                          {input.description && (
                            <p className="text-xs text-muted-foreground">{input.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {input.type}
                          </Badge>
                          {input.required && (
                            <Badge variant="destructive" className="text-xs">
                              Required
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Output Sockets */}
              {nodeDefinition.outputs.length > 0 && (
                <Card className="bg-surface-elevated border-border/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base text-foreground">Output Sockets</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {nodeDefinition.outputs.map(output => (
                      <div key={output.name} className="flex items-center justify-between p-2 rounded-md bg-background/50">
                        <div>
                          <p className="text-sm font-medium text-foreground">{output.name}</p>
                          {output.description && (
                            <p className="text-xs text-muted-foreground">{output.description}</p>
                          )}
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {output.type}
                        </Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};