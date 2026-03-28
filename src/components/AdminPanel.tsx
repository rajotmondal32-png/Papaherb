import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Trash2, Edit2, Save, LogOut, Settings, Package, Layout, CheckCircle, AlertCircle, ShoppingBag } from 'lucide-react';
import { auth, db, googleProvider, signInWithPopup, signOut, onAuthStateChanged, collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy, handleFirestoreError, OperationType } from '../firebase';
import { Product, SiteConfig } from '../types';
import { Logo } from './Logo';

const ADMIN_EMAIL = "rajotmondal32@gmail.com";

export const AdminPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<'products' | 'config' | 'orders'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAdmin(u?.email === ADMIN_EMAIL);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAdmin) return;

    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubProducts = onSnapshot(q, (snapshot) => {
      const p = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      setProducts(p);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'products'));

    const unsubConfig = onSnapshot(doc(db, 'config', 'site'), (doc) => {
      if (doc.exists()) {
        setSiteConfig(doc.data() as SiteConfig);
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'config/site'));

    const unsubOrders = onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc')), (snapshot) => {
      const o = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOrders(o);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'orders'));

    return () => {
      unsubProducts();
      unsubConfig();
      unsubOrders();
    };
  }, [isAdmin]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = () => signOut(auth);

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      const id = editingProduct.id || doc(collection(db, 'products')).id;
      const productData = {
        ...editingProduct,
        id,
        createdAt: editingProduct.createdAt || new Date().toISOString()
      };
      await setDoc(doc(db, 'products', id), productData);
      setEditingProduct(null);
      setIsAddingProduct(false);
      showStatus('success', 'Product saved successfully');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
      showStatus('error', 'Failed to save product');
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      setConfirmDeleteId(null);
      showStatus('success', 'Product deleted');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
      showStatus('error', 'Failed to delete product');
    }
  };

  const saveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteConfig) return;

    try {
      await setDoc(doc(db, 'config', 'site'), siteConfig);
      showStatus('success', 'Configuration updated');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'config/site');
      showStatus('error', 'Failed to update configuration');
    }
  };

  const showStatus = (type: 'success' | 'error', message: string) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 3000);
  };

  if (!user) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[200] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-12 max-w-md w-full text-center shadow-2xl">
          <Logo className="mx-auto mb-8 h-12" />
          <h2 className="text-3xl font-black mb-4 uppercase tracking-tighter">Admin Access</h2>
          <p className="text-gray-500 mb-8 font-medium">Please sign in with your admin account to manage Papa Herb.</p>
          <button 
            onClick={handleLogin}
            className="w-full py-4 bg-black text-white font-black rounded-xl hover:bg-gray-800 transition-all uppercase tracking-widest flex items-center justify-center gap-3"
          >
            Sign in with Google
          </button>
          <button onClick={onClose} className="mt-6 text-gray-400 font-bold hover:text-gray-600 uppercase text-xs tracking-widest">Cancel</button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[200] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-12 max-w-md w-full text-center shadow-2xl">
          <AlertCircle size={48} className="mx-auto mb-6 text-red-500" />
          <h2 className="text-2xl font-black mb-4 uppercase tracking-tighter">Unauthorized</h2>
          <p className="text-gray-500 mb-8 font-medium">You do not have administrative privileges. Your email: {user.email}</p>
          <button onClick={handleLogout} className="w-full py-4 bg-black text-white font-black rounded-xl mb-4">Sign Out</button>
          <button onClick={onClose} className="text-gray-400 font-bold hover:text-gray-600 uppercase text-xs tracking-widest">Close</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gray-50 z-[200] flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Logo size="sm" className="h-8" />
          <div className="h-6 w-px bg-gray-200"></div>
          <h1 className="text-sm font-black uppercase tracking-widest">Admin Dashboard</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">{user.email}</span>
          </div>
          <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
            <LogOut size={20} />
          </button>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-black transition-colors">
            <X size={24} />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 p-6 flex flex-col gap-2 shrink-0">
          <button 
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-black uppercase tracking-widest transition-all ${activeTab === 'products' ? 'bg-black text-white' : 'text-gray-400 hover:bg-gray-50'}`}
          >
            <Package size={18} />
            Products
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-black uppercase tracking-widest transition-all ${activeTab === 'orders' ? 'bg-black text-white' : 'text-gray-400 hover:bg-gray-50'}`}
          >
            <ShoppingBag size={18} />
            Orders
          </button>
          <button 
            onClick={() => setActiveTab('config')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-black uppercase tracking-widest transition-all ${activeTab === 'config' ? 'bg-black text-white' : 'text-gray-400 hover:bg-gray-50'}`}
          >
            <Layout size={18} />
            Site Content
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            {status && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`fixed top-20 right-8 z-[210] px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 ${status.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}
              >
                {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                <span className="text-sm font-bold">{status.message}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {activeTab === 'products' && (
            <div className="max-w-5xl mx-auto">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black uppercase tracking-tight">Manage Products</h2>
                <button 
                  onClick={() => {
                    setEditingProduct({});
                    setIsAddingProduct(true);
                  }}
                  className="px-6 py-3 bg-black text-white text-xs font-black rounded-xl uppercase tracking-widest flex items-center gap-2 hover:bg-gray-800 transition-all"
                >
                  <Plus size={16} />
                  Add Product
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {products.map(product => (
                  <div key={product.id} className="bg-white p-4 rounded-2xl border border-gray-200 flex items-center gap-6 group hover:border-black transition-all">
                    <img src={product.image} alt={product.name} className="w-20 h-20 object-cover rounded-xl" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{product.category}</span>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">•</span>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">£{product.price}</span>
                      </div>
                      <h3 className="text-lg font-black uppercase tracking-tight">{product.name}</h3>
                      <p className="text-xs text-gray-500 line-clamp-1 italic">{product.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setEditingProduct(product)}
                        className="p-3 text-gray-400 hover:text-black hover:bg-gray-50 rounded-xl transition-all"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => setConfirmDeleteId(product.id)}
                        className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="max-w-5xl mx-auto">
              <h2 className="text-2xl font-black uppercase tracking-tight mb-8">Manage Orders</h2>
              <div className="space-y-6">
                {orders.map((order) => (
                  <div key={order.id} className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm">
                    <div className="flex flex-col lg:flex-row justify-between gap-8">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-6">
                          <span className="px-3 py-1 bg-gray-100 text-gray-600 text-[10px] font-black rounded-full uppercase tracking-widest">
                            #{order.id.slice(-6)}
                          </span>
                          <span className={`px-3 py-1 text-[10px] font-black rounded-full uppercase tracking-widest ${
                            order.status === 'pending' ? 'bg-yellow-50 text-yellow-600' :
                            order.status === 'delivered' ? 'bg-green-50 text-green-600' :
                            'bg-blue-50 text-blue-600'
                          }`}>
                            {order.status}
                          </span>
                          <span className="text-[10px] text-gray-400 font-medium">
                            {order.createdAt?.toDate().toLocaleDateString()}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                          <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Customer Details</h4>
                            <p className="font-bold text-sm mb-1">{order.customer.name}</p>
                            <p className="text-xs text-gray-500 mb-1">{order.customer.email}</p>
                            <p className="text-xs text-gray-500">{order.customer.phone}</p>
                          </div>
                          <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Shipping Address</h4>
                            <p className="text-xs text-gray-500 leading-relaxed">
                              {order.customer.address}<br />
                              {order.customer.city}, {order.customer.postcode}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Order Items</h4>
                          {order.items.map((item: any, idx: number) => (
                            <div key={idx} className="flex items-center gap-4 py-2 border-b border-gray-50 last:border-0">
                              <div className="w-10 h-10 rounded-lg bg-gray-50 overflow-hidden flex-shrink-0">
                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold truncate">{item.name}</p>
                                <p className="text-[10px] text-gray-400">Qty: {item.quantity} × £{item.price}</p>
                              </div>
                              <p className="text-xs font-bold">£{(item.price * item.quantity).toFixed(2)}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="lg:w-64 flex flex-col justify-between border-l border-gray-100 lg:pl-8">
                        <div>
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Total Amount</h4>
                          <p className="text-3xl font-black tracking-tighter">£{order.total.toFixed(2)}</p>
                        </div>
                        <div className="pt-8 space-y-2">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Update Status</h4>
                          <select 
                            value={order.status}
                            onChange={async (e) => {
                              try {
                                await updateDoc(doc(db, 'orders', order.id), { status: e.target.value });
                                showStatus('success', 'Status updated');
                              } catch (err) {
                                handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
                              }
                            }}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold text-xs uppercase tracking-widest"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && (
                  <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                    <ShoppingBag className="mx-auto text-gray-300 mb-4" size={48} />
                    <p className="text-gray-400 font-bold">No orders found</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'config' && (
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-black uppercase tracking-tight mb-8">Site Configuration</h2>
              <form onSubmit={saveConfig} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Hero Title</label>
                  <input 
                    type="text" 
                    value={siteConfig?.heroTitle || ''} 
                    onChange={e => setSiteConfig(prev => ({ ...prev!, heroTitle: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Hero Subtitle</label>
                  <textarea 
                    value={siteConfig?.heroSubtitle || ''} 
                    onChange={e => setSiteConfig(prev => ({ ...prev!, heroSubtitle: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-medium text-sm min-h-[100px]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Hero Badge</label>
                  <input 
                    type="text" 
                    value={siteConfig?.heroBadge || ''} 
                    onChange={e => setSiteConfig(prev => ({ ...prev!, heroBadge: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Newsletter Title</label>
                  <input 
                    type="text" 
                    value={siteConfig?.newsletterTitle || ''} 
                    onChange={e => setSiteConfig(prev => ({ ...prev!, newsletterTitle: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Newsletter Subtitle</label>
                  <textarea 
                    value={siteConfig?.newsletterSubtitle || ''} 
                    onChange={e => setSiteConfig(prev => ({ ...prev!, newsletterSubtitle: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-medium text-sm min-h-[80px]"
                  />
                </div>
                <div className="pt-6">
                  <button type="submit" className="w-full py-4 bg-black text-white text-xs font-black rounded-xl uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-gray-800 transition-all">
                    <Save size={18} />
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {confirmDeleteId && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmDeleteId(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight mb-2">Delete Product?</h3>
              <p className="text-gray-500 text-sm mb-8 font-medium">This action cannot be undone. Are you sure you want to remove this product from the store?</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setConfirmDeleteId(null)}
                  className="flex-1 py-3 bg-gray-100 text-gray-600 text-xs font-black rounded-xl uppercase tracking-widest hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => deleteProduct(confirmDeleteId)}
                  className="flex-1 py-3 bg-red-500 text-white text-xs font-black rounded-xl uppercase tracking-widest hover:bg-red-600 transition-all"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Product Modal */}
      <AnimatePresence>
        {(editingProduct || isAddingProduct) && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setEditingProduct(null);
                setIsAddingProduct(false);
              }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <h2 className="text-2xl font-black uppercase tracking-tight mb-8">{isAddingProduct ? 'Add New Product' : 'Edit Product'}</h2>
              <form onSubmit={saveProduct} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Name</label>
                  <input 
                    required
                    type="text" 
                    value={editingProduct?.name || ''} 
                    onChange={e => setEditingProduct(prev => ({ ...prev!, name: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Price</label>
                    <input 
                      required
                      type="number" 
                      step="0.01"
                      value={editingProduct?.price || ''} 
                      onChange={e => setEditingProduct(prev => ({ ...prev!, price: parseFloat(e.target.value) }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Category</label>
                    <input 
                      required
                      type="text" 
                      value={editingProduct?.category || ''} 
                      onChange={e => setEditingProduct(prev => ({ ...prev!, category: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Image URL</label>
                  <input 
                    required
                    type="url" 
                    value={editingProduct?.image || ''} 
                    onChange={e => setEditingProduct(prev => ({ ...prev!, image: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-medium text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Description</label>
                  <textarea 
                    required
                    value={editingProduct?.description || ''} 
                    onChange={e => setEditingProduct(prev => ({ ...prev!, description: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-medium text-sm min-h-[100px]"
                  />
                </div>
                <div className="pt-6 flex gap-3">
                  <button 
                    type="button" 
                    onClick={() => {
                      setEditingProduct(null);
                      setIsAddingProduct(false);
                    }}
                    className="flex-1 py-3 bg-gray-100 text-gray-600 text-xs font-black rounded-xl uppercase tracking-widest hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 py-3 bg-black text-white text-xs font-black rounded-xl uppercase tracking-widest hover:bg-gray-800 transition-all">
                    {isAddingProduct ? 'Create' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
