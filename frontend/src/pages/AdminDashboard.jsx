import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminSidebar from '../components/AdminSidebar';
import DashboardCards from '../components/DashboardCards';
import OrdersPanel from '../components/OrdersPanel';
import HistoryPanel from '../components/HistoryPanel';
import MenuEditor from '../components/MenuEditor';
import PaymentsPanel from '../components/PaymentsPanel';
import { fetchOrders, fetchFoods } from '../services/api';
import { 
  Menu, 
  Sparkles, 
  TrendingUp, 
  ChefHat, 
  Lock, 
  User, 
  Eye, 
  EyeOff,
  Compass,
  History,
  ShieldCheck,
  UserPlus,
  Users
} from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import toast from 'react-hot-toast';

// Seed default users in database (localStorage) on startup
const DEFAULT_USERS = [
  { username: 'admin', password: 'admin123', role: 'Owner' },
  { username: 'owner', password: 'owner123', role: 'Owner' },
  { username: 'manager', password: 'manager123', role: 'Manager' },
  { username: 'cook', password: 'cook123', role: 'Cook' },
];

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Login / Register Form states
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [regRole, setRegRole] = useState('Cook'); // Default for new registration is Cook
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState(false);
  
  // Dashboard Console states
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [foodsCount, setFoodsCount] = useState(0);
  const [loadingStats, setLoadingStats] = useState(true);

  // Initialize and check credentials
  useEffect(() => {
    // 1. Seed database with defaults if empty
    const dbUsers = localStorage.getItem('hk_admin_users');
    if (!dbUsers) {
      localStorage.setItem('hk_admin_users', JSON.stringify(DEFAULT_USERS));
    }

    // 2. Check active login session
    const activeSession = localStorage.getItem('hk_admin_session');
    if (activeSession) {
      try {
        const user = JSON.parse(activeSession);
        setCurrentUser(user);
        setIsAuthenticated(true);
        // Default tab based on role
        if (user.role === 'Cook') {
          setActiveTab('orders');
        } else {
          setActiveTab('dashboard');
        }
        loadStatsData();
      } catch (e) {
        console.error('Session restore error:', e);
      }
    }
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    const dbUsers = JSON.parse(localStorage.getItem('hk_admin_users') || '[]');
    
    // Check credentials matching
    const match = dbUsers.find(
      (u) => u.username.toLowerCase() === username.toLowerCase().trim() && u.password === password
    );

    if (match) {
      localStorage.setItem('hk_admin_session', JSON.stringify(match));
      setCurrentUser(match);
      setIsAuthenticated(true);
      
      // Set default tab access
      if (match.role === 'Cook') {
        setActiveTab('orders');
      } else {
        setActiveTab('dashboard');
      }
      
      toast.success(`Access Granted. Welcome ${match.username} (${match.role}).`);
      loadStatsData();
      
      // Clear inputs
      setUsername('');
      setPassword('');
    } else {
      setLoginError(true);
      toast.error('Invalid user or password credential matching!');
      setTimeout(() => setLoginError(false), 400);
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!username.trim()) return toast.error('Please enter a username');
    if (password.length < 4) return toast.error('Password must be at least 4 characters');

    const dbUsers = JSON.parse(localStorage.getItem('hk_admin_users') || '[]');
    
    // Check duplication
    const duplicate = dbUsers.find(
      (u) => u.username.toLowerCase() === username.toLowerCase().trim()
    );

    if (duplicate) {
      return toast.error('Username already registered. Choose another one.');
    }

    const newUser = {
      username: username.toLowerCase().trim(),
      password,
      role: regRole,
    };

    dbUsers.push(newUser);
    localStorage.setItem('hk_admin_users', JSON.stringify(dbUsers));
    
    toast.success(`Account registered! Sign in as ${newUser.username}.`);
    
    // Switch to login screen and prefill username
    setIsRegistering(false);
    setPassword('');
  };

  const handleLogout = () => {
    localStorage.removeItem('hk_admin_session');
    setCurrentUser(null);
    setIsAuthenticated(false);
    toast.success('Successfully logged out of console session.');
  };

  // Stats derived from synced orders
  const stats = {
    revenue: orders.reduce((sum, o) => o.status?.toUpperCase() === 'DELIVERED' ? sum + (o.totalPrice || 0) : sum, 0),
    totalCount: orders.length,
    pendingCount: orders.filter(o => o.status?.toUpperCase() !== 'DELIVERED').length,
    deliveredCount: orders.filter(o => o.status?.toUpperCase() === 'DELIVERED').length,
  };

  const loadStatsData = async () => {
    try {
      const ordersRes = await fetchOrders();
      setOrders(ordersRes.data || []);
      
      const foodsRes = await fetchFoods();
      setFoodsCount((foodsRes.data || []).length);
    } catch (err) {
      console.error('Stats loading error:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  // Set interval for sync if authenticated and not Cook (Cook doesn't need stats updates)
  useEffect(() => {
    if (isAuthenticated && currentUser?.role !== 'Cook') {
      loadStatsData();
      const interval = setInterval(loadStatsData, 15000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, currentUser]);

  const pageVariants = {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
    exit: { opacity: 0, y: -15, transition: { duration: 0.25 } }
  };

  // RENDER AUTH LOGIN / REGISTRATION GATE
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#040814] text-slate-800 dark:text-white flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-500">
        
        {/* Glow Effects background */}
        <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-cafe-500 opacity-10 dark:opacity-20 blur-3xl" />
        <div className="absolute -right-20 -bottom-20 h-72 w-72 rounded-full bg-amber-500 opacity-10 dark:opacity-20 blur-3xl" />

        <motion.div
          animate={loginError ? { x: [-10, 10, -10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md overflow-hidden rounded-[36px] border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-[#090d16]/80 p-8 shadow-2xl backdrop-blur-xl"
        >
          {/* LOGO AND TAB HEADERS */}
          <div className="text-center mb-6">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cafe-600 to-cafe-500 text-white shadow-lg shadow-cafe-600/20 mb-4 animate-bounce">
              <ChefHat size={28} />
            </div>
            <h2 className="text-2xl font-bold tracking-tight font-sora text-slate-800 dark:text-white">Home Kitchen Admin</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              {isRegistering 
                ? 'Create a new employee account with custom privilege roles.' 
                : 'Sign in to access secure orders, catalogs, and financials.'
              }
            </p>
          </div>

          <AnimatePresence mode="wait">
            {!isRegistering ? (
              // LOGIN FORM
              <motion.form 
                key="login"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleLogin} 
                className="space-y-4"
              >
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-550">Username / ID</label>
                  <div className="relative mt-1.5">
                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c111c] py-3 pl-12 pr-4 text-sm text-slate-800 dark:text-white outline-none focus:border-cafe-500 focus:ring-1 focus:ring-cafe-500 placeholder-slate-400"
                      placeholder="Username (e.g. owner)"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-550">Password</label>
                  <div className="relative mt-1.5">
                    <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c111c] py-3 pl-12 pr-12 text-sm text-slate-800 dark:text-white outline-none focus:border-cafe-500 focus:ring-1 focus:ring-cafe-500 placeholder-slate-400"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white transition"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-2xl bg-gradient-to-r from-cafe-600 to-cafe-500 px-5 py-3.5 text-sm font-bold text-white shadow-xl shadow-cafe-600/10 hover:brightness-110 transition mt-2"
                >
                  Sign In to Console
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => { setIsRegistering(true); setUsername(''); setPassword(''); }}
                    className="text-xs text-cafe-650 dark:text-cafe-400 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <UserPlus size={13} /> Create Admin / Staff Account
                  </button>
                </div>
              </motion.form>
            ) : (
              // REGISTRATION FORM
              <motion.form 
                key="register"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={handleRegister} 
                className="space-y-4"
              >
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-455 dark:text-slate-550">Desired Username</label>
                  <div className="relative mt-1.5">
                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c111c] py-3 pl-12 pr-4 text-sm text-slate-800 dark:text-white outline-none focus:border-cafe-500 focus:ring-1 focus:ring-cafe-500 placeholder-slate-400"
                      placeholder="Username (lowercase, no spaces)"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-455 dark:text-slate-550">Assign Access Privilege Role</label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c111c] py-3 px-4 text-sm text-slate-800 dark:text-white outline-none focus:border-cafe-500 focus:ring-1 focus:ring-cafe-500 cursor-pointer"
                  >
                    <option value="Owner" className="bg-slate-100 dark:bg-slate-900 text-slate-805 dark:text-white">Owner (Full unrestricted admin access)</option>
                    <option value="Manager" className="bg-slate-100 dark:bg-slate-900 text-slate-805 dark:text-white">Manager (Orders, catalogs catalog, but no financial reports)</option>
                    <option value="Cook" className="bg-slate-100 dark:bg-slate-900 text-slate-805 dark:text-white">Cook (Kitchen orders queue and status updates only)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-455 dark:text-slate-550">Password</label>
                  <div className="relative mt-1.5">
                    <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c111c] py-3 pl-12 pr-12 text-sm text-slate-800 dark:text-white outline-none focus:border-cafe-500 focus:ring-1 focus:ring-cafe-500 placeholder-slate-400"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white transition"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-2xl bg-gradient-to-r from-cafe-600 to-cafe-500 px-5 py-3.5 text-sm font-bold text-white shadow-xl shadow-cafe-600/10 hover:brightness-110 transition mt-2"
                >
                  Create Staff Account
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => { setIsRegistering(false); setUsername(''); setPassword(''); }}
                    className="text-xs text-cafe-650 dark:text-cafe-400 font-bold hover:underline"
                  >
                    Already have account? Sign In
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Seeded Credentials Drawer */}
          <div className="mt-6 border-t border-slate-200 dark:border-white/5 pt-4">
            <h5 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">Default Seeded Credentials:</h5>
            <div className="grid grid-cols-1 gap-1 text-[10px] text-slate-500 dark:text-slate-400">
              <p>🔑 <span className="font-bold text-purple-650 dark:text-purple-400">Owner</span> (Full Access): <span className="font-semibold select-all">owner</span> / <span className="font-semibold select-all">owner123</span></p>
              <p>🔑 <span className="font-bold text-blue-650 dark:text-blue-400">Manager</span> (No Ledger): <span className="font-semibold select-all">manager</span> / <span className="font-semibold select-all">manager123</span></p>
              <p>🔑 <span className="font-bold text-amber-650 dark:text-amber-400">Cook</span> (Queue Only): <span className="font-semibold select-all">cook</span> / <span className="font-semibold select-all">cook123</span></p>
            </div>
          </div>
        </motion.div>

        {/* Floating ThemeToggle in login gate */}
        <div className="absolute right-6 top-6">
          <ThemeToggle />
        </div>
      </div>
    );
  }

  // RENDER MAIN ADMIN DASHBOARD CONSOLE (IF AUTHENTICATED)
  return (
    <div className="min-h-screen bg-[#fcf9f5] dark:bg-[#040814] text-slate-800 dark:text-white flex transition-colors duration-500">
      
      {/* Sidebar Component with Role access limitations */}
      <AdminSidebar 
        activeTab={activeTab} 
        onSelect={setActiveTab} 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        onLogout={handleLogout}
        role={currentUser?.role}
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
              <h1 className="text-xl font-bold tracking-tight font-sora mt-0.5 text-slate-800 dark:text-white">Home Kitchen Console</h1>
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
                {currentUser?.username.substring(0, 2).toUpperCase()}
              </div>
              <div className="text-left leading-tight hidden sm:block">
                <p className="text-xs font-bold text-slate-800 dark:text-white">{currentUser?.username}</p>
                <p className="text-[9px] text-slate-400 dark:text-slate-550 uppercase tracking-wider font-extrabold">{currentUser?.role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Panels */}
        <main className="flex-1 p-6 md:p-8 space-y-8 max-w-7xl w-full mx-auto">
          
          <AnimatePresence mode="wait">
            
            {/* PANEL: DASHBOARD (Owner & Manager only) */}
            {activeTab === 'dashboard' && currentUser?.role !== 'Cook' && (
              <motion.div
                key="dashboard"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="space-y-8"
              >
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white font-sora">Administrative Console 👋</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Logged in as: <span className="font-semibold">{currentUser?.username} ({currentUser?.role})</span>. Review live active preparations queue and catalog metrics.</p>
                </div>

                <DashboardCards stats={stats} />

                {/* Dashboard Secondary Grid */}
                <div className="grid gap-6 lg:grid-cols-3">
                  
                  {/* Live order queue mini widget */}
                  <div className="lg:col-span-2 rounded-[32px] border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-4 mb-4">
                      <div>
                        <h4 className="text-lg font-bold font-sora text-slate-800 dark:text-white">Active Queue Preview</h4>
                        <p className="text-xs text-slate-500">Live order items currently in preparation.</p>
                      </div>
                      <button 
                        onClick={() => setActiveTab('orders')}
                        className="text-xs font-bold text-cafe-600 dark:text-cafe-500 hover:text-cafe-500 dark:hover:text-cafe-400 flex items-center gap-1 transition"
                      >
                        View Full Queue <Compass size={14} />
                      </button>
                    </div>

                    <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                      {orders.filter(o => o.status?.toUpperCase() !== 'DELIVERED').slice(0, 4).map((order) => (
                        <div key={order.id} className="flex items-center justify-between rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 p-4 hover:border-slate-300 dark:hover:border-slate-800 transition">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-cafe-600 dark:text-cafe-500">#{order.id}</span>
                              <p className="text-sm font-bold text-slate-800 dark:text-white">{order.customerName}</p>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-1">
                              {order.items?.map(it => `${it.foodName} (${it.quantity}x)`).join(', ')}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="inline-block rounded-full bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20 px-3 py-1 text-[10px] font-bold">
                              {order.status || 'PENDING'}
                            </span>
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-1">₹{order.totalPrice}</p>
                          </div>
                        </div>
                      ))}
                      {orders.filter(o => o.status?.toUpperCase() !== 'DELIVERED').length === 0 && (
                        <div className="text-center py-12">
                          <p className="text-sm text-slate-450 dark:text-slate-500">All caught up! No active preparation queue orders.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Cafe summary metrics */}
                  <div className="rounded-[32px] border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl flex flex-col justify-between">
                    <div>
                      <h4 className="text-lg font-bold font-sora text-slate-800 dark:text-white font-sora">Platform Overview</h4>
                      <p className="text-xs text-slate-500">Total metrics currently loaded from database.</p>
                    </div>

                    <div className="space-y-4 my-6">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500 dark:text-slate-400">Menu Dish Catalog:</span>
                        <span className="font-bold text-slate-800 dark:text-white">{foodsCount} Items</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400 dark:text-slate-400">Total Checkouts:</span>
                        <span className="font-bold text-slate-800 dark:text-white">{stats.totalCount} orders</span>
                      </div>
                      {currentUser?.role === 'Owner' ? (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400 dark:text-slate-400">Settled Payments:</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{stats.revenue}</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400 dark:text-slate-400">Privilege:</span>
                          <span className="font-bold text-blue-500 dark:text-blue-400 uppercase tracking-widest text-[10px]">Manager</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400 dark:text-slate-400">Ledger Status:</span>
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
            {activeTab === 'history' && currentUser?.role !== 'Cook' && (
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
            {activeTab === 'menu' && currentUser?.role !== 'Cook' && (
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
            {activeTab === 'payments' && currentUser?.role === 'Owner' && (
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
            {activeTab === 'analytics' && currentUser?.role === 'Owner' && (
              <motion.div
                key="analytics"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="space-y-8"
              >
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sora">Consolidated Analytics</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Review aggregated charts, customer checkouts and conversion rates.</p>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Average prep time</p>
                    <h3 className="mt-2 text-3xl font-extrabold text-slate-800 dark:text-white">12 mins</h3>
                    <p className="mt-2 text-[10px] text-emerald-500 dark:text-emerald-400 flex items-center gap-1">
                      <TrendingUp size={12} /> -2 mins faster than yesterday
                    </p>
                  </div>

                  <div className="rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Visitor-to-Order Rate</p>
                    <h3 className="mt-2 text-3xl font-extrabold text-slate-800 dark:text-white">42.8%</h3>
                    <p className="mt-2 text-[10px] text-blue-500 dark:text-blue-400">Extremely high conversion</p>
                  </div>

                  <div className="rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Customer Rating</p>
                    <h3 className="mt-2 text-3xl font-extrabold text-slate-800 dark:text-white">4.9 / 5.0</h3>
                    <p className="mt-2 text-[10px] text-amber-500 dark:text-amber-400">Based on recent customer feedback</p>
                  </div>
                </div>

                <div className="rounded-[32px] border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-8 shadow-sm dark:shadow-xl backdrop-blur-xl space-y-6">
                  <div>
                    <h4 className="text-lg font-bold font-sora text-slate-800 dark:text-white font-sora">Popular Dishes Leaderboard</h4>
                    <p className="text-xs text-slate-500">Dishes ordered most by customers.</p>
                  </div>

                  <div className="space-y-4">
                    {[
                      { name: 'Veg Schezwan Roll', category: 'Rolls', percentage: 85, count: 142 },
                      { name: 'Cold Coffee Thick Shake', category: 'Beverages', percentage: 72, count: 120 },
                      { name: 'Masala French Fries', category: 'Snacks', percentage: 55, count: 92 },
                      { name: 'Paneer Butter Masala Meal', category: 'Meals', percentage: 40, count: 68 },
                    ].map((dish, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-semibold text-slate-750 dark:text-slate-200">{dish.name} <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">({dish.category})</span></span>
                          <span className="font-mono text-slate-500 dark:text-slate-400">{dish.count} orders</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-white/[0.03] rounded-full h-2">
                          <div className="bg-gradient-to-r from-cafe-600 to-cafe-400 h-2 rounded-full shadow-[0_0_12px_rgba(234,154,87,0.2)]" style={{ width: `${dish.percentage}%` }} />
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
