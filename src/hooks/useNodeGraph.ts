import { useState, useCallback } from 'react';
import { NodeInstance, Edge, NodeDefinition, Point2D, DataType } from '@/lib/types';

// Sample node definitions for demonstration
const sampleNodeDefinitions: NodeDefinition[] = [
  {
    id: 'math.add',
    type: 'math.add',
    name: 'Add',
    category: 'Math',
    description: 'Adds two numbers together',
    inputs: [
      { name: 'a', type: DataType.NUMBER, required: true },
      { name: 'b', type: DataType.NUMBER, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: [
      { name: 'precision', type: 'number', defaultValue: 2 }
    ]
  },
  {
    id: 'math.subtract',
    type: 'math.subtract',
    name: 'Subtract',
    category: 'Math',
    description: 'Subtracts the second number from the first',
    inputs: [
      { name: 'a', type: DataType.NUMBER, required: true },
      { name: 'b', type: DataType.NUMBER, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: []
  },
  {
    id: 'math.multiply',
    type: 'math.multiply',
    name: 'Multiply',
    category: 'Math',
    description: 'Multiplies two numbers',
    inputs: [
      { name: 'a', type: DataType.NUMBER, required: true },
      { name: 'b', type: DataType.NUMBER, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: []
  },
  {
    id: 'math.divide',
    type: 'math.divide',
    name: 'Divide',
    category: 'Math',
    description: 'Divides the first number by the second',
    inputs: [
      { name: 'a', type: DataType.NUMBER, required: true },
      { name: 'b', type: DataType.NUMBER, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: []
  },
  {
    id: 'math.modulo',
    type: 'math.modulo',
    name: 'Modulo',
    category: 'Math',
    description: 'Returns the remainder of the division of two numbers',
    inputs: [
      { name: 'a', type: DataType.NUMBER, required: true },
      { name: 'b', type: DataType.NUMBER, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: []
  },
  {
    id: 'math.average',
    type: 'math.average',
    name: 'Average',
    category: 'Math',
    description: 'Calculates the average of multiple numbers',
    inputs: [
      { name: 'values', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: [
      { name: 'separator', type: 'string', defaultValue: ',' }
    ]
  },
  {
    id: 'math.min',
    type: 'math.min',
    name: 'Minimum',
    category: 'Math',
    description: 'Finds the minimum value from multiple numbers',
    inputs: [
      { name: 'values', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: [
      { name: 'separator', type: 'string', defaultValue: ',' }
    ]
  },
  {
    id: 'math.max',
    type: 'math.max',
    name: 'Maximum',
    category: 'Math',
    description: 'Finds the maximum value from multiple numbers',
    inputs: [
      { name: 'values', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: [
      { name: 'separator', type: 'string', defaultValue: ',' }
    ]
  },
  {
    id: 'math.sqrt',
    type: 'math.sqrt',
    name: 'Square Root',
    category: 'Math',
    description: 'Calculates the square root of a number',
    inputs: [
      { name: 'value', type: DataType.NUMBER, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: []
  },
  {
    id: 'math.pi',
    type: 'math.pi',
    name: 'Pi Constant',
    category: 'Math',
    description: 'Returns the value of Pi (3.14159...)',
    inputs: [],
    outputs: [
      { name: 'value', type: DataType.NUMBER, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.uppercase',
    type: 'string.uppercase',
    name: 'Uppercase',
    category: 'String',
    description: 'Converts text to uppercase',
    inputs: [
      { name: 'text', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: []
  },
  {
    id: 'data.count',
    type: 'data.count',
    name: 'Count',
    category: 'Data',
    description: 'Counts the number of items in a list',
    inputs: [
      { name: 'values', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: [
      { name: 'separator', type: 'string', defaultValue: ',' }
    ]
  },
  {
    id: 'data.vlookup',
    type: 'data.vlookup',
    name: 'VLookup',
    category: 'Data',
    description: 'Searches for a value in a table and returns corresponding value',
    inputs: [
      { name: 'lookup_value', type: DataType.STRING, required: true },
      { name: 'table_data', type: DataType.STRING, required: true },
      { name: 'column_index', type: DataType.NUMBER, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: [
      { name: 'row_separator', type: 'string', defaultValue: '\n' },
      { name: 'col_separator', type: 'string', defaultValue: ',' }
    ]
  },
  {
    id: 'string.concat',
    type: 'string.concat',
    name: 'Concatenate',
    category: 'String',
    description: 'Joins two strings together',
    inputs: [
      { name: 'str1', type: DataType.STRING, required: true },
      { name: 'str2', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: [
      { name: 'separator', type: 'string', defaultValue: '' }
    ]
  },
  {
    id: 'string.left',
    type: 'string.left',
    name: 'GAUCHE',
    category: 'String',
    description: 'Returns the leftmost characters from a text string',
    inputs: [
      { name: 'text', type: DataType.STRING, required: true },
      { name: 'num_chars', type: DataType.NUMBER, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.right',
    type: 'string.right',
    name: 'DROITE',
    category: 'String',
    description: 'Returns the rightmost characters from a text string',
    inputs: [
      { name: 'text', type: DataType.STRING, required: true },
      { name: 'num_chars', type: DataType.NUMBER, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.mid',
    type: 'string.mid',
    name: 'STXT',
    category: 'String',
    description: 'Returns a specific number of characters from a text string, starting at the position you specify',
    inputs: [
      { name: 'text', type: DataType.STRING, required: true },
      { name: 'start_pos', type: DataType.NUMBER, required: true },
      { name: 'num_chars', type: DataType.NUMBER, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.len',
    type: 'string.len',
    name: 'NBCAR',
    category: 'String',
    description: 'Returns the number of characters in a text string',
    inputs: [
      { name: 'text', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.lower',
    type: 'string.lower',
    name: 'MINUSCULE',
    category: 'String',
    description: 'Converts text to lowercase',
    inputs: [
      { name: 'text', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.proper',
    type: 'string.proper',
    name: 'NOMPROPRE',
    category: 'String',
    description: 'Capitalizes the first letter of each word in a text string',
    inputs: [
      { name: 'text', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.trim',
    type: 'string.trim',
    name: 'SUPPRESPACE',
    category: 'String',
    description: 'Removes spaces from text',
    inputs: [
      { name: 'text', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.substitute',
    type: 'string.substitute',
    name: 'SUBSTITUE',
    category: 'String',
    description: 'Substitutes new text for old text in a text string',
    inputs: [
      { name: 'text', type: DataType.STRING, required: true },
      { name: 'old_text', type: DataType.STRING, required: true },
      { name: 'new_text', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.rept',
    type: 'string.rept',
    name: 'REPT',
    category: 'String',
    description: 'Repeats text a given number of times',
    inputs: [
      { name: 'text', type: DataType.STRING, required: true },
      { name: 'number_times', type: DataType.NUMBER, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.search',
    type: 'string.search',
    name: 'CHERCHE',
    category: 'String',
    description: 'Returns the number of the character at which a specific character or text string is first found',
    inputs: [
      { name: 'find_text', type: DataType.STRING, required: true },
      { name: 'within_text', type: DataType.STRING, required: true },
      { name: 'start_num', type: DataType.NUMBER, required: false }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.find',
    type: 'string.find',
    name: 'TROUVE',
    category: 'String',
    description: 'Finds one text value within another (case-sensitive)',
    inputs: [
      { name: 'find_text', type: DataType.STRING, required: true },
      { name: 'within_text', type: DataType.STRING, required: true },
      { name: 'start_num', type: DataType.NUMBER, required: false }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.clean',
    type: 'string.clean',
    name: 'EPURAGE',
    category: 'String',
    description: 'Removes all nonprintable characters from text',
    inputs: [
      { name: 'text', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.value',
    type: 'string.value',
    name: 'CNUM',
    category: 'String',
    description: 'Converts a text argument to a number',
    inputs: [
      { name: 'text', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: []
  },
  {
    id: 'string.text',
    type: 'string.text',
    name: 'TEXTE',
    category: 'String',
    description: 'Formats a number and converts it to text',
    inputs: [
      { name: 'value', type: DataType.NUMBER, required: true },
      { name: 'format_text', type: DataType.STRING, required: false }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: [
      { name: 'format', type: 'string', defaultValue: '0.00' }
    ]
  },
  {
    id: 'data.input',
    type: 'data.input',
    name: 'Input',
    category: 'Data',
    description: 'Provides input data to the graph',
    inputs: [],
    outputs: [
      { name: 'value', type: DataType.ANY, required: true }
    ],
    parameters: [
      { name: 'value', type: 'any', defaultValue: '' },
      { name: 'dataType', type: 'string', defaultValue: 'string' }
    ]
  },
  {
    id: 'data.output',
    type: 'data.output',
    name: 'Output',
    category: 'Data',
    description: 'Displays output data from the graph',
    inputs: [
      { name: 'value', type: DataType.ANY, required: true }
    ],
    outputs: [],
    parameters: [
      { name: 'label', type: 'string', defaultValue: 'Output' }
    ]
  },
  {
    id: 'logic.if',
    type: 'logic.if',
    name: 'If Condition',
    category: 'Logic',
    description: 'Conditional logic node',
    inputs: [
      { name: 'condition', type: DataType.BOOLEAN, required: true },
      { name: 'true_value', type: DataType.ANY, required: true },
      { name: 'false_value', type: DataType.ANY, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.ANY, required: true }
    ],
    parameters: []
  },
  {
    id: 'logic.if_condition',
    type: 'logic.if_condition',
    name: 'If Simple',
    category: 'Logic',
    description: 'Simple if condition that returns true/false',
    inputs: [
      { name: 'value1', type: DataType.ANY, required: true },
      { name: 'value2', type: DataType.ANY, required: true },
      { name: 'operator', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.BOOLEAN, required: true }
    ],
    parameters: [
      { name: 'operator', type: 'string', defaultValue: '==' }
    ]
  },
  {
    id: 'logic.if_multiple',
    type: 'logic.if_multiple',
    name: 'If Multiple',
    category: 'Logic',
    description: 'Multiple conditions with AND/OR logic',
    inputs: [
      { name: 'condition1', type: DataType.BOOLEAN, required: true },
      { name: 'condition2', type: DataType.BOOLEAN, required: true },
      { name: 'operator', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.BOOLEAN, required: true }
    ],
    parameters: [
      { name: 'operator', type: 'string', defaultValue: 'AND' }
    ]
  },
  {
    id: 'logic.and',
    type: 'logic.and',
    name: 'AND',
    category: 'Logic',
    description: 'Logical AND operation',
    inputs: [
      { name: 'a', type: DataType.BOOLEAN, required: true },
      { name: 'b', type: DataType.BOOLEAN, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.BOOLEAN, required: true }
    ],
    parameters: []
  },
  {
    id: 'logic.or',
    type: 'logic.or',
    name: 'OR',
    category: 'Logic',
    description: 'Logical OR operation',
    inputs: [
      { name: 'a', type: DataType.BOOLEAN, required: true },
      { name: 'b', type: DataType.BOOLEAN, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.BOOLEAN, required: true }
    ],
    parameters: []
  },
  {
    id: 'logic.not',
    type: 'logic.not',
    name: 'NOT',
    category: 'Logic',
    description: 'Logical NOT operation',
    inputs: [
      { name: 'value', type: DataType.BOOLEAN, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.BOOLEAN, required: true }
    ],
    parameters: []
  },
  {
    id: 'convert.to_string',
    type: 'convert.to_string',
    name: 'To String',
    category: 'Convert',
    description: 'Converts any value to string',
    inputs: [
      { name: 'value', type: DataType.ANY, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.STRING, required: true }
    ],
    parameters: []
  },
  {
    id: 'convert.to_number',
    type: 'convert.to_number',
    name: 'To Number',
    category: 'Convert',
    description: 'Converts string to number',
    inputs: [
      { name: 'value', type: DataType.STRING, required: true }
    ],
    outputs: [
      { name: 'result', type: DataType.NUMBER, required: true }
    ],
    parameters: []
  },
  {
    id: 'generic.custom',
    type: 'generic.custom',
    name: 'Generic Node',
    category: 'Generic',
    description: 'Customizable node with configurable inputs and outputs',
    inputs: [
      { name: 'input1', type: DataType.ANY, required: false }
    ],
    outputs: [
      { name: 'output1', type: DataType.ANY, required: false }
    ],
    parameters: [
      { name: 'nodeName', type: 'string', defaultValue: 'Custom Node' },
      { name: 'inputSockets', type: 'array', defaultValue: [{ name: 'input1', type: 'any' }] },
      { name: 'outputSockets', type: 'array', defaultValue: [{ name: 'output1', type: 'any' }] }
    ]
  }
];

export const useNodeGraph = () => {
  const [nodes, setNodes] = useState<NodeInstance[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [nodeDefinitions] = useState<NodeDefinition[]>(sampleNodeDefinitions);
  const [zoom, setZoom] = useState(1);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const addNode = useCallback((definition: NodeDefinition, position: Point2D) => {
    const newNode: NodeInstance = {
      id: generateId(),
      definitionId: definition.id,
      position,
      parameters: new Map(
        definition.parameters.map(param => [param.name, param.defaultValue])
      )
    };

    setNodes(prev => [...prev, newNode]);
    return newNode;
  }, []);

  const removeNode = useCallback((nodeId: string) => {
    setNodes(prev => prev.filter(node => node.id !== nodeId));
    setEdges(prev => prev.filter(edge => 
      edge.sourceNodeId !== nodeId && edge.targetNodeId !== nodeId
    ));
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(null);
    }
  }, [selectedNodeId]);

  const moveNode = useCallback((nodeId: string, position: Point2D) => {
    setNodes(prev => prev.map(node => 
      node.id === nodeId ? { ...node, position } : node
    ));
  }, []);

  const selectNode = useCallback((nodeId: string) => {
    setSelectedNodeId(nodeId);
  }, []);

  const addEdge = useCallback((edge: Omit<Edge, 'id'>) => {
    // Allow multiple connections to the same input socket
    // Simply add the new connection without checking for existing ones
    const newEdge: Edge = {
      ...edge,
      id: generateId()
    };
    setEdges(prev => [...prev, newEdge]);
  }, []);

  const removeEdge = useCallback((edgeId: string) => {
    setEdges(prev => prev.filter(edge => edge.id !== edgeId));
  }, []);

  const updateNodeParameter = useCallback((nodeId: string, paramName: string, value: any) => {
    setNodes(prev => prev.map(node => {
      if (node.id === nodeId) {
        const newParameters = new Map(node.parameters);
        newParameters.set(paramName, value);
        
        // Pour les nodes génériques, nettoyer les connexions invalides si on change les sockets
        if (paramName === 'inputSockets' || paramName === 'outputSockets') {
          const nodeDefinition = nodeDefinitions.find(def => def.id === node.definitionId);
          if (nodeDefinition && nodeDefinition.type === 'generic.custom') {
            // Cette mise à jour sera gérée par l'effet suivant
            setTimeout(() => {
              cleanupInvalidConnections(nodeId, paramName, value);
            }, 0);
          }
        }
        
        return { ...node, parameters: newParameters };
      }
      return node;
    }));
  }, [nodeDefinitions]);

  const cleanupInvalidConnections = useCallback((nodeId: string, paramName: string, socketsJson: string) => {
    try {
      const sockets = JSON.parse(socketsJson);
      const socketNames = sockets.map((s: any) => s.name);
      
      setEdges(prev => prev.filter(edge => {
        if (paramName === 'inputSockets' && edge.targetNodeId === nodeId) {
          return socketNames.includes(edge.targetSocket);
        }
        if (paramName === 'outputSockets' && edge.sourceNodeId === nodeId) {
          return socketNames.includes(edge.sourceSocket);
        }
        return true;
      }));
    } catch (error) {
      console.warn('Failed to cleanup connections:', error);
    }
  }, []);

  const clearGraph = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setSelectedNodeId(null);
  }, []);

  const getSelectedNode = useCallback(() => {
    return selectedNodeId ? nodes.find(n => n.id === selectedNodeId) || null : null;
  }, [nodes, selectedNodeId]);

  const getSelectedNodeDefinition = useCallback(() => {
    const selectedNode = getSelectedNode();
    return selectedNode 
      ? nodeDefinitions.find(def => def.id === selectedNode.definitionId) || null 
      : null;
  }, [getSelectedNode, nodeDefinitions]);

  const exportGraph = useCallback(() => {
    return {
      nodes: nodes.map(node => ({
        ...node,
        parameters: Object.fromEntries(node.parameters)
      })),
      edges
    };
  }, [nodes, edges]);

  const importGraph = useCallback((graphData: any) => {
    const importedNodes = graphData.nodes.map((node: any) => ({
      ...node,
      parameters: new Map(Object.entries(node.parameters || {}))
    }));
    
    setNodes(importedNodes);
    setEdges(graphData.edges || []);
    setSelectedNodeId(null);
  }, []);

  const zoomIn = useCallback(() => {
    setZoom(prev => Math.min(3, prev + 0.2));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom(prev => Math.max(0.2, prev - 0.2));
  }, []);

  const resetView = useCallback(() => {
    setZoom(1);
  }, []);

  const recenter = useCallback(() => {
    // Cette fonction sera appelée depuis Index.tsx pour recentrer la caméra
    return { x: 0, y: 0 };
  }, []);

  // Function to execute the graph
  const executeGraph = useCallback(() => {
    console.log('Starting graph execution with nodes:', nodes.length);
    
    // Create a map to store computed values for each node
    const nodeValues = new Map<string, Map<string, any>>();
    
    // Helper function to evaluate a node
    const evaluateNode = (nodeId: string): boolean => {
      console.log('Evaluating node:', nodeId);
      const node = nodes.find(n => n.id === nodeId);
      const definition = nodeDefinitions.find(def => def.id === node?.definitionId);
      
      if (!node || !definition) {
        console.log('Node or definition not found:', nodeId);
        return false;
      }
      
      console.log('Node type:', definition.type, 'Node name:', definition.name);
      
      // Skip if already evaluated
      if (nodeValues.has(nodeId)) {
        console.log('Node already evaluated:', nodeId);
        return true;
      }
      
      // Get input values from connected edges
      const inputValues = new Map<string, any>();
      
      // Check all input sockets
      definition.inputs.forEach((input: any) => {
        const connectedEdge = edges.find(edge => 
          edge.targetNodeId === nodeId && edge.targetSocket === input.name
        );
        
        if (connectedEdge) {
          // Recursively evaluate source node if not already done
          if (!nodeValues.has(connectedEdge.sourceNodeId)) {
            if (!evaluateNode(connectedEdge.sourceNodeId)) {
              return false;
            }
          }
          
          // Get the output value from source node
          const sourceOutputs = nodeValues.get(connectedEdge.sourceNodeId);
          if (sourceOutputs?.has(connectedEdge.sourceSocket)) {
            inputValues.set(input.name, sourceOutputs.get(connectedEdge.sourceSocket));
          }
        } else {
          // Use parameter value if no connection
          const paramValue = node.parameters.get(input.name);
          if (paramValue !== undefined) {
            inputValues.set(input.name, paramValue);
          }
        }
      });
      
      // Evaluate the node based on its type
      const outputValues = new Map<string, any>();
      
      switch (definition.type) {
        case 'data.input':
          const inputValue = node.parameters.get('value') || '';
          console.log('Input node value:', inputValue);
          outputValues.set('value', inputValue);
          break;
          
        case 'converters.to_number':
          const convertTextValue = inputValues.get('value') || node.parameters.get('value') || '0';
          console.log('Converting to number:', convertTextValue);
          const numberResult = parseFloat(convertTextValue.toString());
          console.log('Converted result:', numberResult);
          outputValues.set('result', numberResult);
          break;
          
        case 'math.add':
          const a = inputValues.get('a') || 0;
          const b = inputValues.get('b') || 0;
          console.log('Adding:', a, '+', b);
          const addResult = Number(a) + Number(b);
          console.log('Add result:', addResult);
          outputValues.set('result', addResult);
          break;
          
        case 'math.subtract':
          const subA = inputValues.get('a') || 0;
          const subB = inputValues.get('b') || 0;
          console.log('Subtracting:', subA, '-', subB);
          const subResult = Number(subA) - Number(subB);
          console.log('Subtract result:', subResult);
          outputValues.set('result', subResult);
          break;
          
        case 'math.multiply':
          const mulA = inputValues.get('a') || 0;
          const mulB = inputValues.get('b') || 0;
          console.log('Multiplying:', mulA, '*', mulB);
          const mulResult = Number(mulA) * Number(mulB);
          console.log('Multiply result:', mulResult);
          outputValues.set('result', mulResult);
          break;
          
        case 'math.divide':
          const divA = inputValues.get('a') || 0;
          const divB = inputValues.get('b') || 1;
          console.log('Dividing:', divA, '/', divB);
          const divResult = Number(divB) !== 0 ? Number(divA) / Number(divB) : 0;
          console.log('Divide result:', divResult);
          outputValues.set('result', divResult);
          break;
          
        case 'math.modulo':
          const modA = inputValues.get('a') || 0;
          const modB = inputValues.get('b') || 1;
          console.log('Modulo:', modA, '%', modB);
          const modResult = Number(modB) !== 0 ? Number(modA) % Number(modB) : 0;
          console.log('Modulo result:', modResult);
          outputValues.set('result', modResult);
          break;
          
        case 'string.concat':
          const str1 = inputValues.get('str1') || '';
          const str2 = inputValues.get('str2') || '';
          outputValues.set('result', str1.toString() + str2.toString());
          break;
          
        case 'data.output':
          const displayValue = inputValues.get('value');
          console.log('Output node - displaying value:', displayValue);
          outputValues.set('value', displayValue);
          break;
          
        case 'logic.if_condition':
          const value1 = inputValues.get('value1') || '';
          const value2 = inputValues.get('value2') || '';
          const operator = inputValues.get('operator') || node.parameters.get('operator') || '==';
          
          let conditionResult = false;
          switch (operator.toString()) {
            case '==':
            case '=':
              conditionResult = value1.toString() === value2.toString();
              break;
            case '!=':
            case '<>':
              conditionResult = value1.toString() !== value2.toString();
              break;
            case '>':
              conditionResult = Number(value1) > Number(value2);
              break;
            case '<':
              conditionResult = Number(value1) < Number(value2);
              break;
            case '>=':
              conditionResult = Number(value1) >= Number(value2);
              break;
            case '<=':
              conditionResult = Number(value1) <= Number(value2);
              break;
          }
          
          console.log('If condition:', value1, operator, value2, '=', conditionResult);
          outputValues.set('result', conditionResult);
          break;
          
        case 'logic.if_multiple':
          const condition1 = inputValues.get('condition1') || false;
          const condition2 = inputValues.get('condition2') || false;
          const logicOp = inputValues.get('operator') || node.parameters.get('operator') || 'AND';
          
          let multipleResult = false;
          if (logicOp.toString().toUpperCase() === 'AND') {
            multipleResult = Boolean(condition1) && Boolean(condition2);
          } else if (logicOp.toString().toUpperCase() === 'OR') {
            multipleResult = Boolean(condition1) || Boolean(condition2);
          }
          
          console.log('If multiple:', condition1, logicOp, condition2, '=', multipleResult);
          outputValues.set('result', multipleResult);
          break;
          
        case 'string.left':
          const leftText = inputValues.get('text') || '';
          const leftChars = Number(inputValues.get('num_chars') || 0);
          const leftResult = leftText.toString().substring(0, Math.max(0, leftChars));
          console.log('LEFT:', leftText, leftChars, '=', leftResult);
          outputValues.set('result', leftResult);
          break;
          
        case 'string.right':
          const rightText = inputValues.get('text') || '';
          const rightChars = Number(inputValues.get('num_chars') || 0);
          const rightResult = rightText.toString().slice(-Math.max(0, rightChars));
          console.log('RIGHT:', rightText, rightChars, '=', rightResult);
          outputValues.set('result', rightResult);
          break;
          
        case 'string.mid':
          const midText = inputValues.get('text') || '';
          const startPos = Number(inputValues.get('start_pos') || 1) - 1; // Convert to 0-based index
          const midChars = Number(inputValues.get('num_chars') || 0);
          const midResult = midText.toString().substring(Math.max(0, startPos), Math.max(0, startPos + midChars));
          console.log('MID:', midText, startPos + 1, midChars, '=', midResult);
          outputValues.set('result', midResult);
          break;
          
        case 'string.len':
          const lenText = inputValues.get('text') || '';
          const lenResult = lenText.toString().length;
          console.log('LEN:', lenText, '=', lenResult);
          outputValues.set('result', lenResult);
          break;
          
        case 'string.lower':
          const lowerText = inputValues.get('text') || '';
          const lowerResult = lowerText.toString().toLowerCase();
          console.log('LOWER:', lowerText, '=', lowerResult);
          outputValues.set('result', lowerResult);
          break;
          
        case 'string.proper':
          const properText = inputValues.get('text') || '';
          const properResult = properText.toString().replace(/\w\S*/g, (txt) => 
            txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
          );
          console.log('PROPER:', properText, '=', properResult);
          outputValues.set('result', properResult);
          break;
          
        case 'string.trim':
          const trimText = inputValues.get('text') || '';
          const trimResult = trimText.toString().trim().replace(/\s+/g, ' ');
          console.log('TRIM:', trimText, '=', trimResult);
          outputValues.set('result', trimResult);
          break;
          
        case 'string.substitute':
          const substituteText = inputValues.get('text') || '';
          const substituteOldText = inputValues.get('old_text') || '';
          const substituteNewText = inputValues.get('new_text') || '';
          const substituteResult = substituteText.toString().replace(new RegExp(substituteOldText.toString().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), substituteNewText.toString());
          console.log('SUBSTITUTE:', substituteText, substituteOldText, substituteNewText, '=', substituteResult);
          outputValues.set('result', substituteResult);
          break;
          
        case 'string.rept':
          const reptText = inputValues.get('text') || '';
          const reptTimes = Math.max(0, Number(inputValues.get('number_times') || 0));
          const reptResult = reptText.toString().repeat(reptTimes);
          console.log('REPT:', reptText, reptTimes, '=', reptResult);
          outputValues.set('result', reptResult);
          break;
          
        case 'string.search':
          const searchFind = inputValues.get('find_text') || '';
          const searchWithin = inputValues.get('within_text') || '';
          const searchStart = Math.max(1, Number(inputValues.get('start_num') || 1)) - 1;
          const searchIndex = searchWithin.toString().toLowerCase().indexOf(searchFind.toString().toLowerCase(), searchStart);
          const searchResult = searchIndex >= 0 ? searchIndex + 1 : -1; // Convert to 1-based index
          console.log('SEARCH:', searchFind, 'in', searchWithin, 'from', searchStart + 1, '=', searchResult);
          outputValues.set('result', searchResult);
          break;
          
        case 'string.find':
          const findFind = inputValues.get('find_text') || '';
          const findWithin = inputValues.get('within_text') || '';
          const findStart = Math.max(1, Number(inputValues.get('start_num') || 1)) - 1;
          const findIndex = findWithin.toString().indexOf(findFind.toString(), findStart);
          const findResult = findIndex >= 0 ? findIndex + 1 : -1; // Convert to 1-based index
          console.log('FIND:', findFind, 'in', findWithin, 'from', findStart + 1, '=', findResult);
          outputValues.set('result', findResult);
          break;
          
        case 'string.clean':
          const cleanText = inputValues.get('text') || '';
          const cleanResult = cleanText.toString().replace(/[\x00-\x1F\x7F-\x9F]/g, '');
          console.log('CLEAN:', cleanText, '=', cleanResult);
          outputValues.set('result', cleanResult);
          break;
          
        case 'string.value':
          const valueText = inputValues.get('text') || '0';
          const valueResult = parseFloat(valueText.toString().replace(/[^\d.-]/g, '')) || 0;
          console.log('VALUE:', valueText, '=', valueResult);
          outputValues.set('result', valueResult);
          break;
          
        case 'string.text':
          const formatTextValue = Number(inputValues.get('value') || 0);
          const formatTextFormat = inputValues.get('format_text') || node.parameters.get('format') || '0.00';
          let formatTextResult = formatTextValue.toString();
          
          // Simple formatting based on format string
          if (formatTextFormat.toString().includes('.')) {
            const decimals = formatTextFormat.toString().split('.')[1].length;
            formatTextResult = formatTextValue.toFixed(decimals);
          }
          
          console.log('TEXT:', formatTextValue, 'with format', formatTextFormat, '=', formatTextResult);
          outputValues.set('result', formatTextResult);
          break;
          
        case 'logic.and':
          const andA = inputValues.get('a') || false;
          const andB = inputValues.get('b') || false;
          const andResult = Boolean(andA) && Boolean(andB);
          console.log('AND:', andA, '&&', andB, '=', andResult);
          outputValues.set('result', andResult);
          break;
          
        case 'logic.or':
          const orA = inputValues.get('a') || false;
          const orB = inputValues.get('b') || false;
          const orResult = Boolean(orA) || Boolean(orB);
          console.log('OR:', orA, '||', orB, '=', orResult);
          outputValues.set('result', orResult);
          break;
          
        case 'logic.not':
          const notValue = inputValues.get('value') || false;
          const notResult = !Boolean(notValue);
          console.log('NOT:', notValue, '=', notResult);
          outputValues.set('result', notResult);
          break;
          
        default:
          // For other node types, just pass through the first input
          if (definition.inputs.length > 0 && definition.outputs.length > 0) {
            const firstInput = definition.inputs[0];
            const firstOutput = definition.outputs[0];
            outputValues.set(firstOutput.name, inputValues.get(firstInput.name));
          }
          break;
          
        case 'math.average':
          const avgValues = inputValues.get('values') || '';
          const avgSeparator = node.parameters.get('separator') || ',';
          const avgNumbers = avgValues.toString().split(avgSeparator).map(v => parseFloat(v.trim())).filter(n => !isNaN(n));
          const avgResult = avgNumbers.length > 0 ? avgNumbers.reduce((a, b) => a + b, 0) / avgNumbers.length : 0;
          console.log('Average calculation:', avgNumbers, '=', avgResult);
          outputValues.set('result', avgResult);
          break;
          
        case 'math.min':
          const minValues = inputValues.get('values') || '';
          const minSeparator = node.parameters.get('separator') || ',';
          const minNumbers = minValues.toString().split(minSeparator).map(v => parseFloat(v.trim())).filter(n => !isNaN(n));
          const minResult = minNumbers.length > 0 ? Math.min(...minNumbers) : 0;
          console.log('Min calculation:', minNumbers, '=', minResult);
          outputValues.set('result', minResult);
          break;
          
        case 'math.max':
          const maxValues = inputValues.get('values') || '';
          const maxSeparator = node.parameters.get('separator') || ',';
          const maxNumbers = maxValues.toString().split(maxSeparator).map(v => parseFloat(v.trim())).filter(n => !isNaN(n));
          const maxResult = maxNumbers.length > 0 ? Math.max(...maxNumbers) : 0;
          console.log('Max calculation:', maxNumbers, '=', maxResult);
          outputValues.set('result', maxResult);
          break;
          
        case 'math.sqrt':
          const sqrtValue = inputValues.get('value') || 0;
          const sqrtResult = Math.sqrt(Number(sqrtValue));
          console.log('Square root:', sqrtValue, '=', sqrtResult);
          outputValues.set('result', sqrtResult);
          break;
          
        case 'math.pi':
          console.log('Pi constant:', Math.PI);
          outputValues.set('value', Math.PI);
          break;
          
        case 'string.uppercase':
          const upperText = inputValues.get('text') || '';
          const upperResult = upperText.toString().toUpperCase();
          console.log('Uppercase:', upperText, '=', upperResult);
          outputValues.set('result', upperResult);
          break;
          
        case 'string.concat':
          const concatStr1 = inputValues.get('str1') || '';
          const concatStr2 = inputValues.get('str2') || '';
          const concatSeparator = node.parameters.get('separator') || '';
          const concatResult = concatStr1.toString() + concatSeparator + concatStr2.toString();
          console.log('Concatenate:', concatStr1, '+', concatStr2, 'with separator "' + concatSeparator + '" =', concatResult);
          outputValues.set('result', concatResult);
          break;
          
        case 'string.left':
          const leftStringText = inputValues.get('text') || '';
          const leftStringNumChars = Number(inputValues.get('num_chars') || 0);
          const leftStringResult = leftStringText.toString().substring(0, Math.max(0, leftStringNumChars));
          console.log('Left:', leftStringText, 'chars:', leftStringNumChars, '=', leftStringResult);
          outputValues.set('result', leftStringResult);
          break;
          
        case 'string.right':
          const rightStringText = inputValues.get('text') || '';
          const rightStringNumChars = Number(inputValues.get('num_chars') || 0);
          const rightStringStr = rightStringText.toString();
          const rightStringResult = rightStringStr.substring(Math.max(0, rightStringStr.length - rightStringNumChars));
          console.log('Right:', rightStringText, 'chars:', rightStringNumChars, '=', rightStringResult);
          outputValues.set('result', rightStringResult);
          break;
          
        case 'string.mid':
          const midStringText = inputValues.get('text') || '';
          const midStringStartPos = Number(inputValues.get('start_pos') || 1);
          const midStringNumChars = Number(inputValues.get('num_chars') || 0);
          const midStringStr = midStringText.toString();
          const midStringResult = midStringStr.substring(Math.max(0, midStringStartPos - 1), Math.max(0, midStringStartPos - 1 + midStringNumChars));
          console.log('Mid:', midStringText, 'start:', midStringStartPos, 'chars:', midStringNumChars, '=', midStringResult);
          outputValues.set('result', midStringResult);
          break;
          
        case 'string.len':
          const lenStringText = inputValues.get('text') || '';
          const lenStringResult = lenStringText.toString().length;
          console.log('Length:', lenStringText, '=', lenStringResult);
          outputValues.set('result', lenStringResult);
          break;
          
        case 'string.lower':
          const lowerStringText = inputValues.get('text') || '';
          const lowerStringResult = lowerStringText.toString().toLowerCase();
          console.log('Lowercase:', lowerStringText, '=', lowerStringResult);
          outputValues.set('result', lowerStringResult);
          break;
          
        case 'string.proper':
          const properStringText = inputValues.get('text') || '';
          const properStringResult = properStringText.toString().replace(/\w\S*/g, (txt) => 
            txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
          );
          console.log('Proper case:', properStringText, '=', properStringResult);
          outputValues.set('result', properStringResult);
          break;
          
        case 'string.trim':
          const trimStringText = inputValues.get('text') || '';
          const trimStringResult = trimStringText.toString().replace(/\s+/g, ' ').trim();
          console.log('Suppress spaces:', trimStringText, '=', trimStringResult);
          outputValues.set('result', trimStringResult);
          break;
          
        case 'string.substitute':
          const subStringText = inputValues.get('text') || '';
          const subStringOldText = inputValues.get('old_text') || '';
          const subStringNewText = inputValues.get('new_text') || '';
          const subStringResult = subStringText.toString().replace(new RegExp(subStringOldText.toString().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), subStringNewText.toString());
          console.log('Substitute:', subStringText, 'replace:', subStringOldText, 'with:', subStringNewText, '=', subStringResult);
          outputValues.set('result', subStringResult);
          break;
          
        case 'string.rept':
          const reptStringText = inputValues.get('text') || '';
          const reptStringNumberTimes = Number(inputValues.get('number_times') || 0);
          const reptStringResult = reptStringText.toString().repeat(Math.max(0, reptStringNumberTimes));
          console.log('Repeat:', reptStringText, 'times:', reptStringNumberTimes, '=', reptStringResult);
          outputValues.set('result', reptStringResult);
          break;
          
        case 'data.count':
          const countValues = inputValues.get('values') || '';
          const countSeparator = node.parameters.get('separator') || ',';
          const countItems = countValues.toString().split(countSeparator).filter(item => item.trim() !== '');
          const countResult = countItems.length;
          console.log('Count items:', countItems, '=', countResult);
          outputValues.set('result', countResult);
          break;
          
        case 'data.vlookup':
          const lookupValue = inputValues.get('lookup_value') || '';
          const tableData = inputValues.get('table_data') || '';
          const columnIndex = Number(inputValues.get('column_index') || 1);
          const rowSeparator = node.parameters.get('row_separator') || '\n';
          const colSeparator = node.parameters.get('col_separator') || ',';
          
          const rows = tableData.toString().split(rowSeparator);
          let vlookupResult = '';
          
          for (const row of rows) {
            const columns = row.split(colSeparator);
            if (columns.length > 0 && columns[0].trim() === lookupValue.toString().trim()) {
              if (columnIndex > 0 && columnIndex <= columns.length) {
                vlookupResult = columns[columnIndex - 1].trim();
              }
              break;
            }
          }
          
          console.log('VLookup:', lookupValue, 'in table, column', columnIndex, '=', vlookupResult);
          outputValues.set('result', vlookupResult);
          break;
      }
      
      console.log('Node outputs for', nodeId, ':', Object.fromEntries(outputValues));
      nodeValues.set(nodeId, outputValues);
      return true;
    };
    
    // Evaluate all nodes
    const success = nodes.every(node => evaluateNode(node.id));
    
    if (success) {
      // Update nodes with computed values (for display purposes)
      setNodes(prev => prev.map(node => {
        const computedValues = nodeValues.get(node.id);
        if (computedValues) {
          const newParameters = new Map(node.parameters);
          computedValues.forEach((value, key) => {
            newParameters.set(`_computed_${key}`, value);
          });
          return { ...node, parameters: newParameters };
        }
        return node;
      }));
      
      return { success: true, results: nodeValues };
    } else {
      return { success: false, error: 'Failed to evaluate some nodes' };
    }
  }, [nodes, edges, nodeDefinitions]);

  return {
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
  };
};