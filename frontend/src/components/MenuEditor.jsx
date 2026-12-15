import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchFoods, createFood, updateFood, removeFood } from '../services/api';
import { Plus, Edit2, Trash2, X, Sparkles, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORY_EMOJIS = {
  rolls: '🌯',
  meals: '🍛',
  beverages: '🥤',
  snacks: '🍟',
  desserts: '🍰',
  specials: '⭐',
  coffee: '☕',
  breakfast: '🍳',
  lunch: '🍱',
  'fast food': '🍔',
};

function getCategoryEmoji(category) {
  return CATEGORY_EMOJIS[category?.toLowerCase()] || '🍽️';
}

const EMPTY_FORM = {
  name: '',
  price: '',
  category: '',
  description: '',
  available: true,
};

export default function MenuEditor() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('All');

  const loadFoods = async () => {
    setLoading(true);
    try {
      const response = await fetchFoods();
      setFoods(response.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Unable to fetch menu catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const initFoods = async () => {
      try {
        const response = await fetchFoods();
        if (!cancelled) {
          setFoods(response.data || []);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          toast.error('Unable to fetch menu catalog.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    initFoods();

    return () => {
      cancelled = true;
    };
  }, []);

  const categories = ['All', ...new Set(foods.map((f) => f.category).filter(Boolean))];

  const filteredFoods = foods.filter((food) => {
    if (activeTab === 'All') return true;
    return food.category?.toLowerCase() === activeTab.toLowerCase();
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const handleOpenEdit = (food) => {
    setEditingId(food.id);
    setForm({
      name: food.name,
      price: food.price,
      category: food.category,
      description: food.description || '',
      available: food.available,
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    if (!form.category.trim()) return toast.error('Category is required');
    if (form.price === '' || isNaN(form.price) || Number(form.price) < 0) {
      return toast.error('Enter a valid positive price');
    }

    setSubmitting(true);
    const payload = {
      ...form,
      price: Number(form.price),
      category: form.category.toLowerCase().trim(),
    };

    try {
      if (editingId) {
        await updateFood(editingId, payload);
        toast.success('Food item updated successfully.');
      } else {
        await createFood(payload);
        toast.success('New food item created successfully.');
      }
      await loadFoods();
      handleCloseModal();
    } catch (err) {
      console.error(err);
      toast.error('Failed to save food item.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you absolutely sure you want to delete this dish?')) return;
    try {
      await removeFood(id);
      toast.success('Food item deleted successfully.');
      await loadFoods();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete item.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sora">Food Catalog & Menu Editor</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Curate dishes, adjust pricing, and toggle availability instantly.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cafe-600 to-cafe-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cafe-600/20 hover:brightness-110 transition"
        >
          <Plus size={18} /> Add New Dish
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-slate-200 dark:border-white/5">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveTab(cat)}
            className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              activeTab.toLowerCase() === cat.toLowerCase()
                ? 'bg-cafe-600 text-white shadow-md'
                : 'bg-white dark:bg-[#0d121f]/60 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/5 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="animate-pulse rounded-[32px] border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/40 p-6 h-56" />
          ))}
        </div>
      ) : filteredFoods.length === 0 ? (
        <div className="rounded-[32px] border border-dashed border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0d121f]/20 p-16 text-center shadow-sm">
          <AlertCircle className="mx-auto h-16 w-16 text-slate-400 dark:text-slate-600 mb-4" />
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">No dishes in this category</h3>
          <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-sm mx-auto">Get started by creating your first food item in the store.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredFoods.map((food) => (
              <motion.div
                key={food.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                className="relative overflow-hidden rounded-[32px] border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0d121f]/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-xl transition hover:border-slate-300 dark:hover:border-slate-800"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-3xl shadow-inner">
                      {getCategoryEmoji(food.category)}
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-widest text-slate-400 dark:text-slate-500 font-semibold">{food.category}</p>
                      <h4 className="mt-1 text-lg font-bold text-slate-800 dark:text-white tracking-tight">{food.name}</h4>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-3 py-1 text-sm font-semibold text-cafe-600 dark:text-cafe-400">
                    ₹{food.price}
                  </span>
                </div>

                <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed min-h-[3rem]">
                  {food.description || 'No description provided.'}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 dark:border-white/5 pt-4">
                  <div className="flex items-center gap-2">
                    <span className={`inline-block h-2 w-2 rounded-full ${food.available ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {food.available ? 'Available' : 'Unavailable'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(food)}
                      className="p-2 rounded-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white transition"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(food.id)}
                      className="p-2 rounded-full bg-red-500/10 border border-red-500/10 hover:bg-red-500 text-red-500 dark:text-red-400 hover:text-white transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Glassmorphic Edit/Add Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg overflow-hidden rounded-[36px] border border-slate-200 dark:border-white/10 bg-white dark:bg-[#090d16] p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-4 mb-6">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cafe-500/10 text-cafe-600 dark:text-cafe-400 border border-cafe-500/20">
                    <Sparkles size={18} />
                  </span>
                  <h3 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sora">
                    {editingId ? 'Edit Dish Details' : 'Create New Menu Item'}
                  </h3>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="rounded-full p-2 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-slate-800 dark:hover:text-white transition"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Dish Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c111c] px-4 py-3 text-sm text-slate-800 dark:text-white placeholder-slate-400 outline-none focus:border-cafe-500 focus:ring-1 focus:ring-cafe-500"
                    placeholder="E.g., Chicken Keema Roll"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Category</label>
                    <input
                      type="text"
                      required
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c111c] px-4 py-3 text-sm text-slate-800 dark:text-white placeholder-slate-400 outline-none focus:border-cafe-500 focus:ring-1 focus:ring-cafe-500"
                      placeholder="E.g., Rolls, Beverages"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Price (₹)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c111c] px-4 py-3 text-sm text-slate-800 dark:text-white placeholder-slate-400 outline-none focus:border-cafe-500 focus:ring-1 focus:ring-cafe-500"
                      placeholder="Price in INR"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0c111c] px-4 py-3 text-sm text-slate-800 dark:text-white placeholder-slate-400 outline-none focus:border-cafe-500 focus:ring-1 focus:ring-cafe-500"
                    placeholder="Short description of the ingredients, taste, and serving size..."
                  />
                </div>

                <label className="flex items-center gap-3 rounded-2xl border border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-[#070b12] px-4 py-3 text-sm text-slate-500 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.available}
                    onChange={(e) => setForm({ ...form, available: e.target.checked })}
                    className="h-5 w-5 rounded border-slate-200 dark:border-white/10 text-cafe-600 bg-transparent focus:ring-cafe-500 cursor-pointer animate-none"
                  />
                  <span>Make this item active and visible in customer menu store</span>
                </label>

                <div className="mt-8 flex gap-3 border-t border-slate-100 dark:border-white/5 pt-5">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="w-1/2 rounded-2xl border border-slate-200 dark:border-white/10 px-5 py-3 text-sm font-semibold text-slate-500 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-1/2 rounded-2xl bg-gradient-to-r from-cafe-600 to-cafe-500 px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-cafe-600/10 hover:brightness-110 transition disabled:opacity-50"
                  >
                    {submitting ? 'Saving changes...' : editingId ? 'Save Changes' : 'Create Dish'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
