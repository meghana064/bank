/**
 * Dashboard Page - Corporate banking style
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userAPI, transferAPI } from '../services/api';
import Loader from '../components/Loader';
import ChatButton from '../components/ChatButton';

export default function Dashboard() {
  const navigate = useNavigate();
  const [balance, setBalance] = useState(null);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [balanceError, setBalanceError] = useState('');

  const [transferForm, setTransferForm] = useState({
    recipientName: '',
    recipientAccountNumber: '',
    amount: '',
  });
  const [transferLoading, setTransferLoading] = useState(false);
  const [transferError, setTransferError] = useState('');
  const [transferSuccess, setTransferSuccess] = useState('');
  const [showTransferForm, setShowTransferForm] = useState(false);

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleCheckBalance = async () => {
    setBalanceError('');
    setBalance(null);
    setBalanceLoading(true);
    try {
      const { data } = await userAPI.getBalance();
      setBalance(data);
    } catch (err) {
      setBalanceError(err.response?.data?.message || 'Failed to fetch balance');
    } finally {
      setBalanceLoading(false);
    }
  };

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const { data } = await transferAPI.getHistory();
      setHistory(data.history || []);
    } catch {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (showTransferForm) fetchHistory();
  }, [showTransferForm]);

  const handleTransferSubmit = async (e) => {
    e.preventDefault();
    setTransferError('');
    setTransferSuccess('');
    if (!transferForm.recipientName.trim() || !transferForm.recipientAccountNumber.trim() || !transferForm.amount) {
      setTransferError('All fields are required.');
      return;
    }
    const amt = parseFloat(transferForm.amount);
    if (isNaN(amt) || amt <= 0) {
      setTransferError('Amount must be greater than 0.');
      return;
    }
    if (balance && amt > parseFloat(balance.balance)) {
      setTransferError(`Insufficient balance. Available: ₹${Number(balance.balance).toLocaleString('en-IN')}`);
      return;
    }

    setTransferLoading(true);
    try {
      const { data } = await transferAPI.transfer({
        recipientName: transferForm.recipientName.trim(),
        recipientAccountNumber: transferForm.recipientAccountNumber.trim(),
        amount: amt,
      });
      setTransferSuccess(`₹${Number(data.amount).toLocaleString('en-IN')} transferred to ${data.recipientName}. New balance: ₹${Number(data.newBalance).toLocaleString('en-IN')}`);
      setTransferForm({ recipientName: '', recipientAccountNumber: '', amount: '' });
      setBalance((prev) => (prev ? { ...prev, balance: data.newBalance } : null));
      fetchHistory();
    } catch (err) {
      setTransferError(err.response?.data?.message || 'Transfer failed.');
    } finally {
      setTransferLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const BalanceIcon = () => (
    <svg className="w-10 h-10 text-bank-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );

  const TransferIcon = () => (
    <svg className="w-10 h-10 text-bank-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
    </svg>
  );

  return (
    <div className="min-h-screen bg-bank-light">
      <header className="bg-bank-primary border-b-4 border-bank-blue">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-white">SecureBank</h1>
          <div className="flex items-center gap-4">
            <span className="text-white text-sm hidden sm:inline">{user.name || 'Customer'}</span>
            {user.account_number && (
              <span className="text-white/90 text-xs hidden sm:inline">Acc: {user.account_number}</span>
            )}
            <button onClick={handleLogout} className="px-4 py-2 text-white text-sm font-medium hover:bg-white/10 rounded-lg transition duration-200">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <h2 className="text-xl sm:text-2xl font-bold text-bank-primary mb-6 sm:mb-8">
          Welcome, {user.name || 'Customer'}
        </h2>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg border border-blue-100/50 p-6 hover:shadow-xl hover:border-blue-200/50 transition-all duration-200">
            <div className="flex items-center gap-3 mb-4">
              <BalanceIcon />
              <h3 className="text-lg font-semibold text-bank-primary">Check Balance</h3>
            </div>
            <button
              onClick={handleCheckBalance}
              disabled={balanceLoading}
              className="w-full py-3 px-4 bg-bank-primary hover:bg-bank-blue text-white font-semibold rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {balanceLoading ? <><Loader size="sm" /> Loading...</> : 'Check Balance'}
            </button>
            {balance && (
              <div className="mt-4 p-4 rounded-lg bg-blue-50/80 border border-blue-200">
                <p className="text-gray-900 font-medium">
                  Hello {balance.name}, your current balance is{' '}
                  <span className="text-bank-primary font-bold">
                    ₹{Number(balance.balance).toLocaleString('en-IN')}
                  </span>
                </p>
                {balance.account_number && (
                  <p className="text-gray-600 text-sm mt-1">Account: {balance.account_number}</p>
                )}
              </div>
            )}
            {balanceError && <p className="mt-4 text-sm text-bank-error">{balanceError}</p>}
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-blue-100/50 p-6 hover:shadow-xl hover:border-blue-200/50 transition-all duration-200">
            <div className="flex items-center gap-3 mb-4">
              <TransferIcon />
              <h3 className="text-lg font-semibold text-bank-primary">Transfer Money</h3>
            </div>

            {!showTransferForm ? (
              <button
                onClick={() => { setShowTransferForm(true); handleCheckBalance(); }}
                className="w-full py-3 px-4 bg-bank-primary hover:bg-bank-blue text-white font-semibold rounded-lg transition duration-200"
              >
                Transfer Money
              </button>
            ) : (
              <form onSubmit={handleTransferSubmit} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Recipient Name</label>
                  <input
                    type="text"
                    value={transferForm.recipientName}
                    onChange={(e) => setTransferForm({ ...transferForm, recipientName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-bank-blue"
                    placeholder="John Doe"
                    disabled={transferLoading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                  <input
                    type="text"
                    value={transferForm.recipientAccountNumber}
                    onChange={(e) => setTransferForm({ ...transferForm, recipientAccountNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-bank-blue"
                    placeholder="10-digit account number"
                    maxLength={10}
                    disabled={transferLoading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={transferForm.amount}
                    onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-bank-blue"
                    placeholder="0.00"
                    disabled={transferLoading}
                  />
                </div>
                {transferError && <p className="text-sm text-bank-error">{transferError}</p>}
                {transferSuccess && <p className="text-sm text-bank-success">{transferSuccess}</p>}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={transferLoading}
                    className="flex-1 py-2 px-4 bg-bank-primary hover:bg-bank-blue text-white font-medium rounded-lg disabled:opacity-50 flex items-center justify-center gap-1"
                  >
                    {transferLoading ? <Loader size="sm" /> : 'Transfer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowTransferForm(false); setTransferError(''); setTransferSuccess(''); }}
                    className="py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {(showTransferForm || history.length > 0) && (
          <div className="mt-8 bg-white rounded-xl shadow-lg border border-blue-100/50 p-6">
            <h3 className="text-lg font-semibold text-bank-primary mb-4">Transaction History</h3>
            {historyLoading ? (
              <div className="flex justify-center py-8"><Loader /></div>
            ) : history.length === 0 ? (
              <p className="text-gray-500 text-sm">No transactions yet.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {history.map((t) => (
                  <div
                    key={t.id}
                    className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0"
                  >
                    <div>
                      <span className={t.type === 'debit' ? 'text-bank-error' : 'text-bank-success'}>
                        {t.type === 'debit' ? '-' : '+'}₹{Number(t.amount).toLocaleString('en-IN')}
                      </span>
                      <span className="text-gray-600 text-sm ml-2">
                        {t.type === 'debit' ? 'To' : 'From'} {t.toFrom} ({t.accountNumber})
                      </span>
                    </div>
                    <span className="text-gray-400 text-xs">
                      {new Date(t.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      <ChatButton />
    </div>
  );
}
