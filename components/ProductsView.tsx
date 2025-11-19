
import React, { useState, useEffect, useMemo } from 'react';
import { Product, Category } from '../types';
import { PlusIcon, EditIcon, TrashIcon, CloseIcon, SearchIcon } from './Icons';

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
            <div className="bg-white rounded-md shadow-xl w-full max-w-2xl max-h-full overflow-y-auto">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="text-xl font-medium text-gray-900">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

const ProductsView: React.FC = () => {
    const [products, setProducts] = useLocalStorage<Product[]>('pos-products', []);
    const [categories, setCategories] = useLocalStorage<Category[]>('pos-categories', ['General', 'Bebidas', 'Botanas']);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const openModalForNew = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const openModalForEdit = (product: Product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
    };

    const handleSaveProduct = (product: Product) => {
        if (editingProduct) {
            setProducts(products.map(p => p.id === product.id ? product : p));
        } else {
            setProducts([...products, product]);
        }
        
        if (!categories.includes(product.category)) {
            setCategories([...categories, product.category]);
        }
        
        closeModal();
    };

    const handleDeleteProduct = (productId: string) => {
        if(window.confirm('¿Estás seguro de que quieres eliminar este producto?')) {
            setProducts(products.filter(p => p.id !== productId));
        }
    };

    const filteredProducts = useMemo(() =>
        products.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.barcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.category.toLowerCase().includes(searchTerm.toLowerCase())
        ),
        [products, searchTerm]
    );

    return (
        <div className="bg-white p-5 rounded-md shadow-md border border-gray-200">
            <div className="flex justify-between items-center mb-6 gap-4">
                <div className="relative w-full max-w-sm">
                    <input
                        type="text"
                        placeholder="Buscar producto..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="h-5 w-5 text-gray-400" />
                    </div>
                </div>
                <button onClick={openModalForNew} className="flex items-center bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors">
                    <PlusIcon className="w-5 h-5 mr-2" />
                    Nuevo Producto
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Imagen</th>
                            <th scope="col" className="px-6 py-3">Nombre</th>
                            <th scope="col" className="px-6 py-3">Código de Barras</th>
                            <th scope="col" className="px-6 py-3">Categoría</th>
                            <th scope="col" className="px-6 py-3">Precio</th>
                            <th scope="col" className="px-6 py-3">Stock</th>
                            <th scope="col" className="px-6 py-3">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.length > 0 ? (
                            filteredProducts.map(product => (
                                <tr key={product.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <img src={product.imageUrl || 'https://picsum.photos/40'} alt={product.name} className="w-10 h-10 rounded-md object-cover"/>
                                    </td>
                                    <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                                        {product.name}
                                    </th>
                                    <td className="px-6 py-4">{product.barcode}</td>
                                    <td className="px-6 py-4">{product.category}</td>
                                    <td className="px-6 py-4">{product.price.toFixed(2)}</td>
                                    <td className="px-6 py-4 font-bold">{product.stock}</td>
                                    <td className="px-6 py-4 flex items-center space-x-3">
                                        <button onClick={() => openModalForEdit(product)} className="text-primary-600 hover:text-primary-800"><EditIcon className="w-5 h-5"/></button>
                                        <button onClick={() => handleDeleteProduct(product.id)} className="text-red-600 hover:text-red-800"><TrashIcon className="w-5 h-5"/></button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={7} className="text-center py-10 text-gray-500">
                                    No se encontraron productos.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isModalOpen} onClose={closeModal} title={editingProduct ? 'Editar Producto' : 'Nuevo Producto'}>
                <ProductForm
                    product={editingProduct}
                    onSave={handleSaveProduct}
                    onCancel={closeModal}
                    categories={categories}
                />
            </Modal>
        </div>
    );
};

const ProductForm: React.FC<{
    product: Product | null;
    onSave: (product: Product) => void;
    onCancel: () => void;
    categories: Category[];
}> = ({ product, onSave, onCancel, categories }) => {
    const [formData, setFormData] = useState<Partial<Product>>({
        name: '', price: 0, stock: 0, category: categories[0] || '', imageUrl: ''
    });
    const [newCategory, setNewCategory] = useState('');
    const [isNewCategory, setIsNewCategory] = useState(false);

    useEffect(() => {
        if (product) {
            setFormData(product);
        } else {
            setFormData({ name: '', price: 0, stock: 0, category: categories[0] || '', imageUrl: '' });
        }
    }, [product, categories]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: name === 'price' || name === 'stock' ? parseFloat(value) : value });
    };

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        if (value === '__new__') {
            setIsNewCategory(true);
            setFormData({ ...formData, category: '' });
        } else {
            setIsNewCategory(false);
            setFormData({ ...formData, category: value });
        }
    };
    
    const handleNewCategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNewCategory(e.target.value);
        setFormData({ ...formData, category: e.target.value });
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, imageUrl: reader.result as string });
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalCategory = isNewCategory ? newCategory : formData.category;
        
        if(!formData.name || !finalCategory || formData.price! <= 0) {
            alert('Por favor, complete todos los campos requeridos.');
            return;
        }

        const productToSave: Product = {
            id: product?.id || `prod-${Date.now()}`,
            barcode: product?.barcode || Math.random().toString(36).substr(2, 9).toUpperCase(),
            ...formData,
            name: formData.name!,
            price: formData.price!,
            stock: formData.stock!,
            category: finalCategory!,
        };
        onSave(productToSave);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Nombre del Producto</label>
                    <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-200 bg-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Categoría</label>
                    <select name="category" value={isNewCategory ? '__new__' : formData.category} onChange={handleCategoryChange} required className="mt-1 block w-full rounded-md border-gray-200 bg-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        <option value="__new__">-- Crear nueva categoría --</option>
                    </select>
                </div>
                {isNewCategory && (
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Nueva Categoría</label>
                        <input type="text" value={newCategory} onChange={handleNewCategoryChange} required className="mt-1 block w-full rounded-md border-gray-200 bg-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"/>
                    </div>
                )}
                <div>
                    <label className="block text-sm font-medium text-gray-700">Precio de Venta</label>
                    <input type="number" name="price" value={formData.price} onChange={handleChange} required min="0" step="0.01" className="mt-1 block w-full rounded-md border-gray-200 bg-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Stock</label>
                    <input type="number" name="stock" value={formData.stock} onChange={handleChange} required min="0" step="1" className="mt-1 block w-full rounded-md border-gray-200 bg-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"/>
                </div>
                <div className="flex items-center space-x-4 md:col-span-2">
                    <img src={formData.imageUrl || 'https://picsum.photos/100'} alt="Vista previa" className="w-24 h-24 rounded-md object-cover"/>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Imagen del Producto</label>
                        <input type="file" accept="image/*" onChange={handleImageChange} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"/>
                    </div>
                </div>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Cancelar</button>
                <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700">Guardar Producto</button>
            </div>
        </form>
    );
};


export default ProductsView;