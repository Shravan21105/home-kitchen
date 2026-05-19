import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { ThemeProvider } from './context/ThemeContext';
import { OrderProvider } from './context/OrderContext';

import { Toaster } from 'react-hot-toast';

import CustomerPage from './pages/CustomerPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';

import ProtectedRoute from './components/ProtectedRoute';

export default function App() {

  return (

    <ThemeProvider>

      <OrderProvider>

        <BrowserRouter>

          <div className="min-h-screen bg-[var(--bg-primary)] dark:bg-[#030406] text-[var(--text-primary)] dark:text-white transition-colors duration-500">

            <Routes>

              {/* CUSTOMER PAGE */}
              <Route
                path="/"
                element={<CustomerPage />}
              />

              {/* ADMIN LOGIN */}
              <Route
                path="/admin-login"
                element={<AdminLogin />}
              />

              {/* PROTECTED ADMIN DASHBOARD */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>

                    <AdminDashboard />

                  </ProtectedRoute>
                }
              />

              {/* FALLBACK ROUTE */}
              <Route
                path="*"
                element={<Navigate to="/" replace />}
              />

            </Routes>

          </div>

        </BrowserRouter>

        {/* TOAST */}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              borderRadius: '24px',
              background: '#141418',
              color: '#f8f9fb',
              boxShadow:
                '0 20px 60px rgba(15, 23, 42, 0.25)',
            },

            success: {
              duration: 2500,
            },

            error: {
              duration: 3200,
            },
          }}
        />

      </OrderProvider>

    </ThemeProvider>
  );
}