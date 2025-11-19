import React from 'react';
import { useAppearance } from '../contexts/AppearanceContext';
import { CustomLabels, ThemeName, FontName } from '../types';
import { themes } from '../contexts/AppearanceContext';

const AppearanceSettings: React.FC = () => {
    const { settings, setSettings, resetLabels } = useAppearance();

    const handleThemeChange = (theme: ThemeName) => {
        setSettings(s => ({ ...s, theme }));
    };

    const handleFontChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSettings(s => ({ ...s, font: e.target.value as FontName }));
    };

    const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSettings(s => ({
            ...s,
            labels: {
                ...s.labels,
                [name]: value,
            }
        }));
    };
    
    const availableFonts: FontName[] = ['Inter', 'Roboto', 'Lato', 'Open Sans', 'Poppins', 'Montserrat', 'Manrope', 'DM Sans'];


    return (
        <div className="space-y-8">
            {/* Theme Settings */}
            <div className="bg-white p-5 rounded-md shadow-md border border-gray-200">
                <h3 className="text-xl font-medium mb-4">Tema de Color</h3>
                <div className="flex flex-wrap gap-4">
                    {Object.keys(themes).map(themeKey => {
                        const themeName = themeKey as ThemeName;
                        const color = `rgb(${themes[themeName]['--c-primary-500']})`;
                        return (
                            <button
                                key={themeName}
                                onClick={() => handleThemeChange(themeName)}
                                className={`flex items-center space-x-2 p-2 rounded-md border-2 transition-colors ${settings.theme === themeName ? 'border-primary-500' : 'border-transparent hover:bg-gray-100'}`}
                            >
                                <span className="w-8 h-8 rounded-full" style={{ backgroundColor: color }}></span>
                                <span className="capitalize font-medium">{themeName}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Font Settings */}
            <div className="bg-white p-5 rounded-md shadow-md border border-gray-200">
                <h3 className="text-xl font-medium mb-4">Fuente de la Aplicación</h3>
                <div className="max-w-xs">
                    <select
                        value={settings.font}
                        onChange={handleFontChange}
                        className="mt-1 block w-full rounded-md border-gray-200 bg-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                    >
                        {availableFonts.map(font => (
                            <option key={font} value={font} style={{ fontFamily: font }}>{font}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Label Settings */}
            <div className="bg-white p-5 rounded-md shadow-md border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-medium">Etiquetas de Texto</h3>
                     <button
                        onClick={resetLabels}
                        className="text-sm bg-gray-200 text-gray-800 px-3 py-1 rounded-md hover:bg-gray-300"
                    >
                        Restablecer
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    {(Object.keys(settings.labels) as Array<keyof CustomLabels>).map(key => (
                        <div key={key}>
                            <label className="block text-sm font-medium text-gray-700 capitalize">
                                {key.replace(/([A-Z])/g, ' $1').replace('nav ', 'Navegación: ')}
                            </label>
                            <input
                                type="text"
                                name={key}
                                value={settings.labels[key]}
                                onChange={handleLabelChange}
                                className="mt-1 block w-full rounded-md border-gray-200 bg-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AppearanceSettings;