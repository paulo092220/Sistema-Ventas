import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AppearanceSettings, CustomLabels, ThemeName, FontName } from '../types';

// Custom hook to manage local storage, included here for modularity
const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      const parsedItem = item ? JSON.parse(item) : initialValue;
      // Merge with default settings to prevent issues with new fields
      if (typeof parsedItem === 'object' && parsedItem !== null && typeof initialValue === 'object' && initialValue !== null) {
        return { ...initialValue, ...parsedItem, labels: { ...(initialValue as any).labels, ...parsedItem.labels } };
      }
      return parsedItem;
    } catch (error) {
      console.log(error);
      return initialValue;
    }
  });

  const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.log(error);
    }
  };

  return [storedValue, setValue];
};


const defaultLabels: CustomLabels = {
  appName: 'Abarrotes Pro',
  loginWelcome: 'Bienvenido de nuevo',
  navDashboard: 'Dashboard',
  navPOS: 'Punto de Venta',
  navProducts: 'Productos',
  navInventory: 'Inventario',
  navSalesAndReports: 'Ventas y Reportes',
  navSettings: 'Configuración',
};

export const defaultSettings: AppearanceSettings = {
  theme: 'indigo',
  font: 'Inter',
  labels: defaultLabels,
};

type ThemeColors = { [key: string]: string };
export const themes: Record<ThemeName, ThemeColors> = {
  indigo: {
    '--c-primary-50': '238 242 255', '--c-primary-100': '224 231 255', '--c-primary-200': '199 210 254',
    '--c-primary-300': '165 180 252', '--c-primary-400': '129 140 248', '--c-primary-500': '99 102 241',
    '--c-primary-600': '79 70 229', '--c-primary-700': '67 56 202', '--c-primary-800': '55 48 163',
    '--c-primary-900': '49 46 129', '--c-primary-950': '30 27 75'
  },
  teal: {
    '--c-primary-50': '240 253 250', '--c-primary-100': '204 251 241', '--c-primary-200': '167 243 208',
    '--c-primary-300': '110 231 183', '--c-primary-400': '52 211 153', '--c-primary-500': '16 185 129',
    '--c-primary-600': '5 150 105', '--c-primary-700': '4 120 87', '--c-primary-800': '6 95 70',
    '--c-primary-900': '6 78 59', '--c-primary-950': '3 41 32'
  },
  rose: {
    '--c-primary-50': '255 241 242', '--c-primary-100': '255 228 230', '--c-primary-200': '254 205 211',
    '--c-primary-300': '253 164 175', '--c-primary-400': '251 113 133', '--c-primary-500': '244 63 94',
    '--c-primary-600': '225 29 72', '--c-primary-700': '190 18 60', '--c-primary-800': '159 18 57',
    '--c-primary-900': '136 19 55', '--c-primary-950': '76 5 25'
  },
  blue: {
    '--c-primary-50': '239 246 255', '--c-primary-100': '219 234 254', '--c-primary-200': '191 219 254',
    '--c-primary-300': '147 197 253', '--c-primary-400': '96 165 250', '--c-primary-500': '59 130 246',
    '--c-primary-600': '37 99 235', '--c-primary-700': '29 78 216', '--c-primary-800': '30 64 175',
    '--c-primary-900': '30 58 138', '--c-primary-950': '23 37 84'
  },
};

const applyAppearance = (settings: AppearanceSettings) => {
  const root = document.documentElement;
  // Apply font
  root.style.setProperty('--font-main', settings.font);

  // Apply theme colors
  const themeColors = themes[settings.theme] || themes.indigo;
  Object.entries(themeColors).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
};

const AppearanceContext = createContext<{
  settings: AppearanceSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppearanceSettings>>;
  resetLabels: () => void;
}>({
  settings: defaultSettings,
  setSettings: () => {},
  resetLabels: () => {},
});

export const useAppearance = () => useContext(AppearanceContext);

export const AppearanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useLocalStorage<AppearanceSettings>('pos-appearance', defaultSettings);

  useEffect(() => {
    applyAppearance(settings);
  }, [settings]);

  const resetLabels = useCallback(() => {
    if(window.confirm('¿Estás seguro de que quieres restablecer todas las etiquetas a sus valores predeterminados?')) {
        setSettings(s => ({ ...s, labels: defaultSettings.labels }));
    }
  }, [setSettings]);

  return (
    <AppearanceContext.Provider value={{ settings, setSettings, resetLabels }}>
      {children}
    </AppearanceContext.Provider>
  );
};
