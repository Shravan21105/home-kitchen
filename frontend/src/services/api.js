import axios from 'axios';

const BASE_URL = 'http://localhost:8080';

// =========================================
// AXIOS INSTANCE
// =========================================

const api = axios.create({

  baseURL: BASE_URL,
});

// =========================================
// AUTO ATTACH JWT TOKEN
// =========================================

api.interceptors.request.use((config) => {

  const token =
    localStorage.getItem('token');

  if (token) {

    config.headers.Authorization =
      `Bearer ${token}`;
  }

  return config;
});

// =========================================
// AUTO HANDLE 401
// =========================================

api.interceptors.response.use(

  (response) => response,

  (error) => {

    if (
      error.response?.status === 401
    ) {

      localStorage.removeItem(
        'token'
      );

      localStorage.removeItem(
        'admin'
      );

      window.location.href =
        '/admin-login';
    }

    return Promise.reject(error);
  }
);

// =========================================
// FOOD APIs
// =========================================

// GET ALL FOODS
export const fetchFoods = () =>

  api.get('/foods');

// CREATE FOOD
export const createFood = (

  foodData

) =>

  api.post(
    '/foods',
    foodData
  );

// UPDATE FOOD
export const updateFood = (

  id,
  foodData

) =>

  api.put(
    `/foods/${id}`,
    foodData
  );

// DELETE FOOD
export const removeFood = (

  id

) =>

  api.delete(
    `/foods/${id}`
  );

// =========================================
// ORDER APIs
// =========================================

// GET ALL ORDERS
export const fetchOrders = () =>

  api.get('/orders');

// GET ORDER BY ID
export const fetchOrderById = (

  id

) =>

  api.get(
    `/orders/${id}`
  );

// UPDATE ORDER STATUS
export const updateOrderStatus = (

  id,
  orderData

) =>

  api.put(
    `/orders/${id}`,
    orderData
  );

// DELETE ORDER
export const deleteOrder = (

  id

) =>

  api.delete(
    `/orders/${id}`
  );

// DELETE ALL ORDERS
export const deleteAllOrders = () =>

  api.delete('/orders');

// PLACE ORDER
export const placeOrder = (

  orderData

) =>

  api.post(
    '/orders',
    orderData
  );

// =========================================
// EXPORT
// =========================================

export default api;