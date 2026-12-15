import { useEffect, useState } from 'react';

import { motion } from 'framer-motion';

import axios from 'axios';

import {

    Clock,
    ChefHat,
    PackageCheck,
    CheckCircle2,
    ShoppingBag,

} from 'lucide-react';

import {

    useOrders

} from '../context/OrderContext';

// =========================================
// STATUS CONFIG
// =========================================

const STATUS_CONFIG = {

    PENDING: {

        icon: Clock,

        color:
            'text-amber-500',

        bg:
            'bg-amber-500/10 border-amber-500/20',

        label:
            'Order Received',
    },

    ACCEPTED: {

        icon: ShoppingBag,

        color:
            'text-purple-500',

        bg:
            'bg-purple-500/10 border-purple-500/20',

        label:
            'Order Accepted',
    },

    PREPARING: {

        icon: ChefHat,

        color:
            'text-orange-500',

        bg:
            'bg-orange-500/10 border-orange-500/20',

        label:
            'Preparing Your Food',
    },

    READY: {

        icon: PackageCheck,

        color:
            'text-blue-500',

        bg:
            'bg-blue-500/10 border-blue-500/20',

        label:
            'Ready for Pickup',
    },

    OUT_FOR_DELIVERY: {

        icon: PackageCheck,

        color:
            'text-cyan-500',

        bg:
            'bg-cyan-500/10 border-cyan-500/20',

        label:
            'Out For Delivery',
    },

    DELIVERED: {

        icon: CheckCircle2,

        color:
            'text-emerald-500',

        bg:
            'bg-emerald-500/10 border-emerald-500/20',

        label:
            'Delivered Successfully',
    },

    CANCELLED: {

        icon: Clock,

        color:
            'text-red-500',

        bg:
            'bg-red-500/10 border-red-500/20',

        label:
            'Order Cancelled',
    },
};


const STATUS_ORDER = [

    'PENDING',

    'ACCEPTED',

    'PREPARING',

    'READY',

    'OUT_FOR_DELIVERY',

    'DELIVERED',
    ];

// =========================================
// COMPONENT
// =========================================

export default function OrderTracker() {

    const {

        currentOrderId,
        clearCurrentOrder,

    } = useOrders();

    const [order, setOrder] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    // =========================================
    // POLLING
    // =========================================

    useEffect(() => {
        if (!currentOrderId) {
            return;
        }

        let cancelled = false;

        const fetchCurrentOrder = async () => {
            try {
                const response = await axios.get(
                    `http://localhost:8080/orders/${currentOrderId}`
                );
                if (!cancelled) {
                    setOrder(response.data);
                }
            } catch (error) {
                console.error('Tracker error:', error);
                if (!cancelled && error?.response?.status === 404) {
                    clearCurrentOrder();
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchCurrentOrder();

        const interval = setInterval(fetchCurrentOrder, 5000);

        return () => {
            cancelled = true;
            clearInterval(interval);
        };
    }, [currentOrderId, clearCurrentOrder]);

    // =========================================
    // NO ORDER
    // =========================================

    if (!currentOrderId) {

        return null;
    }

    // =========================================
    // LOADING
    // =========================================

    if (loading || !order) {

        return (

            <div className="mt-10 rounded-[32px] border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d121f]/60 p-8 shadow-sm dark:shadow-xl animate-pulse">

                <div className="h-8 w-48 rounded-xl bg-slate-200 dark:bg-slate-800" />

                <div className="mt-6 space-y-4">

                    {[1, 2, 3, 4].map((n) => (

                        <div
                            key={n}
                            className="h-16 rounded-2xl bg-slate-200 dark:bg-slate-800"
                        />

                    ))}
                </div>
            </div>
        );
    }

    // =========================================
    // CURRENT STATUS
    // =========================================

    const currentStatus =
        order.status?.toUpperCase()
        || 'PENDING';

    const currentIndex =
        STATUS_ORDER.indexOf(
            currentStatus
        );

    // =========================================
    // UI
    // =========================================

    return (

        <motion.div

            initial={{
                opacity: 0,
                y: 20
            }}

            animate={{
                opacity: 1,
                y: 0
            }}

            className="mt-10 rounded-[32px] border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d121f]/60 p-8 shadow-sm dark:shadow-2xl backdrop-blur-xl"
        >

            {/* HEADER */}

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                <div>

                    <div className="flex items-center gap-3">

                        <ShoppingBag
                            className="text-cafe-500"
                        />

                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">

                            Track Your Order

                        </h2>
                    </div>

                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">

                        Order ID:
                        {' '}

                        <span className="font-bold text-cafe-500">

                            #{order.id}

                        </span>
                    </p>
                </div>

                {/* TOTAL */}

                <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-5 py-3">

                    <p className="text-xs text-emerald-500 font-medium">

                        Total Amount

                    </p>

                    <p className="text-2xl font-black text-emerald-500">

                        ₹{
                            (
                                order.totalPrice || 0
                            ).toLocaleString(
                                'en-IN'
                            )
                        }

                    </p>
                </div>
            </div>

            {/* TIMELINE */}

            {currentStatus === 'CANCELLED' ? (
                <div className="mt-10 flex items-center gap-4 rounded-2xl border p-5 bg-red-500/10 border-red-500/20">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/20">
                        <Clock className="h-7 w-7 text-red-500" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                            {STATUS_CONFIG.CANCELLED.label}
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            CANCELLED
                        </p>
                    </div>
                </div>
            ) : (
            <div className="mt-10 space-y-6">

                {

                    STATUS_ORDER.map((status, index) => {

                        const config =
                            STATUS_CONFIG[status];

                        const Icon =
                            config.icon;

                        const isCompleted =
                            index <= currentIndex;

                        return (

                            <motion.div

                                key={status}

                                initial={{
                                    opacity: 0,
                                    x: -20
                                }}

                                animate={{
                                    opacity: 1,
                                    x: 0
                                }}

                                transition={{
                                    delay:
                                        index * 0.1
                                }}

                                className={`flex items-center gap-4 rounded-2xl border p-5 transition-all duration-500

                ${isCompleted

                                        ? config.bg

                                        : 'border-slate-200 dark:border-white/10 opacity-50'
                                    }
                `}
                            >

                                {/* ICON */}

                                <div

                                    className={`flex h-14 w-14 items-center justify-center rounded-2xl

                  ${isCompleted

                                            ? config.bg

                                            : 'bg-slate-100 dark:bg-slate-800'
                                        }
                  `}
                                >

                                    <Icon

                                        className={`h-7 w-7

                    ${isCompleted

                                                ? config.color

                                                : 'text-slate-400'
                                            }
                    `}
                                    />
                                </div>

                                {/* TEXT */}

                                <div>

                                    <h3

                                        className={`text-lg font-bold

                    ${isCompleted

                                                ? 'text-slate-800 dark:text-white'

                                                : 'text-slate-400'
                                            }
                    `}
                                    >

                                        {config.label}

                                    </h3>

                                    <p className="text-sm text-slate-500 dark:text-slate-400">

                                        {
                                            status
                                        }

                                    </p>
                                </div>
                            </motion.div>
                        );
                    })
                }
            </div>
            )}

            {/* ITEMS */}

            <div className="mt-10 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] p-6">

                <h3 className="text-lg font-bold text-slate-800 dark:text-white">

                    Ordered Items

                </h3>

                <div className="mt-5 space-y-3">

                    {

                        order.items?.map(
                            (item, idx) => (

                                <div

                                    key={idx}

                                    className="flex items-center justify-between rounded-2xl bg-white dark:bg-[#111827]/60 px-4 py-3 border border-slate-200 dark:border-white/5"
                                >

                                    <div>

                                        <p className="font-semibold text-slate-800 dark:text-white">

                                            {item.foodName}

                                        </p>

                                        <p className="text-sm text-slate-500">

                                            Qty:
                                            {' '}
                                            {item.quantity}

                                        </p>
                                    </div>

                                    <p className="font-bold text-cafe-500">

                                        ₹{
                                            (
                                                item.price
                                                *
                                                item.quantity
                                            ).toLocaleString(
                                                'en-IN'
                                            )
                                        }

                                    </p>
                                </div>
                            )
                        )
                    }
                </div>
            </div>

            {/* CLEAR BUTTON */}

            {

                (currentStatus === 'DELIVERED' || currentStatus === 'CANCELLED')
                && (

                    <div className="mt-8 text-center">

                        <button

                            onClick={
                                clearCurrentOrder
                            }

                            className="rounded-full bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-lg hover:scale-105 transition"
                        >

                            Clear Order Tracking

                        </button>
                    </div>
                )
            }
        </motion.div>
    );
}