import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, CreditCard, Truck, User, Mail, Phone, MapPin, Hash } from 'lucide-react';
import { CartItem, CustomerDetails } from '../types';
import { auth } from '../firebase';

interface CheckoutFormProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onSubmit: (details: CustomerDetails) => void;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({ isOpen, onClose, items, onSubmit }) => {
  const [details, setDetails] = useState<CustomerDetails>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postcode: '',
  });

  useEffect(() => {
    if (isOpen && auth.currentUser) {
      setDetails(prev => ({
        ...prev,
        name: auth.currentUser?.displayName || prev.name,
        email: auth.currentUser?.email || prev.email,
        uid: auth.currentUser?.uid
      }));
    }
  }, [isOpen]);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(details);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col md:flex-row"
          >
            {/* Order Summary - Mobile Header / Desktop Sidebar */}
            <div className="md:w-80 bg-gray-50 p-8 border-r border-gray-100 overflow-y-auto">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black uppercase tracking-tight">Order Summary</h3>
                <button onClick={onClose} className="md:hidden p-2 hover:bg-gray-200 rounded-full">
                  <X size={20} />
                </button>
              </div>
              
              <div className="space-y-4 mb-8">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-12 h-12 rounded-lg bg-white border border-gray-100 overflow-hidden flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate">{item.name}</p>
                      <p className="text-[10px] text-gray-400">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-xs font-bold">£{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-bold">£{total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Shipping</span>
                  <span className="text-green-600 font-bold uppercase text-[10px] tracking-widest">Free</span>
                </div>
                <div className="flex justify-between text-lg pt-4 border-t border-gray-200">
                  <span className="font-black uppercase tracking-tight">Total</span>
                  <span className="font-black">£{total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Checkout Form */}
            <div className="flex-1 p-8 overflow-y-auto">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-black uppercase tracking-tight">Checkout</h2>
                  <p className="text-gray-400 text-xs font-medium">Complete your details to place the order.</p>
                </div>
                <button onClick={onClose} className="hidden md:block p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <User size={12} /> Full Name
                    </label>
                    <input 
                      required
                      type="text" 
                      value={details.name}
                      onChange={e => setDetails(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="John Doe"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <Mail size={12} /> Email Address
                    </label>
                    <input 
                      required
                      type="email" 
                      value={details.email}
                      onChange={e => setDetails(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="john@example.com"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                    <Phone size={12} /> Phone Number
                  </label>
                  <input 
                    required
                    type="tel" 
                    value={details.phone}
                    onChange={e => setDetails(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+44 7000 000000"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                    <MapPin size={12} /> Delivery Address
                  </label>
                  <textarea 
                    required
                    value={details.address}
                    onChange={e => setDetails(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="Street address, Apartment, Suite, etc."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold text-sm min-h-[100px]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      Town / City
                    </label>
                    <input 
                      required
                      type="text" 
                      value={details.city}
                      onChange={e => setDetails(prev => ({ ...prev, city: e.target.value }))}
                      placeholder="London"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      Postcode
                    </label>
                    <input 
                      required
                      type="text" 
                      value={details.postcode}
                      onChange={e => setDetails(prev => ({ ...prev, postcode: e.target.value }))}
                      placeholder="SW1A 1AA"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:outline-none font-bold text-sm"
                    />
                  </div>
                </div>

                <div className="pt-6">
                  <button 
                    type="submit" 
                    className="w-full py-4 bg-black text-white text-xs font-black rounded-xl uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-gray-800 transition-all shadow-xl shadow-gray-200"
                  >
                    <CreditCard size={18} />
                    Place Order Now
                  </button>
                  <p className="text-center text-[10px] text-gray-400 mt-4 font-medium uppercase tracking-widest">
                    <Truck className="inline mr-1" size={10} /> Cash on Delivery Available
                  </p>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
