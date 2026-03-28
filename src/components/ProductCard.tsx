import React from 'react';
import { Product } from '../types';
import { Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { Logo } from './Logo';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onClick: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onClick }) => {
  if (!product) return null;

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      onClick={() => onClick(product)}
      className="group bg-white rounded-lg border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col h-full cursor-pointer"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-gray-50">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
          referrerPolicy="no-referrer"
        />
        
        {/* Hover Overlay with Quick Add */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-all duration-500 flex items-end p-3">
          <motion.button 
            initial={{ y: 20, opacity: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            animate={{ 
              y: 0, 
              opacity: 1 
            }}
            className="w-full py-2.5 bg-black text-white text-[10px] font-black rounded-sm opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500 uppercase tracking-[0.2em] shadow-2xl"
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product);
            }}
          >
            Quick Add
          </motion.button>
        </div>

        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          <span className="px-1.5 py-0.5 bg-white/95 backdrop-blur-sm text-[8px] font-black text-gray-900 rounded-sm shadow-sm border border-gray-900/5 uppercase tracking-[0.1em]">
            {product.category}
          </span>
          <Logo size="sm" className="h-4 -ml-1 opacity-80" />
        </div>
      </div>

      <div className="p-3 flex flex-col flex-1">
        <div className="flex items-center space-x-0.5 mb-1">
          <span className="text-[8px] text-gray-400 font-bold tracking-tighter uppercase">Premium Quality</span>
        </div>
        
        <h3 className="text-[11px] font-black text-gray-900 mb-0.5 line-clamp-1 uppercase tracking-tight group-hover:text-black/70 transition-colors">
          {product.name}
        </h3>
        
        <p className="text-[10px] leading-tight text-gray-400 mb-3 line-clamp-2 font-medium italic">
          {product.description}
        </p>
        
        <div className="mt-auto flex items-center justify-between">
          <span className="text-sm font-black text-gray-900 tracking-tighter">
            £{product.price}
          </span>
          <div className="h-px flex-1 bg-gray-100 mx-3 opacity-50"></div>
          <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">
            New
          </span>
        </div>
      </div>
    </motion.div>
  );
};
