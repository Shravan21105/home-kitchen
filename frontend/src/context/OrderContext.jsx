import {
    createContext,
    useCallback,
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

    // =========================================
    // TRACK CURRENT ORDER
    // =========================================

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

            // ITEM ALREADY EXISTS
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
    // CLEAR ORDER TRACKING
    // =========================================

    const clearCurrentOrder = useCallback(() => {

        setCurrentOrderId(null);

        localStorage.removeItem(
            'currentOrderId'
        );
    }, []);

    // =========================================
    // DOWNLOAD INVOICE
    // =========================================

    const downloadInvoice = async (
        orderId
    ) => {

        try {

            const response =
                await axios.get(

                    `http://localhost:8080/orders/${orderId}/invoice`,

                    {
                        responseType: 'blob',
                    }
                );

            // =====================================
            // CREATE DOWNLOAD LINK
            // =====================================

            const url =
                window.URL.createObjectURL(
                    new Blob([response.data], { type: 'application/pdf' })
                );

            const link =
                document.createElement('a');

            link.href = url;

            link.setAttribute(
                'download',
                `invoice_${orderId}.pdf`
            );

            document.body.appendChild(link);

            link.click();

            link.remove();

            window.URL.revokeObjectURL(url);

            toast.success(
                'Invoice downloaded successfully 😄'
            );

        } catch (error) {

            console.error(error);

            toast.error(
                'Failed to download invoice'
            );
        }
    };

    // =========================================
    // CHECKOUT
    // =========================================

    const checkout = async () => {

        // =====================================
        // VALIDATION
        // =====================================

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

        // PHONE VALIDATION

        if (!/^\d{10}$/.test(contact.trim())) {

            toast.error(
                'Phone number must contain exactly 10 digits'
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

            customerName: customerName.trim(),

            contact: contact.trim(),

            items: cartItems.map((item) => ({

                foodName: item.name,

                price: item.price,

                quantity: item.quantity,

            })),
        };

        try {

            setLoading(true);

            // =====================================
            // PLACE ORDER
            // =====================================

            const response = await axios.post(

                'http://localhost:8080/orders',

                orderPayload
            );

            // =====================================
            // SAVE ORDER ID
            // =====================================

            const orderId =
                response.data?.id;

            if (orderId) {
                setCurrentOrderId(orderId);

                localStorage.setItem(
                    'currentOrderId',
                    String(orderId)
                );

                // =====================================
                // SUCCESS
                // =====================================

                toast.success(
                    `Order #${orderId} confirmed 🍕☕`
                );

                // =====================================
                // AUTO DOWNLOAD BILL
                // =====================================

                await downloadInvoice(orderId);
            }

            // =====================================
            // RESET
            // =====================================

            clearCart();

            setCustomerName('');

            setContact('');

        } catch (error) {

            console.error(error);

            const data = error?.response?.data;
            const errorMessage =
                typeof data === 'string'
                    ? data
                    : data?.message || 'Failed to place order';

            toast.error(errorMessage);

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

                // INVOICE

                downloadInvoice,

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

// eslint-disable-next-line react-refresh/only-export-components
export function useOrders() {

    return useContext(OrderContext);
}