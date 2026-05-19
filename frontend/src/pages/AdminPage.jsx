import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Plus, Sparkles, Package, ShoppingCart, Clock3, CheckCircle2, Menu } from 'lucide-react';
import Navbar from '../components/Navbar';
import ThemeToggle from '../components/ThemeToggle';
import AdminSidebar from '../components/AdminSidebar';
import { fetchFoods, createFood, updateFood, removeFood } from '../services/api';
import { useOrders } from '../context/OrderContext';

const EMPTY_FORM = {
  name: '',
  price: '',
  category: '',
  description: '',
  available: true,
};

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('menu');
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { orders, orderCount, orderRevenue, setOrders } = useOrders();

  const loadFoods = async () => {
    setLoading(true);
    try {
      const response = await fetchFoods();
      setFoods(response.data || []);
    } catch (error) {
      console.error('Unable to load foods', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFoods();
  }, []);

  const categories = useMemo(
    () => ['All', ...new Set(foods.map((food) => food.category).filter(Boolean))],
    [foods]
  );

  const filteredFoods = useMemo(
    () =>
      foods.filter((food) => {
        const matchesCategory = categoryFilter === 'All' || food.category === categoryFilter;
        const matchesSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (food.description && food.description.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesCategory && matchesSearch;
      }),
    [foods, categoryFilter, searchQuery]
  );

  const totalItems = foods.length;
  const availableItems = foods.filter((food) => food.available).length;

  const handleEditStart = (food) => {
    setEditingId(food.id);
    setForm({
      name: food.name,
      price: food.price,
      category: food.category,
      description: food.description || '',
      available: food.available,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormSuccess('');
  };

  const handleSave = async () => {
    setFormError('');
    setFormSuccess('');

    if (!form.name.trim()) return setFormError('Name is required.');
    if (!form.category.trim()) return setFormError('Category is required.');
    if (form.price === '' || isNaN(form.price) || Number(form.price) < 0) return setFormError('Enter a valid price.');

    const payload = {
      ...form,
      price: Number(form.price),
      category: form.category.toLowerCase(),
    };

    try {
      if (editingId) {
        await updateFood(editingId, payload);
        setFormSuccess('Item updated successfully.');
      } else {
        await createFood(payload);
        setFormSuccess('New item added successfully.');
      }
      await loadFoods();
      cancelEdit();
      setTimeout(() => setFormSuccess(''), 3000);
    } catch (error) {
      setFormError('Unable to save item.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item from the menu?')) return;
    try {
      await removeFood(id);
      await loadFoods();
      setFormSuccess('Item deleted successfully.');
      setTimeout(() => setFormSuccess(''), 2500);
    } catch {
      setFormError('Delete failed.');
    }
  };

  const markDelivered = (orderId) => {
    setOrders((items) =>
      items.map((item) =>
        item.id === orderId ? { ...item, status: 'Delivered' } : item
      )
    );
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] dark:bg-slate-950 text-[var(--text-primary)] dark:text-white transition-colors duration-500">
      <Navbar cartCount={orderCount} onCartClick={() => setIsSidebarOpen(true)} />
      <AdminSidebar activeTab={activeTab} onSelect={setActiveTab} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="xl:pl-96">
        <div className="sticky top-20 z-30 border-b border-[var(--border-color)] dark:border-white/10 bg-[var(--bg-primary)] dark:bg-slate-950 px-4 py-6 shadow-sm backdrop-blur-md xl:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cafe-600 dark:text-cafe-300">Admin dashboard</p>
              <h1 className="mt-3 text-4xl font-bold tracking-tight">Home Kitchen control center</h1>
              <p className="mt-2 max-w-2xl text-[var(--text-secondary)]">Update the menu, manage orders, and deliver a premium restaurant experience.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-3xl bg-cafe-50 px-4 py-3 text-sm font-semibold text-cafe-700 shadow-sm">{orderCount} orders</div>
              <div className="rounded-3xl bg-cafe-50 px-4 py-3 text-sm font-semibold text-cafe-700 shadow-sm">?{orderRevenue}</div>
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-cafe-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cafe-700/20 hover:bg-cafe-500 xl:hidden"
              >
                <Menu size={18} /> Menu
              </button>
            </div>
          </div>
        </div>

        <section className="px-4 py-8 xl:px-8">
          <div className="grid gap-6 xl:grid-cols-4">
            <StatCard icon={<Package size={20} />} label="Total Items" value={`${totalItems}`} />
            <StatCard icon={<Sparkles size={20} />} label="Available" value={`${availableItems}`} />
            <StatCard icon={<ShoppingCart size={20} />} label="Order Volume" value={`${orderCount}`} />
            <StatCard icon={<Clock3 size={20} />} label="Revenue" value={`?${orderRevenue}`} />
          </div>

          <div className="mt-8 rounded-[32px] border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-xl shadow-black/5">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-[var(--text-secondary)]">Control panel</p>
                <h2 className="mt-3 text-3xl font-bold font-sora">{activeTab === 'menu' ? 'Menu Editor' : 'Order Center'}</h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('menu')}
                  className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                    activeTab === 'menu'
                      ? 'bg-cafe-600 text-white'
                      : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:bg-cafe-50'
                  }`}
                >
                  Menu Editor
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                    activeTab === 'orders'
                      ? 'bg-cafe-600 text-white'
                      : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:bg-cafe-50'
                  }`}
                >
                  Orders
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="rounded-3xl bg-cafe-50 px-4 py-3 text-sm text-cafe-700 shadow-sm">Latest sync complete</div>
              <div className="relative w-full sm:max-w-sm">
                <Search size={18} className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search your menu"
                  className="w-full rounded-full border border-[var(--border-color)] bg-[var(--bg-primary)] py-3 pl-12 pr-4 text-sm text-[var(--text-primary)] outline-none focus:border-cafe-500 focus:ring-2 focus:ring-cafe-200"
                />
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'menu' ? (
              <motion.section
                key="menu-editor"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-8"
              >
                <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                  <div className="space-y-6">
                    <div className="rounded-[32px] border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-xl shadow-black/5">
                      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h3 className="text-xl font-semibold">Food catalog</h3>
                          <p className="mt-2 text-sm text-[var(--text-secondary)]">Review every menu item, then edit or delete with a single click.</p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          {categories.slice(0, 6).map((category) => (
                            <button
                              key={category}
                              type="button"
                              onClick={() => setCategoryFilter(category)}
                              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                                categoryFilter === category
                                  ? 'bg-cafe-600 text-white'
                                  : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:bg-cafe-50'
                              }`}
                            >
                              {category}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid gap-4">
                        {loading ? (
                          <div className="rounded-[28px] border border-[var(--border-color)] bg-[var(--bg-primary)] p-10 text-center text-[var(--text-secondary)]">Loading menu items...</div>
                        ) : filteredFoods.length === 0 ? (
                          <div className="rounded-[28px] border border-[var(--border-color)] bg-[var(--bg-primary)] p-10 text-center text-[var(--text-secondary)]">No items match your search.</div>
                        ) : (
                          filteredFoods.map((food) => (
                            <div key={food.id} className="rounded-[28px] border border-[var(--border-color)] bg-[var(--bg-primary)] p-6 shadow-sm transition hover:shadow-lg">
                              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                  <p className="text-xs uppercase tracking-[0.3em] text-[var(--text-secondary)]">{food.category}</p>
                                  <h4 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">{food.name}</h4>
                                  <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{food.description || 'No description provided.'}</p>
                                </div>
                                <div className="flex flex-col items-start gap-3 text-right sm:items-end">
                                  <span className="text-lg font-bold text-cafe-700">?{food.price}</span>
                                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${food.available ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                    {food.available ? 'Available' : 'Unavailable'}
                                  </span>
                                </div>
                              </div>

                              <div className="mt-6 flex flex-wrap gap-3">
                                <button
                                  type="button"
                                  onClick={() => handleEditStart(food)}
                                  className="rounded-2xl border border-cafe-300 px-4 py-2 text-sm font-semibold text-cafe-700 hover:bg-cafe-50"
                                >
                                  <Plus size={16} /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(food.id)}
                                  className="rounded-2xl bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
                                >
                                  <CheckCircle2 size={16} /> Delete
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[32px] border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-xl shadow-black/5">
                    <div className="mb-6 flex items-center gap-3 text-[var(--text-secondary)]">
                      <span className="flex h-11 w-11 items-center justify-center rounded-3xl bg-cafe-100 text-cafe-700">
                        <Plus size={20} />
                      </span>
                      <div>
                        <p className="text-sm uppercase tracking-[0.25em]">Item builder</p>
                        <h3 className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">{editingId ? 'Update menu item' : 'Add a new dish'}</h3>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-semibold text-[var(--text-secondary)]">Dish name</label>
                        <input
                          value={form.name}
                          onChange={(event) => setForm({ ...form, name: event.target.value })}
                          className="mt-2 w-full rounded-3xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-base text-[var(--text-primary)] outline-none focus:border-cafe-500 focus:ring-2 focus:ring-cafe-200"
                          placeholder="Espresso croissant"
                        />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="text-sm font-semibold text-[var(--text-secondary)]">Category</label>
                          <input
                            value={form.category}
                            onChange={(event) => setForm({ ...form, category: event.target.value.toLowerCase() })}
                            className="mt-2 w-full rounded-3xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-base text-[var(--text-primary)] outline-none focus:border-cafe-500 focus:ring-2 focus:ring-cafe-200"
                            placeholder="coffee"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-[var(--text-secondary)]">Price</label>
                          <input
                            type="number"
                            value={form.price}
                            onChange={(event) => setForm({ ...form, price: event.target.value })}
                            className="mt-2 w-full rounded-3xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-base text-[var(--text-primary)] outline-none focus:border-cafe-500 focus:ring-2 focus:ring-cafe-200"
                            placeholder="? 0"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-[var(--text-secondary)]">Description</label>
                        <textarea
                          rows={4}
                          value={form.description}
                          onChange={(event) => setForm({ ...form, description: event.target.value })}
                          className="mt-2 w-full rounded-3xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-base text-[var(--text-primary)] outline-none focus:border-cafe-500 focus:ring-2 focus:ring-cafe-200"
                          placeholder="A lovely seasonal wellness bowl..."
                        />
                      </div>
                      <label className="flex items-center gap-3 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-secondary)]">
                        <input
                          type="checkbox"
                          checked={form.available}
                          onChange={(event) => setForm({ ...form, available: event.target.checked })}
                          className="h-5 w-5 rounded-md border border-[var(--border-color)] text-cafe-600 focus:ring-cafe-500"
                        />
                        Make this item visible on the menu
                      </label>

                      {formError && <p className="text-sm text-red-500">{formError}</p>}
                      {formSuccess && <p className="text-sm text-emerald-600">{formSuccess}</p>}

                      <button
                        type="button"
                        onClick={handleSave}
                        className="w-full rounded-3xl bg-gradient-to-r from-cafe-600 to-cafe-500 px-5 py-4 text-sm font-semibold text-white shadow-xl shadow-cafe-600/20 transition hover:brightness-110"
                      >
                        {editingId ? 'Save changes' : 'Create menu item'}
                      </button>

                      {editingId && (
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="w-full rounded-3xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-5 py-4 text-sm font-semibold text-[var(--text-secondary)] hover:bg-cafe-50"
                        >
                          Cancel edit
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.section>
            ) : (
              <motion.section
                key="orders"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-8"
              >
                <div className="rounded-[32px] border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-xl shadow-black/5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h3 className="text-xl font-semibold">Orders</h3>
                      <p className="mt-2 text-sm text-[var(--text-secondary)]">Track each order from the customer storefront in a premium layout.</p>
                    </div>
                    <div className="rounded-3xl bg-cafe-50 px-4 py-3 text-sm text-cafe-700 shadow-sm">{orders.length === 0 ? 'No orders yet' : `${orders.length} active orders`}</div>
                  </div>

                  {orders.length === 0 ? (
                    <div className="mt-10 rounded-[28px] border border-dashed border-[var(--border-color)] bg-[var(--bg-primary)] p-12 text-center text-[var(--text-secondary)]">
                      <p className="text-4xl mb-4">???</p>
                      <h4 className="text-xl font-semibold text-[var(--text-primary)]">No orders placed yet</h4>
                      <p className="mt-3 max-w-md mx-auto">When customers place an order from the menu, it will appear here instantly.</p>
                    </div>
                  ) : (
                    <div className="mt-8 space-y-6">
                      {orders.map((order) => (
                        <div key={order.id} className="rounded-[28px] border border-[var(--border-color)] bg-[var(--bg-primary)] p-6 shadow-sm">
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-xs uppercase tracking-[0.3em] text-[var(--text-secondary)]">{order.category || 'Cuisine'}</p>
                              <h4 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">{order.name}</h4>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                              <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">{order.status}</span>
                              <span>{new Date(order.placedAt).toLocaleString()}</span>
                            </div>
                          </div>
                          <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div className="rounded-3xl bg-cafe-50 p-4">
                              <p className="text-xs uppercase tracking-[0.28em] text-[var(--text-secondary)]">Quantity</p>
                              <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">{order.qty}x</p>
                            </div>
                            <div className="rounded-3xl bg-cafe-50 p-4">
                              <p className="text-xs uppercase tracking-[0.28em] text-[var(--text-secondary)]">Order total</p>
                              <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">?{order.qty * order.price}</p>
                            </div>
                          </div>
                          <div className="mt-5 flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() => markDelivered(order.id)}
                              className="inline-flex items-center gap-2 rounded-3xl bg-cafe-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cafe-600/20 hover:bg-cafe-500"
                            >
                              <CheckCircle2 size={18} /> Mark delivered
                            </button>
                            <span className="text-sm text-[var(--text-secondary)]">Placed at ?{order.price} each.</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <motion.div whileHover={{ y: -5 }} className="rounded-[32px] border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-xl shadow-black/5 transition">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-cafe-50 text-cafe-700">{icon}</div>
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">{label}</p>
      <p className="mt-3 text-3xl font-bold text-[var(--text-primary)]">{value}</p>
    </motion.div>
  );
}
