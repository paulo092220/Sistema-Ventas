
import React, { useMemo } from 'react';
import { Sale, Product } from '../types';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line
} from 'recharts';

const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = React.useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });
  return [storedValue, () => {}];
};

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white p-5 rounded-md shadow-md border border-gray-200 flex items-center space-x-4">
        <div className="bg-primary-100 p-3 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-500 font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
    </div>
);


const DashboardView: React.FC = () => {
    const [sales] = useLocalStorage<Sale[]>('pos-sales', []);
    const [products] = useLocalStorage<Product[]>('pos-products', []);

    const totalRevenue = useMemo(() => 
        sales.reduce((acc, sale) => acc + sale.total, 0), 
    [sales]);

    const totalSales = sales.length;
    
    const productsSold = useMemo(() =>
        sales.reduce((acc, sale) => acc + sale.items.reduce((itemAcc, item) => itemAcc + item.quantity, 0), 0),
    [sales]);

    const lowStockProducts = useMemo(() => 
        products.filter(p => p.stock < 10).length,
    [products]);

    const salesByDay = useMemo(() => {
        const dailyData: { [key: string]: number } = {};
        sales.forEach(sale => {
            const date = new Date(sale.timestamp).toLocaleDateString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit' });
            if (!dailyData[date]) {
                dailyData[date] = 0;
            }
            dailyData[date] += sale.total;
        });
        return Object.entries(dailyData)
            .map(([date, total]) => ({ date, total }))
            .sort((a, b) => new Date(a.date.split('/').reverse().join('-')).getTime() - new Date(b.date.split('/').reverse().join('-')).getTime());
    }, [sales]);

    const topSellingProducts = useMemo(() => {
        const productSales: { [key: string]: { name: string, quantity: number } } = {};
        sales.forEach(sale => {
            sale.items.forEach(item => {
                if (!productSales[item.id]) {
                    productSales[item.id] = { name: item.name, quantity: 0 };
                }
                productSales[item.id].quantity += item.quantity;
            });
        });
        return Object.values(productSales)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5);
    }, [sales]);
    
    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard 
                    title="Ingresos Totales" 
                    value={formatCurrency(totalRevenue)} 
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>} 
                />
                <StatCard 
                    title="Ventas Totales" 
                    value={totalSales.toString()}
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
                 />
                <StatCard 
                    title="Productos Vendidos" 
                    value={productsSold.toString()}
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>}
                />
                <StatCard 
                    title="Productos con Bajo Stock" 
                    value={lowStockProducts.toString()}
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
                />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                 <div className="bg-white p-5 rounded-md shadow-md border border-gray-200">
                    <h3 className="font-medium text-lg mb-4 text-gray-800">Ventas por Día</h3>
                     <ResponsiveContainer width="100%" height={300}>
                         <LineChart data={salesByDay}>
                             <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                             <XAxis dataKey="date" />
                             <YAxis tickFormatter={formatCurrency} />
                             <Tooltip formatter={(value: number) => formatCurrency(value)} />
                             <Legend />
                             <Line type="monotone" dataKey="total" name="Ingresos" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }}/>
                         </LineChart>
                     </ResponsiveContainer>
                 </div>
                 <div className="bg-white p-5 rounded-md shadow-md border border-gray-200">
                     <h3 className="font-medium text-lg mb-4 text-gray-800">Productos más Vendidos</h3>
                     <ResponsiveContainer width="100%" height={300}>
                         <BarChart data={topSellingProducts} layout="vertical">
                             <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                             <XAxis type="number" />
                             <YAxis type="category" dataKey="name" width={150} tick={{fontSize: 12}}/>
                             <Tooltip cursor={{fill: 'rgba(224, 231, 255, 0.4)'}}/>
                             <Legend />
                             <Bar dataKey="quantity" name="Cantidad Vendida" fill="#6366f1" barSize={20}/>
                         </BarChart>
                     </ResponsiveContainer>
                 </div>
            </div>
        </div>
    );
};

export default DashboardView;