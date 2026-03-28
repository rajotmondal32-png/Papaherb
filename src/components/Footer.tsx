import React from 'react';
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { Logo } from './Logo';

interface FooterProps {
  onAdminClick?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onAdminClick }) => {
  return (
    <footer className="bg-gray-900 text-gray-300 pt-20 pb-10">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <Logo size="md" className="justify-start -ml-2" />
            <p className="text-gray-400 leading-relaxed">
              Premium smoking accessories and handcrafted kits by Papa Herb. Quality and style in every puff.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-white hover:text-black transition-all">
                <Facebook size={20} />
              </a>
              <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-white hover:text-black transition-all">
                <Twitter size={20} />
              </a>
              <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-white hover:text-black transition-all">
                <Instagram size={20} />
              </a>
              <a 
                href="https://chat.whatsapp.com/HDISxR0OKJQ3I1o5epC2pf?mode=gi_t" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="p-2 bg-gray-800 rounded-lg hover:bg-[#25D366] hover:text-white transition-all"
                title="Join our WhatsApp Group"
              >
                <MessageCircle size={20} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Quick Links</h4>
            <ul className="space-y-4">
              <li><a href="#home" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#products" className="hover:text-white transition-colors">Our Products</a></li>
              <li><a href="#newsletter" className="hover:text-white transition-colors">Newsletter</a></li>
              <li><a href="#newsletter" className="hover:text-white transition-colors">Contact Us</a></li>
              {onAdminClick && (
                <li>
                  <button 
                    onClick={onAdminClick}
                    className="text-gray-700 hover:text-white transition-colors text-[10px] font-medium uppercase tracking-widest"
                  >
                    Admin Panel
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Customer Support</h4>
            <ul className="space-y-4">
              <li><a href="#" className="hover:text-white transition-colors">Shipping Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Returns & Refunds</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Contact Info</h4>
            <ul className="space-y-4">
              <li className="flex items-start space-x-3">
                <MapPin size={20} className="text-white mt-1 flex-shrink-0" />
                <span>123 Tech Avenue, Silicon Valley, CA 94025</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone size={20} className="text-white flex-shrink-0" />
                <span>+44 7311 134356</span>
              </li>
              <li className="flex items-center space-x-3">
                <a 
                  href="https://chat.whatsapp.com/HDISxR0OKJQ3I1o5epC2pf?mode=gi_t" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center space-x-3 hover:text-white transition-colors"
                >
                  <MessageCircle size={20} className="text-white flex-shrink-0" />
                  <span>Join WhatsApp Group</span>
                </a>
              </li>
              <li className="flex items-center space-x-3">
                <Mail size={20} className="text-white flex-shrink-0" />
                <span>hello@papaherb.com</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            © 2026 PAPA HERB Store. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-4 opacity-50 grayscale hover:grayscale-0 transition-all" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-6 opacity-50 grayscale hover:grayscale-0 transition-all" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="PayPal" className="h-4 opacity-50 grayscale hover:grayscale-0 transition-all" />
          </div>
        </div>
      </div>
    </footer>
  );
};
