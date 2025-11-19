import React, { useState, useEffect } from 'react';
import { User, Role } from '../types';
import { CloseIcon, EditIcon, TrashIcon, UserPlusIcon, DownloadIcon, UploadIcon, ExclamationTriangleIcon } from './Icons';
import AppearanceSettings from './AppearanceSettings';

// Custom hook to manage local storage
const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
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

// Modal Component
const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-md shadow-xl w-full max-w-md">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="text-xl font-medium">{title}</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6" /></button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};

// User Form Component
const UserForm: React.FC<{ user: User | null; onSave: (user: User) => void; onCancel: () => void; }> = ({ user, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: 'vendedor' as Role,
    });

    useEffect(() => {
        if (user) {
            setFormData({ username: user.username, password: user.password || '', role: user.role });
        } else {
            setFormData({ username: '', password: '', role: 'vendedor' });
        }
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.username || (!user && !formData.password)) {
            alert('Por favor, complete todos los campos.');
            return;
        }
        onSave({
            id: user?.id || `user-${Date.now()}`,
            ...formData
        });
    };
    
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700">Nombre de Usuario</label>
                <input type="text" name="username" value={formData.username} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-200 bg-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"/>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Contraseña</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder={user ? "Dejar en blanco para no cambiar" : ""} required={!user} className="mt-1 block w-full rounded-md border-gray-200 bg-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"/>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Rol</label>
                <select name="role" value={formData.role} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-200 bg-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                    <option value="vendedor">Vendedor</option>
                    <option value="admin">Administrador</option>
                </select>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Cancelar</button>
                <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700">Guardar Usuario</button>
            </div>
        </form>
    );
};

// User Management View
const UserManagement: React.FC = () => {
    const [users, setUsers] = useLocalStorage<User[]>('pos-users', []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    
    const openModalForNew = () => {
        setEditingUser(null);
        setIsModalOpen(true);
    };

    const openModalForEdit = (user: User) => {
        setEditingUser(user);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingUser(null);
    };

    const handleSaveUser = (user: User) => {
        if (editingUser) {
            setUsers(users.map(u => u.id === user.id ? { ...u, username: user.username, role: user.role, ...(user.password && { password: user.password }) } : u));
        } else {
            setUsers([...users, user]);
        }
        closeModal();
    };

    const handleDeleteUser = (userId: string) => {
        if (users.length <= 1) {
            alert("No se puede eliminar el único usuario.");
            return;
        }
        if (window.confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
            setUsers(users.filter(u => u.id !== userId));
        }
    };

    return (
        <div className="bg-white p-5 rounded-md shadow-md border border-gray-200">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-medium">Usuarios del Sistema</h3>
                <button onClick={openModalForNew} className="flex items-center bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors">
                    <UserPlusIcon className="w-5 h-5 mr-2" />
                    Nuevo Usuario
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Nombre de Usuario</th>
                            <th scope="col" className="px-6 py-3">Rol</th>
                            <th scope="col" className="px-6 py-3">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id} className="bg-white border-b hover:bg-gray-50">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{user.username}</th>
                                <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${user.role === 'admin' ? 'bg-primary-100 text-primary-800' : 'bg-green-100 text-green-800'}`}>{user.role}</span></td>
                                <td className="px-6 py-4 flex items-center space-x-3">
                                    <button onClick={() => openModalForEdit(user)} className="text-primary-600 hover:text-primary-800"><EditIcon className="w-5 h-5"/></button>
                                    <button onClick={() => handleDeleteUser(user.id)} className="text-red-600 hover:text-red-800"><TrashIcon className="w-5 h-5"/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Modal isOpen={isModalOpen} onClose={closeModal} title={editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}>
                <UserForm user={editingUser} onSave={handleSaveUser} onCancel={closeModal} />
            </Modal>
        </div>
    );
};

// Backup and Restore View
const BackupRestore: React.FC = () => {
    const backupKeys = ['pos-users', 'pos-products', 'pos-categories', 'pos-sales', 'pos-stock-history', 'pos-appearance'];

    const handleBackup = () => {
        const backupData: { [key: string]: any } = {};
        backupKeys.forEach(key => {
            try {
                const item = window.localStorage.getItem(key);
                if (item) backupData[key] = JSON.parse(item);
            } catch (e) {
                console.error(`Error parsing data from localStorage for key ${key}:`, e);
            }
        });

        const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(backupData, null, 2))}`;
        const link = document.createElement('a');
        link.href = jsonString;
        link.download = `abarrotes-pro-backup-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
    };

    const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result;
            if (typeof result !== 'string') return;
            
            try {
                const data = JSON.parse(result);
                if (window.confirm("¿Estás seguro de restaurar esta copia? Todos los datos actuales se sobrescribirán y la aplicación se reiniciará.")) {
                    Object.keys(data).forEach(key => {
                        if (backupKeys.includes(key)) {
                            window.localStorage.setItem(key, JSON.stringify(data[key]));
                        }
                    });
                    alert("Restauración completada. La aplicación se recargará ahora.");
                    window.location.reload();
                }
            } catch (err) {
                alert("Error al leer el archivo de copia de seguridad. Asegúrate de que es un archivo válido.");
                console.error("Restore error:", err);
            }
        };
        reader.readAsText(file);
        event.target.value = ''; // Reset input
    };
    
    const handleFactoryReset = () => {
        if (window.confirm("¡ADVERTENCIA!\n\nEstás a punto de borrar TODOS los datos de la aplicación de forma permanente. Esto incluye productos, ventas, usuarios y configuraciones. Esta acción no se puede deshacer.\n\n¿Estás absolutamente seguro de que quieres continuar?")) {
            backupKeys.forEach(key => {
                window.localStorage.removeItem(key);
            });
            alert("La aplicación se ha restablecido a los valores de fábrica. La página se recargará ahora.");
            window.location.reload();
        }
    };

    return (
        <div className="bg-white p-5 rounded-md shadow-md space-y-8 border border-gray-200">
            <div>
                <h3 className="text-xl font-medium mb-2">Crear Copia de Seguridad</h3>
                <p className="text-gray-600 mb-4">Guarda todos los datos de tu aplicación (productos, ventas, usuarios, etc.) en un archivo JSON en tu computadora.</p>
                <button onClick={handleBackup} className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
                    <DownloadIcon className="w-5 h-5 mr-2" />
                    Descargar Copia de Seguridad
                </button>
            </div>
            <div className="border-t border-gray-200 pt-8">
                <h3 className="text-xl font-medium mb-2">Restaurar Copia de Seguridad</h3>
                <p className="text-gray-600 mb-4">Carga un archivo de copia de seguridad para restaurar los datos de la aplicación. <strong className="text-red-600">¡Atención! Esta acción sobrescribirá todos los datos actuales.</strong></p>
                <label className="flex items-center cursor-pointer bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors w-max">
                    <UploadIcon className="w-5 h-5 mr-2" />
                    <span>Seleccionar Archivo...</span>
                    <input type="file" accept=".json" onChange={handleRestore} className="hidden" />
                </label>
            </div>
             <div className="border-t border-gray-200 pt-8">
                <h3 className="text-xl font-medium mb-2 text-red-600">Restablecer de Fábrica</h3>
                <p className="text-gray-600 mb-4">
                    Esta acción borrará <strong className="font-bold">TODOS</strong> los datos de la aplicación (productos, ventas, usuarios) de forma permanente y la devolverá a su estado inicial. Úsalo con extrema precaución.
                </p>
                <button
                    onClick={handleFactoryReset}
                    className="flex items-center bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
                >
                    <ExclamationTriangleIcon className="w-5 h-5 mr-2" />
                    Restablecer Aplicación
                </button>
            </div>
        </div>
    );
};

// Main Settings View Component
const SettingsView: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'users' | 'backup' | 'appearance'>('users');

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-center bg-gray-200 rounded-md p-1">
                <button onClick={() => setActiveTab('users')} className={`w-full sm:w-1/3 py-2 px-4 rounded-md font-medium transition-colors ${activeTab === 'users' ? 'bg-white text-primary-500 shadow' : 'text-gray-600'}`}>
                    Gestión de Usuarios
                </button>
                <button onClick={() => setActiveTab('backup')} className={`w-full sm:w-1/3 py-2 px-4 rounded-md font-medium transition-colors ${activeTab === 'backup' ? 'bg-white text-primary-500 shadow' : 'text-gray-600'}`}>
                    Copia de Seguridad
                </button>
                 <button onClick={() => setActiveTab('appearance')} className={`w-full sm:w-1/3 py-2 px-4 rounded-md font-medium transition-colors ${activeTab === 'appearance' ? 'bg-white text-primary-500 shadow' : 'text-gray-600'}`}>
                    Apariencia
                </button>
            </div>
            <div>
                {activeTab === 'users' && <UserManagement />}
                {activeTab === 'backup' && <BackupRestore />}
                {activeTab === 'appearance' && <AppearanceSettings />}
            </div>
        </div>
    );
};

export default SettingsView;