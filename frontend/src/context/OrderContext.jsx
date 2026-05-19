import {
  createContext,
  useContext,
  useMemo,
  useState,
} from 'react';

import axios from 'axios';

import toast from 'react-hot-toast';

const OrderContext = createContext();

export function OrderProvider({

  children,

}) {

  // =========================================
  // STATES
  // =========================================

  const [cartItems, setCartItems] =
    useState([]);

  const [customerName, setCustomerName] =
    useState('');

  const [contact, setContact] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  // NEW
  const [currentOrderId, setCurrentOrderId] =
    useState(
      localStorage.getItem(
        'currentOrderId'
      ) || null
    );

  // =========================================
  // ADD TO CART
  // =========================================

  const addToCart = (food) => {

    setCartItems((prevItems) => {

      const existingItem =
        prevItems.find(
          (item) => item.id === food.id
        );

      // ALREADY EXISTS
      if (existingItem) {

        return prevItems.map((item) =>

          item.id === food.id

            ? {
              ...item,
              quantity:
                item.quantity + 1,
            }

            : item
        );
      }

      // NEW ITEM
      return [

        ...prevItems,

        {
          ...food,
          quantity: 1,
        },
      ];
    });

    toast.success(
      `${food.name} added to cart 🍔`
    );
  };

  // =========================================
  // REMOVE ITEM
  // =========================================

  const removeFromCart = (foodId) => {

    setCartItems((prevItems) =>

      prevItems.filter(
        (item) => item.id !== foodId
      )
    );
  };

  // =========================================
  // INCREASE QUANTITY
  // =========================================

  const increaseQuantity = (foodId) => {

    setCartItems((prevItems) =>

      prevItems.map((item) =>

        item.id === foodId

          ? {
            ...item,
            quantity:
              item.quantity + 1,
          }

          : item
      )
    );
  };

  // =========================================
  // DECREASE QUANTITY
  // =========================================

  const decreaseQuantity = (foodId) => {

    setCartItems((prevItems) =>

      prevItems

        .map((item) =>

          item.id === foodId

            ? {
              ...item,
              quantity:
                item.quantity - 1,
            }

            : item
        )

        .filter(
          (item) => item.quantity > 0
        )
    );
  };

  // =========================================
  // TOTAL ITEMS
  // =========================================

  const cartCount = useMemo(

    () =>

      cartItems.reduce(

        (total, item) =>

          total + item.quantity,

        0
      ),

    [cartItems]
  );

  // =========================================
  // TOTAL PRICE
  // =========================================

  const totalPrice = useMemo(

    () =>

      cartItems.reduce(

        (total, item) =>

          total
          + item.price * item.quantity,

        0
      ),

    [cartItems]
  );

  // =========================================
  // CLEAR CART
  // =========================================

  const clearCart = () => {

    setCartItems([]);
  };

  // =========================================
  // CLEAR TRACKING
  // =========================================

  const clearCurrentOrder = () => {

    setCurrentOrderId(null);

    localStorage.removeItem(
      'currentOrderId'
    );
  };

  // =========================================
  // CHECKOUT
  // =========================================

  const checkout = async () => {

    // VALIDATION

    if (!customerName.trim()) {

      toast.error(
        'Customer name is required'
      );

      return;
    }

    if (!contact.trim()) {

      toast.error(
        'Contact number is required'
      );

      return;
    }

    if (cartItems.length === 0) {

      toast.error(
        'Cart is empty'
      );

      return;
    }

    // =====================================
    // PAYLOAD
    // =====================================

    const orderPayload = {

      customerName,

      contact,

      items: cartItems.map((item) => ({

        foodName: item.name,

        price: item.price,

        quantity: item.quantity,

      })),
    };

    try {

      setLoading(true);

      // =====================================
      // API CALL
      // =====================================

      const response = await axios.post(

        'http://localhost:8080/orders',

        orderPayload
      );

      // =====================================
      // SAVE ORDER ID
      // =====================================

      const orderId =
        response.data.id;

      setCurrentOrderId(orderId);

      localStorage.setItem(
        'currentOrderId',
        orderId
      );

      // =====================================
      // SUCCESS
      // =====================================

      toast.success(

        `Order #${orderId} confirmed 🍕☕`
      );

      // RESET CART

      clearCart();

      setCustomerName('');

      setContact('');

    } catch (error) {

      console.error(error);

      toast.error(
        'Failed to place order'
      );

    } finally {

      setLoading(false);
    }
  };

  // =========================================
  // PROVIDER
  // =========================================

  return (

    <OrderContext.Provider

      value={{

        // CART

        cartItems,
        setCartItems,

        // CUSTOMER

        customerName,
        setCustomerName,

        contact,
        setContact,

        // ORDER TRACKING

        currentOrderId,
        clearCurrentOrder,

        // CART ACTIONS

        addToCart,

        removeFromCart,

        increaseQuantity,

        decreaseQuantity,

        // TOTALS

        cartCount,

        totalPrice,

        // CART CONTROL

        clearCart,

        // CHECKOUT

        checkout,

        loading,
      }}
    >

      {children}

    </OrderContext.Provider>
  );
}

// =========================================
// CUSTOM HOOK
// =========================================

export function useOrders() {

  return useContext(OrderContext);
}