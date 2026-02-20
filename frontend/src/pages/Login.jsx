/**
 * Login Page - Corporate banking style
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import Loader from '../components/Loader';
import Toast from '../components/Toast';

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert({ type: '', message: '' });
    if (!validate()) return;

    setLoading(true);
    try {
      const { data } = await authAPI.login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setAlert({ type: 'success', message: 'Login successful. Redirecting...' });
      setTimeout(() => navigate('/dashboard'), 800);
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      setAlert({ type: 'error', message: msg });
    } finally {
      setLoading(false);
    }
  };

  const inputBase =
    'w-full px-4 py-3 rounded-lg border bg-white text-gray-900 placeholder-gray-400 transition duration-200 focus:outline-none focus:ring-2 focus:ring-bank-blue focus:border-transparent';
  const inputError = 'border-bank-error focus:ring-bank-error';
  const inputDefault = 'border-gray-300';

  return (
    <div className="min-h-screen bg-bank-light flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-lg border border-blue-100/50 p-6 sm:p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-bank-primary tracking-tight">
              SecureBank
            </h1>
            <p className="text-bank-blue mt-1 text-sm font-medium">Trusted. Secure. Reliable.</p>
            <p className="text-gray-600 mt-6 font-medium">Sign in to your account</p>
          </div>

          {alert.message && (
            <div className="mb-6">
              <Toast
                type={alert.type}
                message={alert.message}
                onClose={() => setAlert({ type: '', message: '' })}
              />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`${inputBase} ${errors.email ? inputError : inputDefault}`}
                placeholder="john@example.com"
                disabled={loading}
              />
              {errors.email && <p className="mt-1 text-sm text-bank-error">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className={`${inputBase} ${errors.password ? inputError : inputDefault}`}
                placeholder="••••••••"
                disabled={loading}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-bank-error">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-bank-primary hover:bg-bank-blue text-white font-semibold rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader size="sm" />
                  Signing in...
                </>
              ) : (
                'Login'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-600 text-sm">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-bank-blue font-medium hover:text-bank-primary transition"
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
