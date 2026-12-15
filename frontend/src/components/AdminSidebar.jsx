import { AnimatePresence, motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  ListChecks, 
  IndianRupee, 
  BarChart3, 
  LogOut, 
  ChefHat, 
  X, 
  ShieldCheck,
  History,
  UserCheck
} from 'lucide-react';

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, description: 'Business overview & stats.' },
  { id: 'orders', label: 'Orders', icon: ShoppingBag, description: 'Active customer orders.' },
  { id: 'history', label: 'Order History', icon: History, description: 'Permanent ledger history.' },
  { id: 'menu', label: 'Menu Editor', icon: ListChecks, description: 'Curate dishes and availability.' },
  { id: 'payments', label: 'Payments', icon: IndianRupee, description: 'Financial ledger & UPI rate.' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, description: 'Aggregated analytics.' },
];

const ROLE_BADGES = {
  Owner: {
    label: 'Owner Console',
    bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  },
  ADMIN: {
    label: 'Owner Console',
    bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  },
  Manager: {
    label: 'Store Manager',
    bg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  },
  Cook: {
    label: 'Kitchen Chef',
    bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
};

function TabButton({ active, icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex items-center gap-3.5 w-full rounded-2xl px-4 py-3.5 text-left transition-all overflow-hidden ${
        active
          ? 'bg-gradient-to-r from-cafe-600 to-cafe-500 text-white shadow-lg shadow-cafe-600/15 font-bold'
          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.03] hover:text-slate-800 dark:hover:text-white font-medium'
      }`}
    >
      <Icon size={18} className={active ? 'text-white' : 'text-slate-400 dark:text-slate-500'} />
      <span className="text-sm tracking-wide">{label}</span>
      {active && (
        <motion.div
          layoutId="sidebarGlow"
          className="absolute right-0 top-0 h-full w-1 bg-cafe-400 rounded-l"
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      )}
    </button>
  );
}

export default function AdminSidebar({ activeTab, onSelect, isOpen, onClose, onLogout, role = 'Owner' }) {
  
  // Dynamic Role-Based Access Control Filtering
  const filteredMenuItems = MENU_ITEMS.filter((item) => {
    if (role === 'Cook') {
      // Cook can ONLY view and manage the live active orders queue
      return item.id === 'orders';
    }
    if (role === 'Manager') {
      // Manager can manage orders, history, and the food menu catalog, but cannot see financial ledger (payments) or deep charts (analytics)
      return item.id !== 'payments' && item.id !== 'analytics';
    }
    // Owner can access all tabs
    return true;
  });

  const badgeStyle = ROLE_BADGES[role] || ROLE_BADGES.Owner;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden xl:flex h-screen w-80 shrink-0 flex-col border-r border-slate-200 dark:border-white/5 bg-white dark:bg-[#070b13] p-6 shadow-2xl text-slate-800 dark:text-white fixed left-0 top-0 z-40 transition-colors duration-300">
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-200 dark:border-white/5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cafe-500 to-cafe-700 text-white shadow-lg shadow-cafe-500/20">
            <ChefHat size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight font-sora text-slate-800 dark:text-white">Home Kitchen</h2>
            <div className={`mt-1.5 flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${badgeStyle.bg}`}>
              <UserCheck size={10} />
              {badgeStyle.label}
            </div>
          </div>
        </div>

        <div className="space-y-1.5 flex-1 overflow-y-auto pr-1">
          {filteredMenuItems.map((item) => (
            <TabButton
              key={item.id}
              active={activeTab === item.id}
              icon={item.icon}
              label={item.label}
              onClick={() => onSelect(item.id)}
            />
          ))}
        </div>

        <div className="border-t border-slate-200 dark:border-white/5 pt-4 space-y-4">
          <div className="rounded-2xl border border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-[#0d121f]/50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-cafe-500 dark:text-cafe-400">
              <ShieldCheck size={14} />
              <span>SaaS Console Secured</span>
            </div>
            <p className="mt-1.5 text-[10px] text-slate-500 leading-normal">
              Console session: <span className="font-bold text-slate-700 dark:text-slate-300">{role}</span> level access limits active.
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-3.5 w-full rounded-2xl px-4 py-3.5 text-left text-red-500 hover:bg-red-500/10 transition-all font-semibold"
          >
            <LogOut size={18} />
            <span className="text-sm tracking-wide">Logout Console</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <motion.button
              type="button"
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm xl:hidden"
            />
            {/* Slide-out Panel */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto border-r border-slate-200 dark:border-white/5 bg-white dark:bg-[#070b13] p-6 shadow-2xl text-slate-800 dark:text-white xl:hidden"
            >
              <div className="flex items-center justify-between gap-3 mb-8 pb-4 border-b border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cafe-500 to-cafe-700 text-white">
                    <ChefHat size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold font-sora text-slate-800 dark:text-white">Home Kitchen</h2>
                    <div className={`mt-1 flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wider ${badgeStyle.bg}`}>
                      <UserCheck size={9} />
                      {badgeStyle.label}
                    </div>
                  </div>
                </div>
                <button 
                  onClick={onClose} 
                  className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-slate-400 hover:text-slate-800 dark:hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-1.5 flex-1">
                {filteredMenuItems.map((item) => (
                  <TabButton
                    key={item.id}
                    active={activeTab === item.id}
                    icon={item.icon}
                    label={item.label}
                    onClick={() => {
                      onSelect(item.id);
                      onClose();
                    }}
                  />
                ))}
              </div>

              <div className="mt-8 border-t border-slate-200 dark:border-white/5 pt-4 space-y-4">
                <button
                  type="button"
                  onClick={onLogout}
                  className="flex items-center gap-3.5 w-full rounded-2xl px-4 py-3.5 text-left text-red-500 hover:bg-red-500/10 transition-all font-semibold"
                >
                  <LogOut size={18} />
                  <span className="text-sm tracking-wide">Logout Console</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
