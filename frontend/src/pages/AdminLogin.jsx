import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, User, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

import { loginAdmin } from '../services/authService';

export default function AdminLogin() {

    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {

        e.preventDefault();

        if (!username.trim() || !password) {

            toast.error('Please fill all fields');
            return;
        }

        try {

            setLoading(true);

            await loginAdmin(username.trim(), password);

            toast.success('Admin login successful 🔥');

            navigate('/admin');

        } catch (error) {

            console.error(error);

            const data = error?.response?.data;
            const errorMessage =
                typeof data === 'string'
                    ? data
                    : data?.message || 'Invalid credentials';

            toast.error(errorMessage);

        } finally {

            setLoading(false);
        }
    };

    return (

        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-black px-4">

            {/* Background Blur */}
            <div className="absolute inset-0 overflow-hidden">

                <div className="absolute top-0 left-0 h-72 w-72 bg-orange-500/20 blur-3xl rounded-full"></div>

                <div className="absolute bottom-0 right-0 h-72 w-72 bg-yellow-500/20 blur-3xl rounded-full"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative z-10 w-full max-w-md"
            >

                <div className="backdrop-blur-xl bg-white/10 border border-white/10 rounded-3xl shadow-2xl p-8">

                    {/* Header */}
                    <div className="text-center mb-8">

                        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-orange-500 to-yellow-400 shadow-lg">

                            <Lock className="text-white" size={34} />
                        </div>

                        <h1 className="text-4xl font-black text-white">
                            Admin Portal
                        </h1>

                        <p className="mt-3 text-slate-300">
                            Secure access to Home Kitchen dashboard
                        </p>
                    </div>

                    {/* Form */}
                    <form
                        onSubmit={handleLogin}
                        className="space-y-6"
                    >

                        {/* Username */}
                        <div>

                            <label className="mb-2 block text-sm font-medium text-slate-300">
                                Username
                            </label>

                            <div className="relative">

                                <User
                                    size={20}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="text"
                                    placeholder="Enter admin username"
                                    value={username}
                                    onChange={(e) =>
                                        setUsername(e.target.value)
                                    }
                                    className="w-full rounded-2xl border border-white/10 bg-white/5 py-4 pl-12 pr-4 text-white placeholder:text-slate-400 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>

                            <label className="mb-2 block text-sm font-medium text-slate-300">
                                Password
                            </label>

                            <div className="relative">

                                <Lock
                                    size={20}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type={
                                        showPassword
                                            ? 'text'
                                            : 'password'
                                    }
                                    placeholder="Enter password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    className="w-full rounded-2xl border border-white/10 bg-white/5 py-4 pl-12 pr-14 text-white placeholder:text-slate-400 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                                >
                                    {showPassword
                                        ? <EyeOff size={20} />
                                        : <Eye size={20} />
                                    }
                                </button>
                            </div>
                        </div>

                        {/* Login Button */}
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            disabled={loading}
                            type="submit"
                            className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-yellow-400 py-4 text-lg font-bold text-white shadow-xl transition hover:brightness-110 disabled:opacity-70"
                        >
                            {
                                loading
                                    ? 'Authenticating...'
                                    : 'Login to Dashboard'
                            }
                        </motion.button>
                    </form>

                    {/* Footer */}
                    <div className="mt-8 border-t border-white/10 pt-6 text-center space-y-3">

                        <p className="text-sm text-slate-400">
                            Authorized personnel only
                        </p>

                        <Link
                            to="/"
                            className="inline-block text-sm font-semibold text-orange-400 hover:text-orange-300 transition"
                        >
                            ← Back to Menu
                        </Link>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}