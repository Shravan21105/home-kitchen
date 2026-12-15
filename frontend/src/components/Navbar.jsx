import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ShoppingCart, ChefHat, ShieldCheck } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar({ cartCount, onCartClick }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname.includes('/admin');

  return (
    <nav className="fixed w-full top-0 z-50 glass-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
            <div className="p-2 bg-gradient-to-br from-cafe-500 to-cafe-700 rounded-lg text-white shadow-lg">
              <ChefHat size={28} />
            </div>
            <Link to="/" className="text-2xl font-sora font-bold text-[var(--text-primary)]">
              Home <span className="text-transparent bg-clip-text bg-gradient-to-r from-cafe-500 to-cafe-700">Kitchen</span>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-4">

            {!isAdmin && (
              <Link
                to="/admin-login"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition-all hover:border-cafe-500 hover:text-cafe-600 dark:hover:text-cafe-400 hover:shadow-md"
              >
                <ShieldCheck size={16} />
                Admin Login
              </Link>
            )}

            <ThemeToggle />
            
            {!isAdmin && (
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onCartClick}
                className="relative p-2 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] shadow-sm hover:shadow-md transition-all"
              >
                <ShoppingCart size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-cafe-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {cartCount}
                  </span>
                )}
              </motion.button>
            )}
          </div>
          
          <div className="md:hidden flex items-center gap-4">
            <ThemeToggle />
            
            {!isAdmin && (
              <button onClick={onCartClick} className="relative p-2 text-[var(--text-primary)]">
                <ShoppingCart size={24} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-cafe-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>
            )}
            
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="text-[var(--text-primary)] p-2 focus:outline-none"
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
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
            className="md:hidden bg-[var(--bg-secondary)] border-b border-[var(--border-color)]"
          >
            <div className="px-4 pt-2 pb-6 space-y-4">
              <Link to="/" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-primary)]">
                Menu
              </Link>
              {!isAdmin && (
                <Link
                  to="/admin-login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-base font-semibold text-cafe-600 dark:text-cafe-400 hover:bg-[var(--bg-primary)]"
                >
                  <ShieldCheck size={18} />
                  Admin Login
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
