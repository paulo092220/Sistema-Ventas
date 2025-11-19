
import React, { useState, useMemo } from 'react';
import { Sale, Product, CartItem } from '../types';
import { SearchIcon, PdfIcon, CloseIcon } from './Icons';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) { return initialValue; }
  });
  return [storedValue, () => {}];
};

const formatCurrency = (value: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);

const SaleDetailModal: React.FC<{ sale: Sale | null; onClose: () => void }> = ({ sale, onClose }) => {
    if (!sale) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-md shadow-xl w-full max-w-lg">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="text-xl font-medium">Detalle de Venta #{sale.id.slice(-6)}</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6" /></button>
                </div>
                <div className="p-6">
                    <p><strong>Fecha:</strong> {new Date(sale.timestamp).toLocaleString('es-MX')}</p>
                    <p><strong>Vendedor:</strong> {sale.sellerUsername}</p>
                    <p><strong>Método de Pago:</strong> {sale.paymentMethod}</p>
                    <h4 className="font-medium mt-4 mb-2">Artículos:</h4>
                    <ul className="list-disc list-inside max-h-60 overflow-y-auto">
                    {sale.items.map(item => (
                        <li key={item.id}>{item.quantity} x {item.name} - {formatCurrency(item.price * item.quantity)}</li>
                    ))}
                    </ul>
                    <div className="mt-4 pt-4 border-t border-gray-200 font-semibold text-right">
                        <p className="text-xl">Total: {formatCurrency(sale.total)}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SalesAndReportsView: React.FC = () => {
    const [sales] = useLocalStorage<Sale[]>('pos-sales', []);
    const [products] = useLocalStorage<Product[]>('pos-products', []);
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
    const [view, setView] = useState<'history' | 'reports'>('history');

    const filteredSales = useMemo(() => {
        const startTimestamp = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null;
        const endTimestamp = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : null;

        return sales.filter(sale => {
            const matchesSearch =
                sale.id.includes(searchTerm) ||
                sale.sellerUsername.toLowerCase().includes(searchTerm.toLowerCase()) ||
                sale.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase());

            const saleTimestamp = sale.timestamp;
            const matchesDate =
                (!startTimestamp || saleTimestamp >= startTimestamp) &&
                (!endTimestamp || saleTimestamp <= endTimestamp);

            return matchesSearch && matchesDate;
        });
    }, [sales, searchTerm, startDate, endDate]);

    const exportHistoryToPDF = () => {
        const doc = new jsPDF();
        doc.text("Historial de Ventas", 14, 16);
        (doc as any).autoTable({
            head: [['ID', 'Fecha', 'Vendedor', 'Pago', 'Total']],
            body: filteredSales.map(s => [
                s.id.slice(-6),
                new Date(s.timestamp).toLocaleDateString('es-MX'),
                s.sellerUsername,
                s.paymentMethod,
                formatCurrency(s.total)
            ]),
            startY: 20,
        });
        doc.save('historial_ventas.pdf');
    };
    
    // Report Data Calculations
    const totalRevenue = useMemo(() => sales.reduce((sum, s) => sum + s.total, 0), [sales]);
    
    const salesByPaymentMethod = useMemo(() => {
        const data: { [key: string]: number } = {};
        sales.forEach(s => {
            data[s.paymentMethod] = (data[s.paymentMethod] || 0) + s.total;
        });
        return Object.entries(data).map(([name, value]) => ({ name, value }));
    }, [sales]);
    
    const topSellers = useMemo(() => {
        const data: { [key: string]: number } = {};
        sales.forEach(s => {
            data[s.sellerUsername] = (data[s.sellerUsername] || 0) + s.total;
        });
        return Object.entries(data).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);
    }, [sales]);

    const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#f59e0b'];

    const renderHistory = () => (
        <div className="bg-white p-5 rounded-md shadow-md border border-gray-200">
            <div className="flex flex-wrap gap-4 justify-between items-center mb-6">
                <div className="relative w-full sm:w-auto flex-grow max-w-sm">
                    <input type="text" placeholder="Buscar por ID, vendedor, pago..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                           className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md bg-gray-50 focus:ring-primary-500 focus:border-primary-500"/>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="h-5 w-5 text-gray-400" />
                    </div>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                    <div>
                        <label htmlFor="startDate" className="text-sm font-medium text-gray-600 mr-2">Desde:</label>
                        <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)}
                               className="px-3 py-1.5 border border-gray-200 rounded-md bg-gray-50 text-sm focus:ring-primary-500 focus:border-primary-500"/>
                    </div>
                    <div>
                        <label htmlFor="endDate" className="text-sm font-medium text-gray-600 mr-2">Hasta:</label>
                        <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)}
                               className="px-3 py-1.5 border border-gray-200 rounded-md bg-gray-50 text-sm focus:ring-primary-500 focus:border-primary-500"/>
                    </div>
                </div>
                <button onClick={exportHistoryToPDF} className="flex items-center bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors">
                    <PdfIcon className="w-5 h-5 mr-2" /> Exportar a PDF
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500">
                     <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">ID Venta</th>
                            <th scope="col" className="px-6 py-3">Fecha</th>
                            <th scope="col" className="px-6 py-3">Vendedor</th>
                            <th scope="col" className="px-6 py-3">Artículos</th>
                            <th scope="col" className="px-6 py-3">Método de Pago</th>
                            <th scope="col" className="px-6 py-3">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredSales.length > 0 ? (
                            filteredSales.map(sale => (
                                <tr key={sale.id} onClick={() => setSelectedSale(sale)} className="bg-white border-b hover:bg-gray-50 cursor-pointer">
                                    <td className="px-6 py-4 font-mono text-xs">#{sale.id.slice(-6)}</td>
                                    <td className="px-6 py-4">{new Date(sale.timestamp).toLocaleString('es-MX')}</td>
                                    <td className="px-6 py-4">{sale.sellerUsername}</td>
                                    <td className="px-6 py-4">{sale.items.reduce((acc, i) => acc + i.quantity, 0)}</td>
                                    <td className="px-6 py-4">{sale.paymentMethod}</td>
                                    <td className="px-6 py-4 font-bold">{formatCurrency(sale.total)}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} className="text-center py-10 text-gray-500">
                                    No se encontraron ventas con los filtros seleccionados.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
    
    const renderReports = () => (
        <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4">
                <div className="bg-white p-4 rounded-md shadow-md text-center border border-gray-200">
                    <h3 className="text-lg font-medium text-gray-600">Ingresos Totales</h3>
                    <p className="text-3xl font-bold text-primary-500">{formatCurrency(totalRevenue)}</p>
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-md shadow-md border border-gray-200">
                    <h3 className="font-medium text-lg mb-4">Ventas por Vendedor</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={topSellers}>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                            <XAxis dataKey="name" />
                            <YAxis tickFormatter={formatCurrency}/>
                            <Tooltip formatter={(value: number) => formatCurrency(value)} />
                            <Bar dataKey="value" name="Ventas" fill="#6366f1" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                 <div className="bg-white p-5 rounded-md shadow-md border border-gray-200">
                    <h3 className="font-medium text-lg mb-4">Ventas por Método de Pago</h3>
                     <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={salesByPaymentMethod} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`} outerRadius={110} fill="#8884d8" dataKey="value">
                                {salesByPaymentMethod.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                             <Tooltip formatter={(value: number) => formatCurrency(value)} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-center bg-gray-200 rounded-md p-1">
                <button onClick={() => setView('history')} className={`w-1/2 py-2 px-4 rounded-md font-medium transition-colors ${view === 'history' ? 'bg-white text-primary-500 shadow' : 'text-gray-600'}`}>
                    Historial de Ventas
                </button>
                <button onClick={() => setView('reports')} className={`w-1/2 py-2 px-4 rounded-md font-medium transition-colors ${view === 'reports' ? 'bg-white text-primary-500 shadow' : 'text-gray-600'}`}>
                    Reportes
                </button>
            </div>
            {view === 'history' ? renderHistory() : renderReports()}
            <SaleDetailModal sale={selectedSale} onClose={() => setSelectedSale(null)} />
        </div>
    );
};

export default SalesAndReportsView;