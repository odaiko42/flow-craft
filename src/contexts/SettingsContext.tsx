import React, { createContext, useContext, useState, ReactNode } from 'react';

interface GridSettings {
  gridVisible: boolean;
  snapToGrid: boolean;
  gridSize: number;
}

interface ThemeSettings {
  theme: string;
  nodeAnimations: boolean;
  autoSave: boolean;
}

interface SettingsContextType {
  gridSettings: GridSettings;
  themeSettings: ThemeSettings;
  updateGridSettings: (settings: Partial<GridSettings>) => void;
  updateThemeSettings: (settings: Partial<ThemeSettings>) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const [gridSettings, setGridSettings] = useState<GridSettings>({
    gridVisible: true,
    snapToGrid: false,
    gridSize: 20,
  });

  const [themeSettings, setThemeSettings] = useState<ThemeSettings>({
    theme: 'dark',
    nodeAnimations: true,
    autoSave: false,
  });

  const updateGridSettings = (settings: Partial<GridSettings>) => {
    setGridSettings(prev => ({ ...prev, ...settings }));
  };

  const updateThemeSettings = (settings: Partial<ThemeSettings>) => {
    setThemeSettings(prev => ({ ...prev, ...settings }));
  };

  return (
    <SettingsContext.Provider value={{ gridSettings, themeSettings, updateGridSettings, updateThemeSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};