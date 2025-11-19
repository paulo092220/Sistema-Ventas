import React, { useState } from 'react';
import { User, View } from './types';
import LoginScreen from './components/LoginScreen';
import AdminLayout from './components/AdminLayout';
import POSView from './components/POSView';
import { AppearanceProvider } from './contexts/AppearanceContext';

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

const AppContent: React.FC = () => {
  const [users, setUsers] = useLocalStorage<User[]>('pos-users', [
    { id: 'user-1', username: 'admin', password: 'admin', role: 'admin' },
    { id: 'user-2', username: 'vendedor', password: '1234', role: 'vendedor' },
  ]);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<View>('dashboard');

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'vendedor') {
      setView('pos');
    } else {
      setView('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <LoginScreen users={users} onLogin={handleLogin} />;
  }

  if (currentUser.role === 'vendedor') {
    return <POSView currentUser={currentUser} onLogout={handleLogout} />;
  }

  return (
    <AdminLayout 
      currentUser={currentUser} 
      onLogout={handleLogout} 
      view={view} 
      setView={setView} 
    />
  );
};

const App: React.FC = () => {
  return (
    <AppearanceProvider>
      <AppContent />
    </AppearanceProvider>
  );
};

export default App;
