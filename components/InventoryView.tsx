
import React, { useState, useMemo } from 'react';
import { Product, StockEntry, User } from '../types';
import { PlusIcon, SearchIcon, CloseIcon, PdfIcon } from './Icons';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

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
            <div className="bg-white rounded-md shadow-xl w-full max-w-lg">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="text-xl font-medium">{title}</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6" /></button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};

const AddStockForm: React.FC<{
    products: Product[];
    onAddStock: (productId: string, quantity: number) => void;
    onCancel: () => void;
}> = ({ products, onAddStock, onCancel }) => {
    const [selectedProduct, setSelectedProduct] = useState('');
    const [quantity, setQuantity] = useState(1);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedProduct && quantity > 0) {
            onAddStock(selectedProduct, quantity);
        } else {
            alert("Por favor, selecciona un producto y una cantidad válida.");
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="product" className="block text-sm font-medium text-gray-700">Producto</label>
                <select id="product" value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)} required className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-200 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-white">
                    <option value="" disabled>Selecciona un producto</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock actual: {p.stock})</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">Cantidad a agregar</label>
                <input type="number" id="quantity" value={quantity} onChange={e => setQuantity(parseInt(e.target.value))} min="1" required className="mt-1 block w-full rounded-md border-gray-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm bg-white" />
            </div>
            <div className="flex justify-end space-x-3 pt-2">
                <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Cancelar</button>
                <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700">Agregar Stock</button>
            </div>
        </form>
    );
};


interface InventoryViewProps {
    currentUser: User;
}

const InventoryView: React.FC<InventoryViewProps> = ({ currentUser }) => {
    const [products, setProducts] = useLocalStorage<Product[]>('pos-products', []);
    const [stockHistory, setStockHistory] = useLocalStorage<StockEntry[]>('pos-stock-history', []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const handleAddStock = (productId: string, quantity: number) => {
        const product = products.find(p => p.id === productId);
        if (product) {
            const updatedProducts = products.map(p => p.id === productId ? { ...p, stock: p.stock + quantity } : p);
            setProducts(updatedProducts);

            const newEntry: StockEntry = {
                id: `entry-${Date.now()}`,
                productId,
                productName: product.name,
                quantityAdded: quantity,
                timestamp: Date.now(),
                adminId: currentUser.id,
            };
            setStockHistory([newEntry, ...stockHistory]);
        }
        setIsModalOpen(false);
    };
    
    const exportHistoryToPDF = () => {
        const doc = new jsPDF();
        doc.text("Historial de Entradas de Inventario", 14, 16);
        (doc as any).autoTable({
            head: [['Fecha', 'Producto', 'Cantidad Agregada', 'Admin']],
            body: stockHistory.map(entry => [
                new Date(entry.timestamp).toLocaleString('es-MX'),
                entry.productName,
                entry.quantityAdded,
                currentUser.username,
            ]),
            startY: 20,
        });
        doc.save('historial_inventario.pdf');
    };

    const filteredHistory = useMemo(() =>
        stockHistory.filter(entry =>
            entry.productName.toLowerCase().includes(searchTerm.toLowerCase())
        ),
        [stockHistory, searchTerm]
    );

    return (
        <div className="space-y-6">
            <div className="bg-white p-5 rounded-md shadow-md border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-medium">Historial de Entradas</h2>
                    <div className="flex items-center space-x-4">
                       <button onClick={exportHistoryToPDF} className="flex items-center bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors text-sm">
                            <PdfIcon className="w-5 h-5 mr-2" />
                            Exportar a PDF
                        </button>
                        <button onClick={() => setIsModalOpen(true)} className="flex items-center bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors">
                            <PlusIcon className="w-5 h-5 mr-2" />
                            Agregar Entrada
                        </button>
                    </div>
                </div>

                 <div className="relative w-full max-w-sm mb-4">
                    <input
                        type="text"
                        placeholder="Buscar por nombre de producto..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="h-5 w-5 text-gray-400" />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">Fecha y Hora</th>
                                <th scope="col" className="px-6 py-3">Producto</th>
                                <th scope="col" className="px-6 py-3">Cantidad Agregada</th>
                                <th scope="col" className="px-6 py-3">Registrado por</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredHistory.length > 0 ? (
                                filteredHistory.map(entry => (
                                    <tr key={entry.id} className="bg-white border-b hover:bg-gray-50">
                                        <td className="px-6 py-4">{new Date(entry.timestamp).toLocaleString('es-MX')}</td>
                                        <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{entry.productName}</th>
                                        <td className="px-6 py-4 font-bold text-green-600">+{entry.quantityAdded}</td>
                                        <td className="px-6 py-4">{currentUser.username}</td>
                                    </tr>
                                ))
                             ) : (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-gray-500">
                                        No hay entradas en el historial.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Registrar Entrada de Stock">
                <AddStockForm products={products} onAddStock={handleAddStock} onCancel={() => setIsModalOpen(false)} />
            </Modal>
        </div>
    );
};

export default InventoryView;