import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import { DataType } from '@/lib/types';

interface SocketConfig {
  name: string;
  type: DataType;
}

interface GenericNodeConfigProps {
  nodeName: string;
  inputSockets: SocketConfig[];
  outputSockets: SocketConfig[];
  onNodeNameChange: (name: string) => void;
  onInputSocketsChange: (sockets: SocketConfig[]) => void;
  onOutputSocketsChange: (sockets: SocketConfig[]) => void;
}

export const GenericNodeConfig: React.FC<GenericNodeConfigProps> = ({
  nodeName,
  inputSockets,
  outputSockets,
  onNodeNameChange,
  onInputSocketsChange,
  onOutputSocketsChange
}) => {
  const addInputSocket = () => {
    const newSocket: SocketConfig = {
      name: `input${inputSockets.length + 1}`,
      type: DataType.ANY
    };
    onInputSocketsChange([...inputSockets, newSocket]);
  };

  const removeInputSocket = (index: number) => {
    onInputSocketsChange(inputSockets.filter((_, i) => i !== index));
  };

  const updateInputSocket = (index: number, field: keyof SocketConfig, value: string) => {
    const updated = [...inputSockets];
    if (field === 'type') {
      updated[index] = { ...updated[index], [field]: value as DataType };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    onInputSocketsChange(updated);
  };

  const addOutputSocket = () => {
    const newSocket: SocketConfig = {
      name: `output${outputSockets.length + 1}`,
      type: DataType.ANY
    };
    onOutputSocketsChange([...outputSockets, newSocket]);
  };

  const removeOutputSocket = (index: number) => {
    onOutputSocketsChange(outputSockets.filter((_, i) => i !== index));
  };

  const updateOutputSocket = (index: number, field: keyof SocketConfig, value: string) => {
    const updated = [...outputSockets];
    if (field === 'type') {
      updated[index] = { ...updated[index], [field]: value as DataType };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    onOutputSocketsChange(updated);
  };

  return (
    <div className="space-y-6">
      {/* Node Name */}
      <Card className="bg-surface-elevated border-border/50">
        <CardContent className="p-4 space-y-3">
          <Label className="text-sm font-medium text-foreground">Node Name</Label>
          <Input
            value={nodeName}
            onChange={(e) => onNodeNameChange(e.target.value)}
            className="bg-background border-border"
            placeholder="Enter node name..."
          />
        </CardContent>
      </Card>

      {/* Input Sockets */}
      <Card className="bg-surface-elevated border-border/50">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium text-foreground">Input Sockets</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={addInputSocket}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Input
            </Button>
          </div>

          <div className="space-y-3">
            {inputSockets.map((socket, index) => (
              <div key={index} className="flex items-center gap-2 p-3 rounded-md bg-background/50">
                <div className="flex-1">
                  <Input
                    value={socket.name}
                    onChange={(e) => updateInputSocket(index, 'name', e.target.value)}
                    className="mb-2"
                    placeholder="Socket name..."
                  />
                  <Select
                    value={socket.type}
                    onValueChange={(value) => updateInputSocket(index, 'type', value)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(DataType).map(type => (
                        <SelectItem key={type} value={type}>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {type}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeInputSocket(index)}
                  className="text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Output Sockets */}
      <Card className="bg-surface-elevated border-border/50">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium text-foreground">Output Sockets</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={addOutputSocket}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Output
            </Button>
          </div>

          <div className="space-y-3">
            {outputSockets.map((socket, index) => (
              <div key={index} className="flex items-center gap-2 p-3 rounded-md bg-background/50">
                <div className="flex-1">
                  <Input
                    value={socket.name}
                    onChange={(e) => updateOutputSocket(index, 'name', e.target.value)}
                    className="mb-2"
                    placeholder="Socket name..."
                  />
                  <Select
                    value={socket.type}
                    onValueChange={(value) => updateOutputSocket(index, 'type', value)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(DataType).map(type => (
                        <SelectItem key={type} value={type}>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {type}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeOutputSocket(index)}
                  className="text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};