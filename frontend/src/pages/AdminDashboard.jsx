import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import AdminSidebar from '../components/AdminSidebar';
import DashboardCards from '../components/DashboardCards';
import OrdersPanel from '../components/OrdersPanel';
import HistoryPanel from '../components/HistoryPanel';
import MenuEditor from '../components/MenuEditor';
import PaymentsPanel from '../components/PaymentsPanel';
import { fetchOrders, fetchFoods } from '../services/api';
import { logoutAdmin } from '../services/authService';
import {
  Menu,
  Sparkles,
  TrendingUp,
  Compass,
  History,
} from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import toast from 'react-hot-toast';

function getStoredAdmin() {
  try {
    const raw = localStorage.getItem('admin');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [currentUser] = useState(getStoredAdmin);

  const role = currentUser?.role || 'Owner';
  const isOwner = role === 'Owner' || role === 'ADMIN';
  const isCook = role === 'Cook';

  // Dashboard Console states
  const [activeTab, setActiveTab] = useState(() =>
    role === 'Cook' ? 'orders' : 'dashboard'
  );
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [foodsCount, setFoodsCount] = useState(0);

  const handleLogout = () => {
    logoutAdmin();
    localStorage.removeItem('hk_admin_session');
    toast.success('Successfully logged out of console session.');
    navigate('/admin-login', { replace: true });
  };

  // Stats derived from synced orders
  const stats = {
    revenue: orders.reduce(
      (sum, o) =>
        o.status?.toUpperCase() === 'DELIVERED' ? sum + (o.totalPrice || 0) : sum,
      0
    ),
    totalCount: orders.length,
    pendingCount: orders.filter(
      (o) =>
        o.status?.toUpperCase() !== 'DELIVERED' &&
        o.status?.toUpperCase() !== 'CANCELLED'
    ).length,
    deliveredCount: orders.filter(
      (o) => o.status?.toUpperCase() === 'DELIVERED'
    ).length,
  };

  // Sync dashboard stats periodically for non-Cook roles
  useEffect(() => {
    if (isCook) return;

    let cancelled = false;

    const syncStats = async () => {
      try {
        const [ordersRes, foodsRes] = await Promise.all([
          fetchOrders(),
          fetchFoods(),
        ]);
        if (!cancelled) {
          setOrders(ordersRes.data || []);
          setFoodsCount((foodsRes.data || []).length);
        }
      } catch (err) {
        console.error('Stats loading error:', err);
      }
    };

    syncStats();
    const interval = setInterval(syncStats, 15000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isCook]);

  const pageVariants = {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
    exit: { opacity: 0, y: -15, transition: { duration: 0.25 } },
  };

  const displayName = currentUser?.username || 'Admin';

  return (
    <div className="min-h-screen bg-[#fcf9f5] dark:bg-[#040814] text-slate-800 dark:text-white flex transition-colors duration-500">
      {/* Sidebar Component with Role access limitations */}
      <AdminSidebar
        activeTab={activeTab}
        onSelect={setActiveTab}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
        role={role}
      />

      {/* Main Panel Content */}
      <div className="flex-1 xl:pl-80 flex flex-col min-h-screen">
        {/* Top Header sticky */}
        <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-white/5 bg-[#fcf9f5]/80 dark:bg-[#040814]/80 backdrop-blur-md px-6 py-5 flex items-center justify-between transition-colors duration-300">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="xl:hidden p-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-slate-400 hover:text-slate-800 dark:hover:text-white transition"
            >
              <Menu size={20} />
            </button>
            <div>
              <span className="text-[10px] uppercase tracking-widest text-cafe-600 dark:text-cafe-500 font-extrabold flex items-center gap-1.5">
                <Sparkles size={11} /> Administrative Portal
              </span>
              <h1 className="text-xl font-bold tracking-tight font-sora mt-0.5 text-slate-800 dark:text-white">
                Home Kitchen Console
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/50 px-3.5 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Live DB Ledger Synced
            </div>
            <ThemeToggle />

            <div className="flex items-center gap-2.5 rounded-full border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/50 pl-2 pr-4 py-1.5 shadow-inner">
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-cafe-600 to-cafe-500 flex items-center justify-center font-bold text-sm text-white">
                {displayName.substring(0, 2).toUpperCase()}
              </div>
              <div className="text-left leading-tight hidden sm:block">
                <p className="text-xs font-bold text-slate-800 dark:text-white">
                  {displayName}
                </p>
                <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-extrabold">
                  {role}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Panels */}
        <main className="flex-1 p-6 md:p-8 space-y-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            {/* PANEL: DASHBOARD (Owner & Manager only) */}
            {activeTab === 'dashboard' && !isCook && (
              <motion.div
                key="dashboard"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="space-y-8"
              >
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white font-sora">
                    Administrative Console 👋
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Logged in as:{' '}
                    <span className="font-semibold">
                      {displayName} ({role})
                    </span>
                    . Review live active preparations queue and catalog metrics.
                  </p>
                </div>

                <DashboardCards stats={stats} />

                {/* Dashboard Secondary Grid */}
                <div className="grid gap-6 lg:grid-cols-3">
                  {/* Live order queue mini widget */}
                  <div className="lg:col-span-2 rounded-[32px] border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-4 mb-4">
                      <div>
                        <h4 className="text-lg font-bold font-sora text-slate-800 dark:text-white">
                          Active Queue Preview
                        </h4>
                        <p className="text-xs text-slate-500">
                          Live order items currently in preparation.
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('orders')}
                        className="text-xs font-bold text-cafe-600 dark:text-cafe-500 hover:text-cafe-500 dark:hover:text-cafe-400 flex items-center gap-1 transition"
                      >
                        View Full Queue <Compass size={14} />
                      </button>
                    </div>

                    <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                      {orders
                        .filter(
                          (o) =>
                            o.status?.toUpperCase() !== 'DELIVERED' &&
                            o.status?.toUpperCase() !== 'CANCELLED'
                        )
                        .slice(0, 4)
                        .map((order) => (
                          <div
                            key={order.id}
                            className="flex items-center justify-between rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 p-4 hover:border-slate-300 dark:hover:border-slate-800 transition"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-cafe-600 dark:text-cafe-500">
                                  #{order.id}
                                </span>
                                <p className="text-sm font-bold text-slate-800 dark:text-white">
                                  {order.customerName}
                                </p>
                              </div>
                              <p className="text-[10px] text-slate-500 mt-1">
                                {order.items
                                  ?.map((it) => `${it.foodName} (${it.quantity}x)`)
                                  .join(', ')}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="inline-block rounded-full bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20 px-3 py-1 text-[10px] font-bold">
                                {order.status || 'PENDING'}
                              </span>
                              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-1">
                                ₹{order.totalPrice}
                              </p>
                            </div>
                          </div>
                        ))}
                      {orders.filter(
                        (o) =>
                          o.status?.toUpperCase() !== 'DELIVERED' &&
                          o.status?.toUpperCase() !== 'CANCELLED'
                      ).length === 0 && (
                        <div className="text-center py-12">
                          <p className="text-sm text-slate-400 dark:text-slate-500">
                            All caught up! No active preparation queue orders.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Cafe summary metrics */}
                  <div className="rounded-[32px] border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl flex flex-col justify-between">
                    <div>
                      <h4 className="text-lg font-bold font-sora text-slate-800 dark:text-white">
                        Platform Overview
                      </h4>
                      <p className="text-xs text-slate-500">
                        Total metrics currently loaded from database.
                      </p>
                    </div>

                    <div className="space-y-4 my-6">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500 dark:text-slate-400">
                          Menu Dish Catalog:
                        </span>
                        <span className="font-bold text-slate-800 dark:text-white">
                          {foodsCount} Items
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400 dark:text-slate-400">
                          Total Checkouts:
                        </span>
                        <span className="font-bold text-slate-800 dark:text-white">
                          {stats.totalCount} orders
                        </span>
                      </div>
                      {isOwner ? (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400 dark:text-slate-400">
                            Settled Payments:
                          </span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            ₹{stats.revenue}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400 dark:text-slate-400">
                            Privilege:
                          </span>
                          <span className="font-bold text-blue-500 dark:text-blue-400 uppercase tracking-widest text-[10px]">
                            {role}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400 dark:text-slate-400">
                          Ledger Status:
                        </span>
                        <span className="font-bold text-blue-500 dark:text-blue-400 flex items-center gap-1">
                          <History size={14} /> Persistent DB
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab('menu')}
                      className="w-full rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white py-3 transition"
                    >
                      Manage Food Catalog Menu
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* PANEL: ORDERS (All roles can access, Cook starts here) */}
            {activeTab === 'orders' && (
              <motion.div
                key="orders"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <OrdersPanel onOrdersUpdate={(list) => setOrders(list)} />
              </motion.div>
            )}

            {/* PANEL: HISTORY LEDGER (Owner and Manager only) */}
            {activeTab === 'history' && !isCook && (
              <motion.div
                key="history"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <HistoryPanel />
              </motion.div>
            )}

            {/* PANEL: MENU EDITOR (Owner and Manager only) */}
            {activeTab === 'menu' && !isCook && (
              <motion.div
                key="menu"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <MenuEditor />
              </motion.div>
            )}

            {/* PANEL: PAYMENTS (Owner only) */}
            {activeTab === 'payments' && isOwner && (
              <motion.div
                key="payments"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <PaymentsPanel orders={orders} />
              </motion.div>
            )}

            {/* PANEL: ANALYTICS (Owner only) */}
            {activeTab === 'analytics' && isOwner && (
              <motion.div
                key="analytics"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="space-y-8"
              >
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sora">
                    Consolidated Analytics
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Review aggregated charts, customer checkouts and conversion rates.
                  </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Average prep time
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold text-slate-800 dark:text-white">
                      12 mins
                    </h3>
                    <p className="mt-2 text-[10px] text-emerald-500 dark:text-emerald-400 flex items-center gap-1">
                      <TrendingUp size={12} /> -2 mins faster than yesterday
                    </p>
                  </div>

                  <div className="rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Visitor-to-Order Rate
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold text-slate-800 dark:text-white">
                      42.8%
                    </h3>
                    <p className="mt-2 text-[10px] text-blue-500 dark:text-blue-400">
                      Extremely high conversion
                    </p>
                  </div>

                  <div className="rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Customer Rating
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold text-slate-800 dark:text-white">
                      4.9 / 5.0
                    </h3>
                    <p className="mt-2 text-[10px] text-amber-500 dark:text-amber-400">
                      Based on recent customer feedback
                    </p>
                  </div>
                </div>

                <div className="rounded-[32px] border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-8 shadow-sm dark:shadow-xl backdrop-blur-xl space-y-6">
                  <div>
                    <h4 className="text-lg font-bold font-sora text-slate-800 dark:text-white">
                      Popular Dishes Leaderboard
                    </h4>
                    <p className="text-xs text-slate-500">
                      Dishes ordered most by customers.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {[
                      {
                        name: 'Veg Schezwan Roll',
                        category: 'Rolls',
                        percentage: 85,
                        count: 142,
                      },
                      {
                        name: 'Cold Coffee Thick Shake',
                        category: 'Beverages',
                        percentage: 72,
                        count: 120,
                      },
                      {
                        name: 'Masala French Fries',
                        category: 'Snacks',
                        percentage: 55,
                        count: 92,
                      },
                      {
                        name: 'Paneer Butter Masala Meal',
                        category: 'Meals',
                        percentage: 40,
                        count: 68,
                      },
                    ].map((dish, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {dish.name}{' '}
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                              ({dish.category})
                            </span>
                          </span>
                          <span className="font-mono text-slate-500 dark:text-slate-400">
                            {dish.count} orders
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-white/[0.03] rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-cafe-600 to-cafe-400 h-2 rounded-full shadow-[0_0_12px_rgba(234,154,87,0.2)]"
                            style={{ width: `${dish.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
