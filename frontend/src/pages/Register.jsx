/**
 * Registration Page - Corporate banking style
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import Loader from '../components/Loader';
import Toast from '../components/Toast';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    initialBalance: '',
  });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Customer Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!EMAIL_REGEX.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (!PASSWORD_REGEX.test(formData.password))
      newErrors.password =
        'Password must have min 8 chars, uppercase, lowercase, number, and special char';
    const balance = parseFloat(formData.initialBalance);
    if (formData.initialBalance === '') newErrors.initialBalance = 'Initial Bank Balance is required';
    else if (isNaN(balance) || balance < 0)
      newErrors.initialBalance = 'Balance must be a number >= 0';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert({ type: '', message: '' });
    if (!validate()) return;

    setLoading(true);
    try {
      await authAPI.register({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        initialBalance: parseFloat(formData.initialBalance),
      });
      setAlert({ type: 'success', message: 'Registration successful. Please login.' });
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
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
            <p className="text-gray-600 mt-6 font-medium">Create your account</p>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Customer Name <span className="text-bank-error">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`${inputBase} ${errors.name ? inputError : inputDefault}`}
                placeholder="John Doe"
                disabled={loading}
              />
              {errors.name && <p className="mt-1 text-sm text-bank-error">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email <span className="text-bank-error">*</span>
              </label>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password <span className="text-bank-error">*</span>
              </label>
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
              <p className="mt-1 text-xs text-gray-500">
                Min 8 chars, uppercase, lowercase, number, and special character
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Initial Bank Balance <span className="text-bank-error">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.initialBalance}
                onChange={(e) => setFormData({ ...formData, initialBalance: e.target.value })}
                className={`${inputBase} ${errors.initialBalance ? inputError : inputDefault}`}
                placeholder="0.00"
                disabled={loading}
              />
              {errors.initialBalance && (
                <p className="mt-1 text-sm text-bank-error">{errors.initialBalance}</p>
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
                  Registering...
                </>
              ) : (
                'Register'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-600 text-sm">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-bank-blue font-medium hover:text-bank-primary transition"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
