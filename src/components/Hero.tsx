import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ShoppingBag, Plus } from 'lucide-react';
import { Logo } from './Logo';
import { Product, SiteConfig } from '../types';

interface HeroProps {
  onAddToCart: (product: Product) => void;
  onProductClick: (product: Product) => void;
  products: Product[];
  config: SiteConfig | null;
}

export const Hero: React.FC<HeroProps> = ({ onAddToCart, onProductClick, products, config }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const featuredProducts = products.slice(0, 3); // Feature the first 3 products

  useEffect(() => {
    if (featuredProducts.length === 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredProducts.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [featuredProducts.length]);

  if (featuredProducts.length === 0) return null;

  const currentProduct = featuredProducts[currentIndex] || featuredProducts[0];

  if (!currentProduct) return null;

  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-center">
          <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-7 lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center px-3 py-1 rounded-sm bg-black mb-6">
                <Logo size="sm" className="h-3 mr-2 invert" />
                <span className="text-white text-[10px] font-black tracking-[0.2em] uppercase">
                  {config?.heroBadge || 'Established 2026'}
                </span>
              </div>
              <h1 className="text-3xl tracking-tight font-black text-gray-900 sm:text-4xl md:text-5xl lg:text-4xl xl:text-6xl mb-6 uppercase leading-[0.85]">
                {config?.heroTitle?.split(' ').slice(0, -2).join(' ') || 'The Art of'} <br />
                <span className="bg-black text-white px-4 py-1.5 inline-block transform -rotate-1 shadow-2xl border border-black">
                  {config?.heroTitle?.split(' ').slice(-2).join(' ') || 'Modern Smoking'}
                </span>
              </h1>
              <p className="text-sm text-gray-500 sm:text-base mb-10 max-w-lg font-medium leading-relaxed">
                {config?.heroSubtitle || 'Handcrafted pipes, precision grinders, and complete rolling kits. Premium accessories for the modern connoisseur.'}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                <a 
                  href="#products" 
                  className="inline-flex items-center justify-center px-8 py-4 bg-black text-white text-xs font-black rounded-sm hover:bg-gray-800 transition-all uppercase tracking-[0.2em] group"
                >
                  Shop Collection
                  <ArrowRight size={14} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </a>
                <div className="flex items-center gap-2 px-4 py-2 border border-gray-100 rounded-sm">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                        <img src={`https://picsum.photos/seed/user${i}/100/100`} alt="User" referrerPolicy="no-referrer" />
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">5k+ Happy Smokers</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Automatic Product Feature Slider - Smaller and more refined */}
          <div className="mt-16 lg:mt-0 lg:col-span-5 relative">
            <div className="relative aspect-[4/5] sm:aspect-square lg:aspect-[4/5] max-w-sm mx-auto lg:mr-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentIndex}
                  initial={{ opacity: 0, scale: 0.95, x: 20, rotate: 1 }}
                  animate={{ opacity: 1, scale: 1, x: 0, rotate: -1 }}
                  exit={{ opacity: 0, scale: 1.05, x: -20, rotate: 1 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0"
                >
                  <div 
                    onClick={() => onProductClick(currentProduct)}
                    className="relative h-full w-full rounded-2xl overflow-hidden shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] group border border-gray-100 cursor-pointer"
                  >
                    {currentProduct.image && (
                      <img
                        className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110"
                        src={currentProduct.image}
                        alt={currentProduct.name}
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent"></div>
                    
                    {/* Product Info Overlay - Refined for smaller size */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        <span className="inline-block px-2 py-0.5 bg-white text-black text-[8px] font-black uppercase tracking-widest mb-2 rounded-sm">
                          Featured
                        </span>
                        <h3 className="text-lg font-black uppercase tracking-tight mb-1">
                          {currentProduct.name}
                        </h3>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[10px] text-gray-300 font-medium italic max-w-[140px] line-clamp-1">
                            {currentProduct.description}
                          </p>
                          <div className="flex items-center gap-3">
                            <span className="text-base font-black tracking-tighter">
                              £{currentProduct.price}
                            </span>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddToCart(currentProduct);
                              }}
                              className="p-2 bg-white text-black rounded-full hover:bg-gray-100 transition-all active:scale-90 shadow-lg"
                            >
                              <Plus size={16} strokeWidth={3} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    </div>

                    {/* Quick Link Icon */}
                    <div className="absolute top-4 right-4">
                      <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20">
                        <ShoppingBag size={18} className="text-white" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Slider Indicators */}
              <div className="absolute -bottom-8 right-0 flex gap-1.5">
                {featuredProducts.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentIndex(i)}
                    className={`h-1 transition-all duration-500 rounded-full ${
                      currentIndex === i ? 'w-6 bg-black' : 'w-1.5 bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Decorative background elements */}
            <div className="absolute -top-10 -right-10 w-48 h-48 bg-gray-100 rounded-full blur-3xl -z-10 opacity-40"></div>
            <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-gray-100 rounded-full blur-3xl -z-10 opacity-40"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

