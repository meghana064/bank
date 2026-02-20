/**
 * Chat Page - AI Banking Assistant (full page)
 */
import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { chatAPI } from '../services/api';
import Loader from '../components/Loader';

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    if (trimmed.length > 500) {
      setError('Message must not exceed 500 characters.');
      return;
    }

    const userMessage = { role: 'user', content: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const { data } = await chatAPI.send(trimmed);
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      const msg =
        err.response?.status === 429
          ? 'Too many requests. Please try again later.'
          : err.response?.data?.message || 'AI service temporarily unavailable. Please try again.';
      setError(msg);
      setMessages((prev) => [...prev, { role: 'assistant', content: msg, isError: true }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-bank-light">
      <header className="bg-bank-primary border-b-4 border-bank-blue">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
          <Link to="/dashboard" className="text-white text-sm font-medium hover:underline">
            ← Back to Dashboard
          </Link>
          <h1 className="text-xl font-bold text-white">AI Banking Assistant</h1>
          <div className="w-24" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-lg border border-blue-100/50 min-h-[500px] flex flex-col">
          <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-[400px]">
            {messages.length === 0 && (
              <p className="text-gray-500 text-sm text-center py-12">
                Ask me anything about banking. I'm here to help.
              </p>
            )}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-bank-primary text-white'
                      : msg.isError
                        ? 'bg-red-50 text-bank-error border border-red-200'
                        : 'bg-blue-50 text-gray-800 border border-blue-100'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-blue-50 rounded-lg px-4 py-3 border border-blue-100 flex items-center gap-2">
                  <Loader size="sm" />
                  <span className="text-gray-600 text-sm">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-gray-200">
            {error && messages.length > 0 && !loading && (
              <p className="text-bank-error text-sm mb-2">{error}</p>
            )}
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your message..."
                maxLength={500}
                disabled={loading}
                className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bank-blue focus:border-transparent text-gray-900 placeholder-gray-500 disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="px-6 py-3 bg-bank-primary hover:bg-bank-blue text-white font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? <Loader size="sm" /> : 'Send'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
