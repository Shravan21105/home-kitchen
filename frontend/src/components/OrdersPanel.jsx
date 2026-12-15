import { useCallback, useEffect, useRef, useState } from "react";

import { motion, AnimatePresence } from "framer-motion";

import { fetchOrders, updateOrderStatus } from "../services/api";

import {
  ShoppingBag,
  RefreshCw,
  User,
  Phone,
  Calendar,
} from "lucide-react";

import toast from "react-hot-toast";

// =========================================
// STATUS OPTIONS
// =========================================
const STATUS_OPTIONS = [
  "PENDING",

  "ACCEPTED",

  "PREPARING",

  "READY",

  "OUT_FOR_DELIVERY",

  "DELIVERED",

  "CANCELLED",
];

// =========================================
// STATUS COLORS
// =========================================

const STATUS_STYLING = {
  PENDING: {
    bg: "bg-amber-500/10 text-amber-500 dark:text-amber-400 border-amber-500/20",
    dot: "bg-amber-500 dark:bg-amber-400",
  },

  ACCEPTED: {
    bg: "bg-purple-500/10 text-purple-500 dark:text-purple-400 border-purple-500/20",
    dot: "bg-purple-500 dark:bg-purple-400",
  },

  PREPARING: {
    bg: "bg-orange-500/10 text-orange-500 dark:text-orange-400 border-orange-500/20",
    dot: "bg-orange-500 dark:bg-orange-400",
  },

  READY: {
    bg: "bg-blue-500/10 text-blue-500 dark:text-blue-400 border-blue-500/20",
    dot: "bg-blue-500 dark:bg-blue-400",
  },

  OUT_FOR_DELIVERY: {
    bg: "bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 border-cyan-500/20",
    dot: "bg-cyan-500 dark:bg-cyan-400",
  },

  DELIVERED: {
    bg: "bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border-emerald-500/20",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },

  CANCELLED: {
    bg: "bg-red-500/10 text-red-500 dark:text-red-400 border-red-500/20",
    dot: "bg-red-500 dark:bg-red-400",
  },
};
// =========================================
// COMPONENT
// =========================================

export default function OrdersPanel({ onOrdersUpdate }) {
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [updatingId, setUpdatingId] = useState(null);

  const onOrdersUpdateRef = useRef(onOrdersUpdate);

  useEffect(() => {
    onOrdersUpdateRef.current = onOrdersUpdate;
  }, [onOrdersUpdate]);

  // =========================================
  // FETCH ORDERS
  // =========================================

  const loadOrders = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }

    try {
      const response = await fetchOrders();

      const sortedOrders = (response.data || []).sort((a, b) => b.id - a.id);

      setOrders(sortedOrders);

      if (onOrdersUpdateRef.current) {
        onOrdersUpdateRef.current(sortedOrders);
      }
    } catch (error) {
      console.error("Order fetch error:", error);

      toast.error("Failed to sync orders");
    } finally {
      setLoading(false);
    }
  }, []);

  // =========================================
  // AUTO REFRESH
  // =========================================

  useEffect(() => {
    let cancelled = false;

    const syncOrders = async () => {
      try {
        const response = await fetchOrders();
        const sortedOrders = (response.data || []).sort((a, b) => b.id - a.id);
        if (!cancelled) {
          setOrders(sortedOrders);
          if (onOrdersUpdateRef.current) {
            onOrdersUpdateRef.current(sortedOrders);
          }
        }
      } catch (error) {
        console.error("Order fetch error:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    syncOrders();

    // POLLING EVERY 5 SECONDS
    const interval = setInterval(syncOrders, 5000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  // =========================================
  // UPDATE ORDER STATUS
  // =========================================

  const handleStatusChange = async (order, newStatus) => {
    setUpdatingId(order.id);

    try {
      const payload = {
        status: newStatus,
      };

      await updateOrderStatus(order.id, payload);

      toast.success(`Order #${order.id} updated to ${newStatus}`);

      // REFRESH
      await loadOrders(true);
    } catch (error) {
      console.error("Status update error:", error);

      toast.error("Failed to update order");
    } finally {
      setUpdatingId(null);
    }
  };

  // =========================================
  // FORMAT DATE
  // =========================================

  const formatDate = (dateString) => {
    if (!dateString) {
      return "Just now";
    }

    try {
      const date = new Date(dateString);

      return (
          date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          }) +
          " • " +
          date.toLocaleDateString("en-IN")
      );
    } catch {
      return dateString;
    }
  };

  // =========================================
  // UI
  // =========================================

  return (
      <div className="space-y-6">
        {/* HEADER */}

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sora">
              Live Restaurant Orders
            </h2>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Monitor customer orders and manage workflow in real-time.
            </p>
          </div>

          {/* REFRESH BUTTON */}

          <button
              onClick={() => loadOrders()}
              className="flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 shadow-sm dark:shadow-md hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-white transition"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh Orders
          </button>
        </div>

        {/* LOADING */}

        {loading ? (
            <div className="grid gap-6 md:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                  <div
                      key={n}
                      className="animate-pulse rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/40 p-6 h-64"
                  />
              ))}
            </div>
        ) : orders.length === 0 ? (
            // EMPTY STATE

            <motion.div
                initial={{
                  opacity: 0,
                  y: 10,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                className="rounded-[32px] border border-dashed border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0d121f]/20 p-16 text-center shadow-sm"
            >
              <ShoppingBag className="mx-auto h-16 w-16 text-slate-400 dark:text-slate-700 mb-4" />

              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                No active orders
              </h3>

              <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Incoming customer orders will appear here automatically.
              </p>
            </motion.div>
        ) : (
            // ORDER GRID

            <div className="grid gap-6 md:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {orders.map((order) => {
                  const statusStyle =
                      STATUS_STYLING[order.status?.toUpperCase()] ||
                      STATUS_STYLING.PENDING;

                  return (
                      <motion.div
                          key={order.id}
                          layout
                          initial={{
                            opacity: 0,
                            scale: 0.95,
                          }}
                          animate={{
                            opacity: 1,
                            scale: 1,
                          }}
                          exit={{
                            opacity: 0,
                            scale: 0.95,
                          }}
                          transition={{
                            type: "spring",
                            stiffness: 200,
                            damping: 20,
                          }}
                          className="relative overflow-hidden rounded-[32px] border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl transition hover:border-slate-300 dark:hover:border-slate-800"
                      >
                        {/* TOP SECTION */}

                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-cafe-600 dark:text-cafe-500">
                          Order #{order.id}
                        </span>

                              {/* STATUS BADGE */}

                              <div
                                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle.bg}`}
                              >
                          <span
                              className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                          />

                                {order.status || "PENDING"}
                              </div>
                            </div>

                            {/* CUSTOMER DETAILS */}

                            <div className="mt-4 space-y-2">
                              <p className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                <User size={14} className="text-slate-400" />

                                <span className="font-semibold text-slate-800 dark:text-white">
                            {order.customerName}
                          </span>
                              </p>

                              <p className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                <Phone size={14} className="text-slate-400" />

                                <span className="font-mono">{order.contact}</span>
                              </p>

                              <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                <Calendar size={14} />

                                {formatDate(order.createdAt)}
                              </p>
                            </div>
                          </div>

                          {/* PRICE */}

                          <div className="text-right">
                            <p className="text-xs text-slate-400">Total Amount</p>

                            <p className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-300">
                              ₹{(order.totalPrice || 0).toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>

                        {/* ORDER ITEMS */}

                        <div className="mt-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 p-4 space-y-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-white/5 pb-2">
                            Items Ordered
                          </p>

                          <div className="divide-y divide-slate-200 dark:divide-white/5 max-h-28 overflow-y-auto pr-1">
                            {order.items &&
                                order.items.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="flex justify-between py-2 text-sm"
                                    >
                            <span className="text-slate-700 dark:text-slate-200">
                              {item.foodName}

                              <span className="text-slate-400 dark:text-slate-500 font-medium">
                                {" "}
                                ×{item.quantity}
                              </span>
                            </span>

                                      <span className="text-slate-500 dark:text-slate-400 font-mono">
                              ₹
                                        {(
                                            (item.price || 0) * item.quantity
                                        ).toLocaleString("en-IN")}
                            </span>
                                    </div>
                                ))}
                          </div>
                        </div>

                        {/* WORKFLOW PROGRESS */}

                        <div className="mt-6">
                          <div className="flex items-center justify-between gap-2">
                            {[
                              "PENDING",
                              "ACCEPTED",
                              "PREPARING",
                              "READY",
                              "OUT_FOR_DELIVERY",
                              "DELIVERED",
                            ].map((step, idx) => {
                              const normalizedStatus = order.status?.toUpperCase();
                              const isCancelled = normalizedStatus === "CANCELLED";
                              const currentIndex = isCancelled
                                  ? -1
                                  : STATUS_OPTIONS.indexOf(normalizedStatus);

                              const stepIndex = STATUS_OPTIONS.indexOf(step);

                              const active = !isCancelled && stepIndex <= currentIndex;

                              return (
                                  <div key={step} className="flex flex-1 items-center">
                                    <div
                                        className={`h-3 w-3 rounded-full transition-all duration-300

            ${
                                            active
                                                ? "bg-cafe-500 shadow-[0_0_12px_rgba(234,154,87,0.5)]"
                                                : "bg-slate-300 dark:bg-slate-700"
                                        }
            `}
                                    />

                                    {idx !== 5 && (
                                        <div
                                            className={`h-1 flex-1

                ${active ? "bg-cafe-500" : "bg-slate-200 dark:bg-slate-800"}
                `}
                                        />
                                    )}
                                  </div>
                              );
                            })}
                          </div>

                          <div className="mt-2 flex justify-between text-[9px] font-bold uppercase tracking-wider text-slate-400">
                            <span>Pending</span>

                            <span>Accepted</span>

                            <span>Preparing</span>

                            <span>Ready</span>

                            <span>Delivery</span>

                            <span>Done</span>
                          </div>
                        </div>

                        {/* ACTIONS */}

                        <div className="mt-6 flex items-center justify-between border-t border-slate-200 dark:border-white/5 pt-4">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Update Order Status
                    </span>

                          <select
                              disabled={updatingId === order.id}
                              value={order.status?.toUpperCase() || "PENDING"}
                              onChange={(e) =>
                                  handleStatusChange(order, e.target.value)
                              }
                              className="rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0d121f] px-4 py-2 text-xs font-semibold text-slate-800 dark:text-white shadow-md outline-none cursor-pointer focus:border-cafe-500 disabled:opacity-50"
                          >
                            {STATUS_OPTIONS.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                            ))}
                          </select>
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
