import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { AdminPanel } from './components/AdminPanel';
import { Cart } from './components/Cart';
import { Footer } from './components/Footer';
import { CheckoutForm } from './components/CheckoutForm';
import { OrderHistory } from './components/OrderHistory';
import { Product, CartItem, CustomerDetails } from './types';
import { motion } from 'motion/react';
import { useFirebase } from './hooks/useFirebase';
import { db, handleFirestoreError, OperationType } from './firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function App() {
  const { products, siteConfig, loading } = useFirebase();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false);
  const [showNewsletterSuccess, setShowNewsletterSuccess] = useState(false);

  const categories = ['All', ...new Set(products.map(p => p.category))];

  const filteredProducts = selectedCategory === 'All' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  const addToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const submitOrder = async (details: CustomerDetails) => {
    try {
      const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      
      const orderData = {
        customer: details,
        items: cartItems,
        total,
        status: 'pending',
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'orders'), orderData);
      
      setIsCheckoutOpen(false);
      setShowCheckoutSuccess(true);
      setCartItems([]);
      setTimeout(() => setShowCheckoutSuccess(false), 5000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'orders');
      alert('Failed to place order. Please try again.');
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowNewsletterSuccess(true);
    setTimeout(() => setShowNewsletterSuccess(false), 5000);
    (e.target as HTMLFormElement).reset();
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-gray-900 selection:text-white">
      <Navbar 
        cartCount={cartCount} 
        onCartClick={() => setIsCartOpen(true)} 
        onOrderHistoryClick={() => setIsOrderHistoryOpen(true)}
      />
      
      <main>
        <div id="home">
          <Hero 
            onAddToCart={addToCart} 
            onProductClick={(p) => setSelectedProduct(p)} 
            products={products}
            config={siteConfig}
          />
        </div>

        {/* Trending Products Section */}
        <section id="products" className="py-24 bg-white">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tight leading-none">
                  The Collection
                </h2>
                <div className="flex items-center gap-3">
                  <div className="h-px w-8 bg-black"></div>
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.3em]">
                    Curated Essentials • Handcrafted Quality
                  </p>
                </div>
              </div>
              
              {/* Category Filter */}
              <div className="flex flex-wrap gap-4 border-b border-gray-100 pb-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`pb-2 text-[10px] font-black uppercase tracking-widest transition-all relative ${
                      selectedCategory === cat 
                        ? 'text-black' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    {cat}
                    {selectedCategory === cat && (
                      <motion.div 
                        layoutId="activeCategory"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ProductCard 
                    product={product} 
                    onAddToCart={addToCart} 
                    onClick={(p) => setSelectedProduct(p)}
                  />
                </motion.div>
              ))}
            </div>
            
            {filteredProducts.length === 0 && (
              <div className="text-center py-20 text-gray-400">
                No products found in this category.
              </div>
            )}
          </div>
        </section>

        {/* Newsletter Section */}
        <section id="newsletter" className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-black rounded-2xl p-8 md:p-16 text-center text-white relative overflow-hidden shadow-2xl">
              <div className="relative z-10">
                <h2 className="text-2xl md:text-3xl font-black mb-4 uppercase tracking-tight">
                  {siteConfig?.newsletterTitle || 'The Inner Circle'}
                </h2>
                <p className="text-gray-400 text-sm mb-10 max-w-md mx-auto font-medium">
                  {siteConfig?.newsletterSubtitle || 'Join for exclusive drops, smoking tips, and 15% off your first order.'}
                </p>
                <form className="max-w-md mx-auto flex flex-col sm:flex-row gap-3" onSubmit={handleNewsletterSubmit}>
                  <input 
                    type="email" 
                    placeholder="Email address" 
                    className="flex-1 px-5 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-white/40 text-sm"
                    required
                  />
                  <button className="px-8 py-3 bg-white text-black text-xs font-black rounded-lg hover:bg-gray-100 transition-all uppercase tracking-widest">
                    Join Now
                  </button>
                </form>
                {showNewsletterSuccess && (
                  <motion.p 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 text-gray-400 font-bold"
                  >
                    Welcome to the family! Check your inbox soon.
                  </motion.p>
                )}
              </div>
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-64 h-64 bg-gray-800 rounded-full blur-3xl opacity-20"></div>
              <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-64 h-64 bg-gray-800 rounded-full blur-3xl opacity-20"></div>
            </div>
          </div>
        </section>
      </main>

      <ProductModal 
        product={selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        onAddToCart={addToCart} 
      />

      {isAdminOpen && <AdminPanel onClose={() => setIsAdminOpen(false)} />}

      <OrderHistory 
        isOpen={isOrderHistoryOpen}
        onClose={() => setIsOrderHistoryOpen(false)}
      />

      <CheckoutForm 
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        onSubmit={submitOrder}
      />

      <Footer onAdminClick={() => setIsAdminOpen(true)} />

      <Cart 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        items={cartItems}
        onUpdateQuantity={updateQuantity}
        onRemove={removeFromCart}
        onCheckout={handleCheckout}
      />

      {/* Checkout Success Modal */}
      {showCheckoutSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
          >
            <div className="w-20 h-20 bg-gray-100 text-gray-900 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-gray-900">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2 uppercase tracking-tighter">Order Placed!</h3>
            <p className="text-gray-500 mb-8">Thank you for your purchase. Papa Herb is getting your gear ready.</p>
            <button 
              onClick={() => setShowCheckoutSuccess(false)}
              className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-gray-800 transition-all"
            >
              Continue Shopping
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
