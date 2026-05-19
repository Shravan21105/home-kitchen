import { motion } from 'framer-motion';
import { ArrowRight, Coffee, Croissant, Utensils } from 'lucide-react';

export default function Hero({ onExplore }) {
  return (
    <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-cafe-200 dark:bg-cafe-900 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
        <div className="absolute top-40 -left-20 w-72 h-72 bg-cafe-300 dark:bg-cafe-800 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-20 left-1/2 w-80 h-80 bg-cafe-400 dark:bg-cafe-950 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-left"
          >
            <span className="inline-block py-1 px-3 rounded-full bg-cafe-100 dark:bg-cafe-900 text-cafe-700 dark:text-cafe-300 font-semibold text-sm mb-6 border border-cafe-200 dark:border-cafe-800">
              New Special Menu Available
            </span>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              Experience <span className="text-transparent bg-clip-text bg-gradient-to-r from-cafe-500 to-cafe-800 dark:from-cafe-400 dark:to-cafe-600">Culinary</span> Magic
            </h1>
            <p className="text-lg md:text-xl text-[var(--text-secondary)] mb-8 max-w-2xl mx-auto lg:mx-0">
              Discover a premium dining experience right at your fingertips. 
              Savor carefully crafted dishes and perfectly brewed coffee in an ambiance of pure comfort.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button onClick={onExplore} className="btn-primary flex items-center justify-center gap-2 group">
                Explore Menu
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <a href="#about" className="btn-outline flex items-center justify-center">
                Our Story
              </a>
            </div>
            
            <div className="mt-10 flex items-center justify-center lg:justify-start gap-8 text-[var(--text-secondary)]">
              <div className="flex items-center gap-2">
                <Coffee size={24} className="text-cafe-600 dark:text-cafe-400" />
                <span className="font-semibold">Premium Beans</span>
              </div>
              <div className="flex items-center gap-2">
                <Utensils size={24} className="text-cafe-600 dark:text-cafe-400" />
                <span className="font-semibold">Fresh Ingredients</span>
              </div>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative w-full h-[500px] rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Coffee and croissant" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            </div>
            
            {/* Floating Card */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -bottom-8 -left-8 glass-card p-4 rounded-2xl flex items-center gap-4 max-w-xs"
            >
              <div className="w-16 h-16 rounded-full overflow-hidden shrink-0">
                <img src="https://images.unsplash.com/photo-1623366302587-bca888d3876e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" alt="Avocado Toast" className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="font-bold text-[var(--text-primary)]">Avocado Toast</p>
                <p className="text-sm text-[var(--text-secondary)]">Highly Recommended ⭐</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
