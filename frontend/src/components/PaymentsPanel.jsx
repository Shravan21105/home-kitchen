import { motion } from 'framer-motion';
import { IndianRupee, TrendingUp, CreditCard, Clock, Activity, ShieldCheck } from 'lucide-react';

export default function PaymentsPanel({ orders }) {
  // Compute numbers based on actual synced orders
  const totalRevenue = orders.reduce((sum, order) => {
    if (order.status?.toUpperCase() === 'DELIVERED') {
      return sum + (order.totalPrice || 0);
    }
    return sum;
  }, 0);

  const activeOrdersCount = orders.filter(o => o.status?.toUpperCase() !== 'DELIVERED').length;
  const averageOrderValue = orders.length > 0 
    ? Math.round(orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0) / orders.length) 
    : 0;

  const mockPayments = [
    { id: 'TXN-90231', customer: 'Shravan Kumar', method: 'UPI (GPay)', amount: 280, time: '10 mins ago', status: 'SUCCESS' },
    { id: 'TXN-90230', customer: 'Aditi Sharma', method: 'Card (Visa)', amount: 640, time: '24 mins ago', status: 'SUCCESS' },
    { id: 'TXN-90229', customer: 'Rajesh Patel', method: 'UPI (PhonePe)', amount: 150, time: '45 mins ago', status: 'SUCCESS' },
    { id: 'TXN-90228', customer: 'Sneha Reddy', method: 'Net Banking', amount: 920, time: '1 hour ago', status: 'SUCCESS' },
    { id: 'TXN-90227', customer: 'Vikram Singh', method: 'UPI (Paytm)', amount: 370, time: '2 hours ago', status: 'SUCCESS' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sora">Financial Analytics & Payments</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Review revenue metrics, average ticket size, and secure transaction history.</p>
      </div>

      {/* Analytics Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-550/10 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <IndianRupee size={22} />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Gross Settled Revenue</p>
          <h3 className="mt-2 text-3xl font-extrabold text-slate-800 dark:text-white">₹{totalRevenue.toLocaleString('en-IN')}</h3>
          <p className="mt-2 text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <TrendingUp size={12} /> +18.4% vs last week
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-550/10 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <Activity size={22} />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Avg. Order Value</p>
          <h3 className="mt-2 text-3xl font-extrabold text-slate-800 dark:text-white">₹{averageOrderValue}</h3>
          <p className="mt-2 text-[10px] text-slate-500 dark:text-slate-405">Based on all checkouts</p>
        </div>

        <div className="rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-550/10 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <Clock size={22} />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Settlements</p>
          <h3 className="mt-2 text-3xl font-extrabold text-slate-800 dark:text-white">{activeOrdersCount}</h3>
          <p className="mt-2 text-[10px] text-amber-600 dark:text-amber-400">Awaiting kitchen completion</p>
        </div>

        <div className="rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-550/10 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <CreditCard size={22} />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">UPI Success Rate</p>
          <h3 className="mt-2 text-3xl font-extrabold text-slate-800 dark:text-white">99.8%</h3>
          <p className="mt-2 text-[10px] text-blue-600 dark:text-blue-400 flex items-center gap-1">
            <ShieldCheck size={12} /> Secure Razorpay active
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Neon Chart Mockup */}
        <div className="lg:col-span-2 rounded-[32px] border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl flex flex-col justify-between">
          <div>
            <h4 className="text-lg font-bold text-slate-800 dark:text-white font-sora">Revenue Trend Chart</h4>
            <p className="text-xs text-slate-500">Hourly business performance overview.</p>
          </div>

          <div className="my-8 flex items-end justify-between gap-4 h-48 px-4">
            {[45, 60, 55, 75, 90, 80, 100, 110, 95, 120].map((height, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                <div className="relative w-full rounded-t-xl bg-gradient-to-t from-cafe-600 to-cafe-400 shadow-[0_0_20px_rgba(234,154,87,0.15)] transition group-hover:from-cafe-500 group-hover:to-cafe-300" style={{ height: `${height}%` }}>
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 rounded-lg bg-slate-900 border border-white/10 px-2 py-1 text-[10px] text-white opacity-0 group-hover:opacity-100 transition whitespace-nowrap shadow-xl">
                    ₹{height * 8}
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-600 font-bold uppercase">{9 + i}h</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 dark:border-white/5 pt-4 text-xs text-slate-550 dark:text-slate-400">
            <span>Peak hour: 15:00 PM</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-cafe-500 animate-pulse" /> Live transaction tracker</span>
          </div>
        </div>

        {/* Secure UPI Transactions */}
        <div className="rounded-[32px] border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl flex flex-col justify-between">
          <div>
            <h4 className="text-lg font-bold text-slate-800 dark:text-white font-sora">Recent Transactions</h4>
            <p className="text-xs text-slate-500">Verified gateway checkouts.</p>
          </div>

          <div className="mt-6 space-y-4 divide-y divide-slate-100 dark:divide-white/5 overflow-y-auto max-h-64 pr-1">
            {mockPayments.map((pay) => (
              <div key={pay.id} className="flex items-center justify-between pt-3 text-sm">
                <div>
                  <p className="font-bold text-slate-800 dark:text-white tracking-tight">{pay.customer}</p>
                  <p className="text-[10px] text-slate-500">{pay.method} • {pay.time}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold text-slate-850 dark:text-white">₹{pay.amount}</p>
                  <span className="inline-block text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/10 px-2 py-0.5 rounded-full mt-1">
                    {pay.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 dark:border-white/5 pt-4 mt-6 text-center">
            <button className="text-xs font-bold text-cafe-650 dark:text-cafe-500 hover:text-cafe-500 dark:hover:text-cafe-400 transition">
              View Ledger Export
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
