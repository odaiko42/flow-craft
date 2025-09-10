import React, { useState } from 'react';
import { NodeDefinition, DataType } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface NodeLibraryProps {
  nodeDefinitions: NodeDefinition[];
  onNodeDragStart: (nodeDefinition: NodeDefinition) => void;
}

const getDataTypeColor = (type: DataType): string => {
  switch (type) {
    case DataType.STRING: return 'bg-yellow-500/20 text-yellow-300';
    case DataType.NUMBER: return 'bg-green-500/20 text-green-300';
    case DataType.BOOLEAN: return 'bg-purple-500/20 text-purple-300';
    case DataType.IMAGE: return 'bg-pink-500/20 text-pink-300';
    case DataType.AUDIO: return 'bg-cyan-500/20 text-cyan-300';
    case DataType.VIDEO: return 'bg-red-500/20 text-red-300';
    default: return 'bg-gray-500/20 text-gray-300';
  }
};

export const NodeLibrary: React.FC<NodeLibraryProps> = ({
  nodeDefinitions,
  onNodeDragStart
}) => {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const categories = React.useMemo(() => {
    const categoryMap = new Map<string, NodeDefinition[]>();
    
    nodeDefinitions.forEach(node => {
      const category = node.category || 'General';
      if (!categoryMap.has(category)) {
        categoryMap.set(category, []);
      }
      categoryMap.get(category)!.push(node);
    });
    
    return Array.from(categoryMap.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [nodeDefinitions]);

  const handleDragStart = (e: React.DragEvent, nodeDefinition: NodeDefinition) => {
    e.dataTransfer.setData('application/json', JSON.stringify(nodeDefinition));
    onNodeDragStart(nodeDefinition);
  };

  const toggleNodeExpansion = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  return (
    <div className="h-full bg-surface border-r border-border">
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground">Node Library</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Drag nodes to the canvas to create your graph
        </p>
      </div>

      <ScrollArea className="flex-1 p-4">
        <Accordion type="multiple" className="space-y-2">
          {categories.map(([category, nodes]) => (
            <AccordionItem 
              key={category} 
              value={category}
              className="border border-border/50 rounded-lg bg-surface-elevated"
            >
              <AccordionTrigger className="px-4 py-3 hover:no-underline">
                <div className="flex items-center justify-between w-full">
                  <h3 className="text-sm font-medium text-foreground uppercase tracking-wide">
                    {category}
                  </h3>
                  <Badge variant="outline" className="text-xs mr-2">
                    {nodes.length}
                  </Badge>
                </div>
              </AccordionTrigger>
              
              <AccordionContent className="px-4 pb-4">
                <div className="space-y-2">
                  {nodes.map(node => {
                    const isExpanded = expandedNodes.has(node.id);
                    return (
                      <Card
                        key={node.id}
                        className="cursor-grab active:cursor-grabbing transition-all hover:scale-105 hover:shadow-lg bg-surface border-border/50 hover:border-primary/50"
                        draggable
                        onDragStart={(e) => handleDragStart(e, node)}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm text-foreground">{node.name}</CardTitle>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleNodeExpansion(node.id);
                              }}
                              className="p-1 hover:bg-muted rounded-sm transition-colors"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                              ) : (
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                              )}
                            </button>
                          </div>
                        </CardHeader>
                        
                        <CardContent className="pt-0 space-y-3">
                          {node.description && (
                            <p className="text-xs text-muted-foreground">
                              {node.description}
                            </p>
                          )}

                          {isExpanded && (
                            <>
                              {/* Input sockets */}
                              {node.inputs.length > 0 && (
                                <div className="space-y-1">
                                  <p className="text-xs font-medium text-foreground opacity-70">Inputs:</p>
                                  <div className="flex flex-wrap gap-1">
                                    {node.inputs.map(input => (
                                      <Badge
                                        key={input.name}
                                        className={`text-xs ${getDataTypeColor(input.type)}`}
                                        variant="outline"
                                      >
                                        {input.name}: {input.type}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Output sockets */}
                              {node.outputs.length > 0 && (
                                <div className="space-y-1">
                                  <p className="text-xs font-medium text-foreground opacity-70">Outputs:</p>
                                  <div className="flex flex-wrap gap-1">
                                    {node.outputs.map(output => (
                                      <Badge
                                        key={output.name}
                                        className={`text-xs ${getDataTypeColor(output.type)}`}
                                        variant="outline"
                                      >
                                        {output.name}: {output.type}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Usage instructions */}
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-foreground opacity-70">Usage:</p>
                                <p className="text-xs text-muted-foreground italic">
                                  Drag this node to the canvas to use it in your graph.
                                  {node.inputs.length > 0 && " Connect input values from other nodes or set parameters."}
                                  {node.outputs.length > 0 && " Use outputs to connect to other nodes."}
                                </p>
                              </div>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </ScrollArea>
    </div>
  );
};