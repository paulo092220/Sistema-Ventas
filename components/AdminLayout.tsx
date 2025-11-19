import React, { useState } from 'react';
import { User, View } from '../types';
import { DashboardIcon, POSIcon, ProductsIcon, InventoryIcon, SalesIcon, ReportsIcon, LogoutIcon, SettingsIcon, MenuIcon } from './Icons';
import DashboardView from './DashboardView';
import POSView from './POSView';
import ProductsView from './ProductsView';
import InventoryView from './InventoryView';
import SalesAndReportsView from './SalesAndReportsView';
import SettingsView from './SettingsView';
import { useAppearance } from '../contexts/AppearanceContext';

interface AdminLayoutProps {
  currentUser: User;
  onLogout: () => void;
  view: View;
  setView: (view: View) => void;
}

const Sidebar: React.FC<{ view: View; setView: (view: View) => void; onLogout: () => void; isOpen: boolean; setIsOpen: (isOpen: boolean) => void; }> = ({ view, setView, onLogout, isOpen, setIsOpen }) => {
  const { settings } = useAppearance();
  
  const navItems = [
    { name: settings.labels.navDashboard, icon: DashboardIcon, view: 'dashboard' },
    { name: settings.labels.navPOS, icon: POSIcon, view: 'pos' },
    { name: settings.labels.navProducts, icon: ProductsIcon, view: 'products' },
    { name: settings.labels.navInventory, icon: InventoryIcon, view: 'inventory' },
    { name: settings.labels.navSalesAndReports, icon: SalesIcon, view: 'sales' },
    { name: settings.labels.navSettings, icon: SettingsIcon, view: 'settings' },
  ];

  const handleNavClick = (viewName: View) => {
    setView(viewName);
    setIsOpen(false); // Close sidebar on mobile after navigation
  };

  const NavLink: React.FC<{ item: typeof navItems[0] }> = ({ item }) => (
    <button
      onClick={() => handleNavClick(item.view as View)}
      className={`w-full flex items-center p-3 my-1 rounded-md transition-colors ${
        view === item.view
          ? 'bg-primary-500 text-white'
          : 'text-gray-600 hover:bg-gray-200'
      }`}
    >
      <item.icon className="h-6 w-6 mr-3" />
      <span className="font-medium">{item.name}</span>
    </button>
  );

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      ></div>
      <aside className={`fixed top-0 left-0 w-64 bg-white shadow-lg flex flex-col h-screen z-40 transform transition-transform md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-primary-500">{settings.labels.appName}</h1>
        </div>
        <nav className="flex-grow p-4">
          {navItems.map((item) => <NavLink key={item.name} item={item} />)}
        </nav>
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={onLogout}
            className="w-full flex items-center p-3 rounded-md text-gray-600 hover:bg-gray-200 transition-colors"
          >
            <LogoutIcon className="h-6 w-6 mr-3" />
            <span className="font-medium">Cerrar Sesión</span>
          </button>
        </div>
      </aside>
    </>
  );
};


const AdminLayout: React.FC<AdminLayoutProps> = ({ currentUser, onLogout, view, setView }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { settings } = useAppearance();

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <DashboardView />;
      case 'pos':
        return <POSView currentUser={currentUser} onLogout={onLogout} isAdminView={true}/>;
      case 'products':
        return <ProductsView />;
      case 'inventory':
        return <InventoryView currentUser={currentUser}/>;
      case 'sales':
      case 'reports':
        return <SalesAndReportsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };
  
  const viewTitles: { [key in View] : string } = {
      dashboard: settings.labels.navDashboard,
      pos: settings.labels.navPOS,
      products: "Gestión de " + settings.labels.navProducts,
      inventory: "Gestión de " + settings.labels.navInventory,
      sales: settings.labels.navSalesAndReports,
      reports: "Reportes",
      settings: settings.labels.navSettings,
  };

  return (
    <div className="flex h-screen bg-gray-100 text-gray-900">
      <Sidebar view={view} setView={setView} onLogout={onLogout} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <main className="flex-1 flex flex-col md:ml-64">
         <header className="bg-white shadow-sm p-4 flex justify-between items-center">
            <div className="flex items-center">
              <button onClick={() => setIsSidebarOpen(true)} className="md:hidden mr-4 text-gray-500 focus:outline-none">
                  <MenuIcon className="h-6 w-6" />
              </button>
              <h2 className="text-xl md:text-2xl font-medium text-gray-800">{viewTitles[view]}</h2>
            </div>
            <div className="flex items-center">
                <span className="hidden sm:inline text-gray-600 mr-3">Hola, <span className="font-bold">{currentUser.username}</span></span>
                <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold text-lg">
                    {currentUser.username.charAt(0).toUpperCase()}
                </div>
            </div>
        </header>
        <div className="flex-1 p-5 overflow-y-auto">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;