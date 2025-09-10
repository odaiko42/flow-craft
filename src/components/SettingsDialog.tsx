import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useSettings } from '@/contexts/SettingsContext';
import { useTheme } from 'next-themes';

interface SettingsDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SettingsDialog: React.FC<SettingsDialogProps> = ({
  isOpen,
  onOpenChange,
}) => {
  const { gridSettings, themeSettings, updateGridSettings, updateThemeSettings } = useSettings();
  const { theme, setTheme } = useTheme();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Paramètres</DialogTitle>
          <DialogDescription>
            Configurez les préférences de l'éditeur de graphe
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Canvas Settings */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground">Canvas</h3>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="grid-visible" className="text-sm">
                Afficher la grille
              </Label>
              <Switch
                id="grid-visible"
                checked={gridSettings.gridVisible}
                onCheckedChange={(checked) => updateGridSettings({ gridVisible: checked })}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="snap-to-grid" className="text-sm">
                Magnétisme de grille
              </Label>
              <Switch
                id="snap-to-grid"
                checked={gridSettings.snapToGrid}
                onCheckedChange={(checked) => updateGridSettings({ snapToGrid: checked })}
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Taille de la grille: {gridSettings.gridSize}px</Label>
              <Slider
                value={[gridSettings.gridSize]}
                onValueChange={(value) => updateGridSettings({ gridSize: value[0] })}
                max={50}
                min={10}
                step={5}
                className="w-full"
              />
            </div>
          </div>

          <Separator />

          {/* Interface Settings */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground">Interface</h3>
            
            <div className="space-y-2">
              <Label htmlFor="theme-select" className="text-sm">
                Thème
              </Label>
              <Select value={theme} onValueChange={setTheme}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un thème" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Clair</SelectItem>
                  <SelectItem value="dark">Sombre</SelectItem>
                  <SelectItem value="system">Système</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="node-animations" className="text-sm">
                Animations des nœuds
              </Label>
              <Switch
                id="node-animations"
                checked={themeSettings.nodeAnimations}
                onCheckedChange={(checked) => updateThemeSettings({ nodeAnimations: checked })}
              />
            </div>
          </div>

          <Separator />

          {/* Editor Settings */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground">Éditeur</h3>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-save" className="text-sm">
                Sauvegarde automatique
              </Label>
              <Switch
                id="auto-save"
                checked={themeSettings.autoSave}
                onCheckedChange={(checked) => updateThemeSettings({ autoSave: checked })}
              />
            </div>
          </div>

          <Separator />

          {/* Performance Settings */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground">Performance</h3>
            
            <div className="space-y-2">
              <Label className="text-sm">Limite de nœuds affichés</Label>
              <Select defaultValue="unlimited">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="50">50 nœuds</SelectItem>
                  <SelectItem value="100">100 nœuds</SelectItem>
                  <SelectItem value="500">500 nœuds</SelectItem>
                  <SelectItem value="unlimited">Illimité</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          {/* About Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground">À propos</h3>
            
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between items-center">
                <span>Auteur :</span>
                <span className="font-medium">Emmanuel Forgues</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Année :</span>
                <span className="font-medium">2025</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Version :</span>
                <span className="font-medium">1.0</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};