import { useEffect, useMemo, useRef, useState } from 'react';

import {
  AnimatePresence,
  motion
} from 'framer-motion';

import {
  Search,
  Sparkles,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  X,
} from 'lucide-react';

import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Footer from '../components/Footer';
import OrderTracker from '../components/OrderTracker';

import { useOrders } from '../context/OrderContext';

import { fetchFoods } from '../services/api';

// =========================================
// CATEGORY EMOJIS
// =========================================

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

  return (
    CATEGORY_EMOJIS[
    category?.toLowerCase()
    ] || '🍽️'
  );
}

// =========================================
// COMPONENT
// =========================================

export default function CustomerPage() {

  const [foods, setFoods] =
    useState([]);

  const [loadingFoods, setLoadingFoods] =
    useState(true);

  const [activeCategory, setActiveCategory] =
    useState('All');

  const [searchQuery, setSearchQuery] =
    useState('');

  const [showCart, setShowCart] =
    useState(false);

  const menuRef = useRef(null);

  // =========================================
  // ORDER CONTEXT
  // =========================================

  const {

    cartItems,

    addToCart,

    removeFromCart,

    increaseQuantity,

    decreaseQuantity,

    totalPrice,

    cartCount,

    customerName,

    setCustomerName,

    contact,

    setContact,

    checkout,

    loading,

    currentOrderId,

  } = useOrders();

  // =========================================
  // FETCH FOODS
  // =========================================

  useEffect(() => {

    fetchFoods()

      .then((res) =>

        setFoods(res.data)
      )

      .catch((err) =>
        console.error(err)
      )

      .finally(() =>
        setLoadingFoods(false)
      );

  }, []);

  // =========================================
  // CATEGORIES
  // =========================================

  const categories = useMemo(

    () => [

      'All',

      ...new Set(

        foods
          .map((food) => food.category)
          .filter(Boolean)
      ),
    ],

    [foods]
  );

  // =========================================
  // FILTER FOODS
  // =========================================

  const filteredFoods = useMemo(

    () =>

      foods.filter((food) => {

        const matchesCategory =

          activeCategory === 'All'
          ||

          food.category === activeCategory;

        const matchesSearch =

          food.name

            .toLowerCase()

            .includes(
              searchQuery.toLowerCase()
            )

          ||

          (
            food.description
            &&

            food.description

              .toLowerCase()

              .includes(
                searchQuery.toLowerCase()
              )
          );

        return (
          matchesCategory
          &&
          matchesSearch
        );
      }),

    [
      foods,
      activeCategory,
      searchQuery
    ]
  );

  // =========================================
  // SCROLL MENU
  // =========================================

  const scrollToMenu = () => {

    menuRef.current?.scrollIntoView({

      behavior: 'smooth',
    });
  };

  // =========================================
  // UI
  // =========================================

  return (

    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-500 dark:bg-slate-950 dark:text-white">

      {/* NAVBAR */}

      <Navbar

        cartCount={cartCount}

        onCartClick={() =>
          setShowCart(true)
        }
      />

      {/* MAIN */}

      <main>

        {/* HERO */}

        <Hero
          onExplore={scrollToMenu}
        />

        {/* MENU SECTION */}

        <section

          ref={menuRef}

          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16"
        >

          {/* HEADER */}

          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-12">

            <div>

              <p className="inline-flex items-center gap-2 rounded-full border border-cafe-200 bg-cafe-50 px-4 py-2 text-sm font-medium text-cafe-700 shadow-sm">

                <Sparkles size={16} />

                Premium Menu

              </p>

              <h2 className="mt-5 text-3xl md:text-4xl font-bold tracking-tight">

                Explore our signature dishes.

              </h2>

              <p className="mt-3 max-w-2xl text-[var(--text-secondary)]">

                Order your favorite dishes instantly.

              </p>
            </div>

            {/* CATEGORIES */}

            <div className="flex flex-wrap gap-3">

              {
                categories.map((category) => (

                  <button

                    key={category}

                    onClick={() =>
                      setActiveCategory(category)
                    }

                    className={`rounded-full px-4 py-2 text-sm font-semibold transition

                    ${activeCategory === category

                        ? 'bg-cafe-600 text-white shadow-lg'

                        : 'bg-[var(--bg-secondary)] border border-[var(--border-color)]'
                      }
                    `}
                  >

                    {category}

                  </button>
                ))
              }
            </div>
          </div>

          {/* SEARCH */}

          <div className="mb-10">

            <div className="relative max-w-xl">

              <Search

                size={20}

                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
              />

              <input

                type="search"

                placeholder="Search dishes"

                value={searchQuery}

                onChange={(e) =>
                  setSearchQuery(
                    e.target.value
                  )
                }

                className="w-full rounded-[28px] border border-[var(--border-color)] bg-[var(--bg-secondary)] py-4 pl-14 pr-5 outline-none focus:ring-2 focus:ring-cafe-300"
              />
            </div>
          </div>

          {/* LOADING */}

          {
            loadingFoods

              ? (

                <div className="text-center py-20">

                  <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-cafe-200 border-t-cafe-600"></div>

                </div>
              )

              : filteredFoods.length === 0

                ? (

                  <div className="rounded-[32px] border border-[var(--border-color)] bg-[var(--bg-secondary)] p-16 text-center shadow-sm">

                    <p className="text-5xl mb-4">

                      🍽️

                    </p>

                    <h3 className="text-2xl font-bold">

                      No matching dishes found

                    </h3>

                    <p className="mt-3 text-[var(--text-secondary)]">

                      Try another category or search term.

                    </p>
                  </div>
                )

                : (

                  <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

                    <AnimatePresence>

                      {
                        filteredFoods.map((food) => {

                          const soldOut =
                            !food.available;

                          return (

                            <motion.article

                              key={food.id}

                              layout

                              initial={{
                                opacity: 0,
                                y: 18
                              }}

                              animate={{
                                opacity: 1,
                                y: 0
                              }}

                              exit={{
                                opacity: 0,
                                y: 18
                              }}

                              transition={{
                                duration: 0.35
                              }}

                              className="group relative overflow-hidden rounded-[32px] border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-xl transition hover:-translate-y-1 hover:border-cafe-300"
                            >

                              <div className="flex items-center justify-between gap-4 mb-4">

                                <div className="flex items-center gap-3">

                                  <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-cafe-100 text-3xl">

                                    {
                                      getCategoryEmoji(
                                        food.category
                                      )
                                    }

                                  </div>

                                  <div>

                                    <p className="text-sm uppercase tracking-[0.25em] text-[var(--text-secondary)]">

                                      {
                                        food.category
                                        || 'Special'
                                      }

                                    </p>

                                    <h3 className="text-xl font-bold">

                                      {food.name}

                                    </h3>
                                  </div>
                                </div>

                                <span className="rounded-full bg-cafe-50 px-3 py-1 text-sm font-semibold text-cafe-700">

                                  ₹{food.price}

                                </span>
                              </div>

                              <p className="mb-6 min-h-[3rem] text-sm leading-6 text-[var(--text-secondary)]">

                                {
                                  food.description
                                  ||

                                  'A delicious handcrafted dish prepared fresh for you.'
                                }

                              </p>

                              <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--border-color)]">

                                {
                                  soldOut

                                    ? (

                                      <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">

                                        Sold Out

                                      </span>
                                    )

                                    : (

                                      <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">

                                        Fresh & Ready

                                      </span>
                                    )
                                }

                                <button

                                  disabled={soldOut}

                                  onClick={() =>
                                    addToCart(food)
                                  }

                                  className="rounded-full bg-gradient-to-r from-cafe-600 to-cafe-500 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
                                >

                                  Add To Cart

                                </button>
                              </div>
                            </motion.article>
                          );
                        })
                      }
                    </AnimatePresence>
                  </div>
                )
          }

          {/* ORDER TRACKER */}

          {
            currentOrderId
            && (
              <OrderTracker />
            )
          }
        </section>
      </main>

      {/* CART SIDEBAR */}

      <AnimatePresence>

        {
          showCart
          && (

            <motion.div

              initial={{
                opacity: 0
              }}

              animate={{
                opacity: 1
              }}

              exit={{
                opacity: 0
              }}

              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            >

              <motion.div

                initial={{
                  x: '100%'
                }}

                animate={{
                  x: 0
                }}

                exit={{
                  x: '100%'
                }}

                transition={{
                  type: 'spring',
                  damping: 24
                }}

                className="absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto bg-white p-6 dark:bg-slate-900"
              >

                {/* HEADER */}

                <div className="mb-8 flex items-center justify-between">

                  <h2 className="flex items-center gap-2 text-2xl font-bold">

                    <ShoppingCart />

                    Cart

                  </h2>

                  <button

                    onClick={() =>
                      setShowCart(false)
                    }

                    className="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-slate-800"
                  >

                    <X />

                  </button>
                </div>

                {/* EMPTY */}

                {
                  cartItems.length === 0

                    ? (

                      <div className="py-20 text-center text-gray-500">

                        <p className="text-5xl mb-4">

                          🛒

                        </p>

                        Your cart is empty.

                      </div>
                    )

                    : (

                      <>
                        {/* ITEMS */}

                        <div className="space-y-5">

                          {
                            cartItems.map((item) => (

                              <div

                                key={item.id}

                                className="rounded-2xl border border-gray-200 p-4 dark:border-slate-700"
                              >

                                <div className="flex items-start justify-between gap-4">

                                  <div>

                                    <h3 className="text-lg font-bold">

                                      {item.name}

                                    </h3>

                                    <p className="text-sm text-gray-500">

                                      ₹{item.price}
                                      {' × '}
                                      {item.quantity}

                                    </p>
                                  </div>

                                  <button

                                    onClick={() =>
                                      removeFromCart(item.id)
                                    }

                                    className="text-red-500"
                                  >

                                    <Trash2 size={18} />

                                  </button>
                                </div>

                                <div className="mt-4 flex items-center gap-3">

                                  <button

                                    onClick={() =>
                                      decreaseQuantity(item.id)
                                    }

                                    className="rounded-full bg-gray-100 p-2 dark:bg-slate-800"
                                  >

                                    <Minus size={16} />

                                  </button>

                                  <span className="font-bold">

                                    {item.quantity}

                                  </span>

                                  <button

                                    onClick={() =>
                                      increaseQuantity(item.id)
                                    }

                                    className="rounded-full bg-gray-100 p-2 dark:bg-slate-800"
                                  >

                                    <Plus size={16} />

                                  </button>
                                </div>
                              </div>
                            ))
                          }
                        </div>

                        {/* FORM */}

                        <div className="mt-8 border-t pt-6 dark:border-slate-700">

                          <div className="mb-5">

                            <input

                              type="text"

                              placeholder="Customer Name"

                              value={customerName}

                              onChange={(e) =>
                                setCustomerName(
                                  e.target.value
                                )
                              }

                              className="mb-4 w-full rounded-xl border p-3 dark:bg-slate-800"
                            />

                            <input

                              type="text"

                              placeholder="Contact Number"

                              value={contact}

                              onChange={(e) =>
                                setContact(
                                  e.target.value
                                )
                              }

                              className="w-full rounded-xl border p-3 dark:bg-slate-800"
                            />
                          </div>

                          {/* TOTAL */}

                          <div className="mb-6 flex items-center justify-between text-lg font-bold">

                            <span>Total</span>

                            <span>

                              ₹{totalPrice}

                            </span>
                          </div>

                          {/* BUTTON */}

                          <button

                            disabled={loading}

                            onClick={checkout}

                            className="w-full rounded-2xl bg-gradient-to-r from-cafe-600 to-cafe-500 py-4 text-lg font-bold text-white shadow-xl transition hover:brightness-110"
                          >

                            {
                              loading

                                ? 'Placing Order...'

                                : 'Confirm Order'
                            }

                          </button>
                        </div>
                      </>
                    )
                }
              </motion.div>
            </motion.div>
          )
        }
      </AnimatePresence>

      {/* FOOTER */}

      <Footer />
    </div>
  );
}