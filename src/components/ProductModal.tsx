import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Plus, Minus, Info } from 'lucide-react';
import { Product } from '../types';
import { Logo } from './Logo';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose, onAddToCart }) => {
  if (!product) return null;

  return (
    <AnimatePresence>
      {product && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-[80]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-4xl bg-white z-[90] rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-md rounded-full text-gray-900 hover:bg-gray-100 transition-colors z-10"
            >
              <X size={24} />
            </button>

            {/* Product Image */}
            <div className="w-full md:w-1/2 h-64 md:h-auto bg-gray-50 relative overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-6 left-6 flex flex-col gap-2">
                <span className="px-3 py-1 bg-black text-white text-[10px] font-black uppercase tracking-widest rounded-sm">
                  {product.category}
                </span>
                <Logo size="sm" className="h-5 invert opacity-80" />
              </div>
            </div>

            {/* Product Content */}
            <div className="flex-1 p-8 md:p-12 flex flex-col">
              <div className="mb-auto">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Premium Collection</span>
                  <div className="h-px w-8 bg-gray-200"></div>
                </div>
                
                <h2 className="text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-tight leading-none mb-4">
                  {product.name}
                </h2>
                
                <div className="text-2xl font-black text-gray-900 mb-8 tracking-tighter">
                  £{product.price}
                </div>

                <div className="space-y-6">
                  <div>
                    <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Info size={12} />
                      Description
                    </h4>
                    <p className="text-sm text-gray-500 font-medium leading-relaxed italic">
                      {product.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <span className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Quality</span>
                      <span className="text-[10px] font-black text-gray-900 uppercase">Handcrafted</span>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <span className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Material</span>
                      <span className="text-[10px] font-black text-gray-900 uppercase">Premium Grade</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-gray-100">
                <button
                  onClick={() => {
                    onAddToCart(product);
                    onClose();
                  }}
                  className="w-full py-4 bg-black text-white text-xs font-black rounded-sm hover:bg-gray-800 transition-all uppercase tracking-[0.2em] flex items-center justify-center gap-3 group"
                >
                  <ShoppingBag size={16} className="group-hover:scale-110 transition-transform" />
                  Add to Collection
                </button>
                <p className="text-center text-[9px] text-gray-400 mt-4 uppercase tracking-widest font-bold">
                  Free shipping on orders over £100
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
