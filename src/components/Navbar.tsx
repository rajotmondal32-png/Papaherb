import React, { useState, useEffect } from 'react';
import { ShoppingCart, Menu, X, User, LogOut, Package } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Logo } from './Logo';
import { auth, googleProvider, signInWithPopup, signOut, onAuthStateChanged } from '../firebase';

interface NavbarProps {
  cartCount: number;
  onCartClick: () => void;
  onOrderHistoryClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ cartCount, onCartClick, onOrderHistoryClick }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = () => {
    signOut(auth);
    setIsProfileOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <a href="#home" className="group flex items-center transition-transform hover:scale-105 active:scale-95">
              <Logo size="sm" className="mr-2" />
            </a>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <a href="#home" className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors">Home</a>
            <a href="#products" className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors">Products</a>
            <a href="#newsletter" className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors">Newsletter</a>
            
            <div className="flex items-center space-x-4 ml-4 pl-4 border-l border-gray-100">
              <button 
                onClick={onCartClick}
                className="relative p-2 text-gray-400 hover:text-black transition-colors"
              >
                <ShoppingCart size={20} />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 bg-black text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>

              {user ? (
                <div className="relative">
                  <button 
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="w-8 h-8 rounded-full overflow-hidden border border-gray-100 hover:border-black transition-all"
                  >
                    <img src={user.photoURL} alt="Profile" referrerPolicy="no-referrer" />
                  </button>
                  <AnimatePresence>
                    {isProfileOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-100 p-2 z-[60]"
                      >
                        <div className="px-3 py-2 border-b border-gray-50 mb-2">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest truncate">{user.displayName}</p>
                        </div>
                        <button 
                          onClick={() => {
                            onOrderHistoryClick();
                            setIsProfileOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-gray-600 hover:bg-gray-50 rounded-lg transition-all"
                        >
                          <Package size={14} />
                          My Orders
                        </button>
                        <button 
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <LogOut size={14} />
                          Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <button 
                  onClick={handleLogin}
                  className="p-2 text-gray-400 hover:text-black transition-colors"
                >
                  <User size={20} />
                </button>
              )}
            </div>
          </div>

          <div className="md:hidden flex items-center space-x-4">
            <button 
              onClick={onCartClick}
              className="relative p-2 text-gray-400"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-black text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-400">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 px-4 pt-2 pb-6 space-y-4 shadow-xl overflow-hidden"
          >
            <a href="#home" className="block text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black" onClick={() => setIsOpen(false)}>Home</a>
            <a href="#products" className="block text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black" onClick={() => setIsOpen(false)}>Products</a>
            <a href="#newsletter" className="block text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black" onClick={() => setIsOpen(false)}>Newsletter</a>
            
            <div className="pt-4 border-t border-gray-100">
              {user ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full" referrerPolicy="no-referrer" />
                    <p className="text-[10px] font-black uppercase tracking-widest">{user.displayName}</p>
                  </div>
                  <button 
                    onClick={() => {
                      onOrderHistoryClick();
                      setIsOpen(false);
                    }}
                    className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-600"
                  >
                    <Package size={14} />
                    My Orders
                  </button>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-red-500"
                  >
                    <LogOut size={14} />
                    Logout
                  </button>
                </div>
              ) : (
                <button 
                  onClick={handleLogin}
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-600"
                >
                  <User size={14} />
                  Login
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

