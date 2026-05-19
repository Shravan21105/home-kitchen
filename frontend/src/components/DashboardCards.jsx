import { motion } from 'framer-motion';
import { ShoppingBag, IndianRupee, Clock, CheckCircle } from 'lucide-react';

export default function DashboardCards({ stats }) {
  const cardData = [
    {
      title: "Today's Revenue",
      value: `₹${stats.revenue.toLocaleString('en-IN')}`,
      change: "+12.5% vs yesterday",
      icon: IndianRupee,
      color: "from-emerald-500 to-teal-600",
      shadow: "shadow-emerald-500/10",
    },
    {
      title: "Total Orders",
      value: stats.totalCount,
      change: "+8% this week",
      icon: ShoppingBag,
      color: "from-blue-500 to-indigo-600",
      shadow: "shadow-blue-500/10",
    },
    {
      title: "Pending Orders",
      value: stats.pendingCount,
      change: "Active in queue",
      icon: Clock,
      color: "from-amber-500 to-orange-600",
      shadow: "shadow-amber-500/10",
    },
    {
      title: "Delivered Orders",
      value: stats.deliveredCount,
      change: "Completed successfully",
      icon: CheckCircle,
      color: "from-violet-500 to-purple-600",
      shadow: "shadow-violet-500/10",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
    >
      {cardData.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={idx}
            variants={itemVariants}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
            className={`relative overflow-hidden rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-md dark:shadow-xl ${card.shadow} backdrop-blur-xl`}
          >
            {/* Background Glow */}
            <div className={`absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br ${card.color} opacity-10 blur-2xl`} />

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.title}</span>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.color} text-white shadow-lg`}>
                <Icon size={22} />
              </div>
            </div>

            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-white">{card.value}</h3>
              <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-cafe-500 animate-pulse" />
                {card.change}
              </p>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
