
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Product, CartItem, PaymentMethod, Sale, User } from '../types';
import { SearchIcon, TrashIcon, CloseIcon, PrintIcon, LogoutIcon } from './Icons';

const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {}
  };

  return [storedValue, setValue];
};

const formatCurrency = (value: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);

const TicketModal: React.FC<{ sale: Sale | null; onClose: () => void }> = ({ sale, onClose }) => {
    const printRef = useRef<HTMLDivElement>(null);

    const handlePrint = () => {
        const printContent = printRef.current;
        if (printContent) {
            const originalContents = document.body.innerHTML;
            const printSection = document.getElementById("print-section");
            document.body.innerHTML = printSection?.innerHTML || '';
            window.print();
            document.body.innerHTML = originalContents;
            window.location.reload(); // To re-attach React
        }
    };
    
    if (!sale) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white rounded-md shadow-xl w-full max-w-sm">
                <div className="p-4 border-b flex justify-between items-center">
                    <h3 className="text-lg font-medium">Ticket de Venta</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><CloseIcon className="w-6 h-6"/></button>
                </div>
                <div id="print-section" ref={printRef} className="p-6 text-sm text-gray-800">
                    <div className="text-center mb-4">
                        <h4 className="font-bold text-lg">Abarrotes Pro</h4>
                        <p>Gracias por su compra</p>
                        <p>{new Date(sale.timestamp).toLocaleString('es-MX')}</p>
                        <p>Ticket ID: {sale.id.slice(-6)}</p>
                    </div>
                    <div className="space-y-2 border-t border-b border-dashed py-2 my-2">
                    {sale.items.map(item => (
                        <div key={item.id} className="flex justify-between">
                            <span className='flex-1 pr-2'>{item.name} ({item.quantity}x)</span>
                            <span>{formatCurrency(item.price * item.quantity)}</span>
                        </div>
                    ))}
                    </div>
                    <div className="space-y-1 font-semibold">
                        <div className="flex justify-between text-lg">
                            <span>Total:</span>
                            <span>{formatCurrency(sale.total)}</span>
                        </div>
                    </div>
                     <p className="text-center mt-4 text-xs">Atendido por: {sale.sellerUsername}</p>
                </div>
                <div className="p-4 bg-gray-50 flex justify-end">
                    <button onClick={handlePrint} className="flex items-center bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700">
                        <PrintIcon className="w-5 h-5 mr-2" /> Imprimir Ticket
                    </button>
                </div>
            </div>
        </div>
    );
};


interface POSViewProps {
    currentUser: User;
    onLogout: () => void;
    isAdminView?: boolean;
}

const POSView: React.FC<POSViewProps> = ({ currentUser, onLogout, isAdminView=false }) => {
    const [products, setProducts] = useLocalStorage<Product[]>('pos-products', []);
    const [sales, setSales] = useLocalStorage<Sale[]>('pos-sales', []);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Efectivo');
    const [completedSale, setCompletedSale] = useState<Sale | null>(null);

    const categories = useMemo(() => ['Todos', ...new Set(products.map(p => p.category))], [products]);

    const filteredProducts = useMemo(() => {
        return products.filter(p =>
            (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.barcode.includes(searchTerm)) &&
            (selectedCategory === 'Todos' || p.category === selectedCategory)
        );
    }, [products, searchTerm, selectedCategory]);

    const addToCart = (product: Product) => {
        const existingItem = cart.find(item => item.id === product.id);
        if (product.stock <= (existingItem?.quantity || 0)) {
            alert('No hay suficiente stock para este producto.');
            return;
        }
        if (existingItem) {
            setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
        } else {
            setCart([...cart, { ...product, quantity: 1 }]);
        }
    };

    const updateQuantity = (productId: string, quantity: number) => {
        const product = products.find(p => p.id === productId);
        if (product && quantity > product.stock) {
            alert('No hay suficiente stock.');
            quantity = product.stock;
        }

        if (quantity <= 0) {
            setCart(cart.filter(item => item.id !== productId));
        } else {
            setCart(cart.map(item => item.id === productId ? { ...item, quantity } : item));
        }
    };
    
    const total = useMemo(() => {
        return cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    }, [cart]);

    const handleCheckout = () => {
        if(cart.length === 0) {
            alert("El carrito está vacío.");
            return;
        }
        
        const newSale: Sale = {
            id: `sale-${Date.now()}`,
            timestamp: Date.now(),
            items: cart,
            total,
            paymentMethod,
            sellerId: currentUser.id,
            sellerUsername: currentUser.username,
        };

        const updatedProducts = products.map(p => {
            const cartItem = cart.find(item => item.id === p.id);
            if (cartItem) {
                return { ...p, stock: p.stock - cartItem.quantity };
            }
            return p;
        });

        setProducts(updatedProducts);
        setSales([newSale, ...sales]);
        setCart([]);
        setCompletedSale(newSale);
    };

    return (
        <div className={`flex flex-col h-screen ${isAdminView ? '' : 'bg-gray-100 text-gray-800'}`}>
            {!isAdminView && (
                <header className="bg-white shadow-md p-4 flex justify-between items-center">
                    <h1 className="text-2xl font-medium text-primary-500">Punto de Venta</h1>
                    <div className="flex items-center space-x-4">
                        <span>{currentUser.username}</span>
                        <button onClick={onLogout} className="flex items-center text-red-600 hover:text-red-700">
                            <LogoutIcon className="w-6 h-6 mr-1" /> Salir
                        </button>
                    </div>
                </header>
            )}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                {/* Product Selection */}
                <div className="w-full lg:w-3/5 p-4 flex flex-col">
                    <div className="mb-4 space-y-3">
                         <div className="relative">
                            <input
                                type="text"
                                placeholder="Buscar por nombre o código de barras..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md bg-white focus:ring-primary-500 focus:border-primary-500"
                            />
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <SearchIcon className="h-5 w-5 text-gray-400" />
                            </div>
                        </div>
                        <div className="flex space-x-2 overflow-x-auto pb-2">
                        {categories.map(cat => (
                            <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${selectedCategory === cat ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
                                {cat}
                            </button>
                        ))}
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pr-2">
                        {filteredProducts.map(product => (
                            <div key={product.id} onClick={() => addToCart(product)} className="bg-white rounded-md shadow-sm p-2 flex flex-col cursor-pointer hover:shadow-lg hover:ring-2 hover:ring-primary-500 transition-all group border border-gray-200">
                                <div className="relative">
                                    <img src={product.imageUrl || 'https://picsum.photos/200'} alt={product.name} className="w-full aspect-square object-cover rounded-md mb-2" />
                                    <span className={`absolute top-1 right-1 text-xs font-bold px-1.5 py-0.5 rounded-full ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        Stock: {product.stock}
                                    </span>
                                </div>
                                <div className="flex flex-col flex-grow">
                                    <h3 className="font-semibold text-sm flex-grow text-gray-800 group-hover:text-primary-500 transition-colors">{product.name}</h3>
                                    <p className="text-md font-bold text-gray-900 mt-1">{formatCurrency(product.price)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Cart & Checkout */}
                <div className="w-full lg:w-2/5 p-4 bg-white flex flex-col lg:border-l border-gray-200">
                    <h2 className="text-2xl font-medium mb-4 border-b pb-2 border-gray-200">Carrito de Compras</h2>
                    <div className="flex-1 overflow-y-auto">
                        {cart.length === 0 ? (
                            <p className="text-gray-500 text-center mt-10">El carrito está vacío</p>
                        ) : (
                           <div className="space-y-3">
                                {cart.map(item => (
                                <div key={item.id} className="flex items-center p-2 rounded-md bg-gray-50">
                                    <img src={item.imageUrl || 'https://picsum.photos/50'} alt={item.name} className="w-14 h-14 rounded-md object-cover mr-4"/>
                                    <div className="flex-1">
                                        <p className="font-semibold text-sm leading-tight">{item.name}</p>
                                        <p className="text-sm text-gray-500">{formatCurrency(item.price)}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                         <input type="number" value={item.quantity} onChange={e => updateQuantity(item.id, parseInt(e.target.value))} className="w-16 text-center border-gray-200 rounded-md bg-white py-1" min="1" max={item.stock}/>
                                        <p className="font-semibold w-20 text-right">{formatCurrency(item.price * item.quantity)}</p>
                                    </div>
                                    <button onClick={() => updateQuantity(item.id, 0)} className="ml-4 text-red-600 hover:text-red-700 transition-colors"><TrashIcon className="w-5 h-5"/></button>
                                </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="border-t border-gray-200 pt-4 mt-4 space-y-4">
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between text-xl font-bold"><span>Total:</span> <span className="text-primary-500">{formatCurrency(total)}</span></div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Método de Pago</label>
                            <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as PaymentMethod)} className="w-full rounded-md border-gray-200 bg-white">
                                <option>Efectivo</option>
                                <option>Transferencia</option>
                            </select>
                        </div>
                        <button onClick={handleCheckout} className="w-full bg-primary-600 text-white font-bold py-3 rounded-md text-lg hover:bg-primary-700 transition-colors disabled:bg-gray-400" disabled={cart.length === 0}>
                            Cobrar
                        </button>
                    </div>
                </div>
            </div>
            <TicketModal sale={completedSale} onClose={() => setCompletedSale(null)} />
        </div>
    );
};

export default POSView;