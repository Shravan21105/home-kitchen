import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchOrders, deleteOrder } from '../services/api';
import { Archive, Search, Trash2, Calendar, Phone, User, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_STYLING = {
  PENDING: {
    bg: 'bg-amber-500/10 text-amber-500 dark:text-amber-400 border-amber-500/20',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  ACCEPTED: {
    bg: 'bg-purple-500/10 text-purple-500 dark:text-purple-400 border-purple-500/20',
    dot: 'bg-purple-500 dark:bg-purple-400',
  },
  PREPARING: {
    bg: 'bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border-indigo-500/20',
    dot: 'bg-indigo-500 dark:bg-indigo-400',
  },
  READY: {
    bg: 'bg-blue-500/10 text-blue-500 dark:text-blue-400 border-blue-500/20',
    dot: 'bg-blue-500 dark:bg-blue-400',
  },
  OUT_FOR_DELIVERY: {
    bg: 'bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 border-cyan-500/20',
    dot: 'bg-cyan-500 dark:bg-cyan-400',
  },
  DELIVERED: {
    bg: 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border-emerald-500/20',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
  },
  CANCELLED: {
    bg: 'bg-red-500/10 text-red-500 dark:text-red-400 border-red-500/20',
    dot: 'bg-red-500 dark:bg-red-400',
  },
};

export default function HistoryPanel() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [deletingId, setDeletingId] = useState(null);

  const loadOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const response = await fetchOrders();
      const sorted = (response.data || []).sort((a, b) => b.id - a.id);
      setOrders(sorted);
    } catch (err) {
      console.error('Error fetching orders:', err);
      toast.error('Failed to sync history from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const initOrders = async () => {
      try {
        const response = await fetchOrders();
        const sorted = (response.data || []).sort((a, b) => b.id - a.id);
        if (!cancelled) {
          setOrders(sorted);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
        if (!cancelled) {
          toast.error('Failed to sync history from database.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    initOrders();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete Order #${id} permanently from database? This action is irreversible.`)) return;
    setDeletingId(id);
    try {
      await deleteOrder(id);
      toast.success(`Order #${id} deleted from database.`);
      await loadOrders(true);
    } catch (err) {
      console.error('Error deleting order:', err);
      toast.error('Failed to delete order.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = 
      order.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.contact?.includes(searchQuery);

    const matchesStatus = 
      filterStatus === 'ALL' || 
      order.status?.toUpperCase() === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown Date';
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' - ' + date.toLocaleDateString('en-IN');
    } catch {
      return dateString;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sora">Permanent Order Ledger</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Review all current and past order histories securely stored in your database.</p>
        </div>
        <button
          onClick={() => loadOrders()}
          className="flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-white transition"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh Ledger
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between p-4 rounded-3xl bg-white dark:bg-[#0d121f]/40 border border-slate-200 dark:border-white/5 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by customer name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070b13] py-2.5 pl-11 pr-4 text-sm text-slate-800 dark:text-white outline-none focus:ring-1 focus:ring-cafe-500 focus:border-cafe-500 placeholder-slate-400"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['ALL', 'PENDING', 'PREPARING', 'READY', 'DELIVERED'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                filterStatus === status
                  ? 'bg-cafe-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="animate-pulse rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/40 p-6 h-40" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-[32px] border border-dashed border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d121f]/10 p-16 text-center shadow-sm">
          <Archive className="mx-auto h-16 w-16 text-slate-300 dark:text-slate-700 mb-4" />
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">No historical records found</h3>
          <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-sm mx-auto">There are no orders matching your search or filters currently stored in the database.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredOrders.map((order) => {
              const statusStyle = STATUS_STYLING[order.status?.toUpperCase()] || STATUS_STYLING.PENDING;
              return (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                  className="rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl transition hover:border-slate-300 dark:hover:border-slate-800"
                >
                  <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                    
                    {/* Customer & Timestamp info */}
                    <div className="flex-1 min-w-[200px] space-y-2">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-sm font-bold text-cafe-600 dark:text-cafe-500">Order #{order.id}</span>
                        <div className={`flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[10px] font-bold ${statusStyle.bg}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                          {order.status || 'PENDING'}
                        </div>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                        <p className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                          <User size={14} className="text-slate-400 dark:text-slate-500" />
                          <span className="font-semibold text-slate-800 dark:text-white">{order.customerName}</span>
                        </p>
                        <p className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                          <Phone size={14} className="text-slate-400 dark:text-slate-500" />
                          <span className="font-mono text-xs">{order.contact}</span>
                        </p>
                      </div>
                      <p className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                        <Calendar size={12} className="text-slate-400" />
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    {/* Order items listing */}
                    <div className="flex-1 max-w-lg rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 p-4">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-white/5 pb-1 mb-2">Items detail</p>
                      <div className="space-y-1.5 max-h-20 overflow-y-auto">
                        {order.items && order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                            <span>{item.foodName} <span className="text-slate-400 font-medium">×{item.quantity}</span></span>
                            <span className="font-mono text-[10px]">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Pricing details and Delete button */}
                    <div className="flex flex-row md:flex-col items-center justify-between md:justify-center md:items-end gap-4 min-w-[120px]">
                      <div className="text-left md:text-right">
                        <p className="text-[10px] text-slate-400">Total Price</p>
                        <p className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500 dark:from-emerald-400 dark:to-teal-300">
                          ₹{(order.totalPrice || 0).toLocaleString('en-IN')}
                        </p>
                      </div>

                      <button
                        onClick={() => handleDelete(order.id)}
                        disabled={deletingId === order.id}
                        className="flex items-center gap-1.5 rounded-full border border-red-200 dark:border-red-500/10 bg-red-50 dark:bg-red-500/5 px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-500 hover:text-white transition disabled:opacity-50"
                      >
                        <Trash2 size={13} />
                        Delete Record
                      </button>
                    </div>

                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
