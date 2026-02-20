/**
 * Floating Chat Button - Navigates to Chat page
 */
import { Link } from 'react-router-dom';

export default function ChatButton() {
  return (
    <Link
      to="/chat"
      className="fixed bottom-6 right-6 w-14 h-14 bg-bank-primary hover:bg-bank-blue text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center z-40"
      aria-label="Open AI assistant"
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
        />
      </svg>
    </Link>
  );
}
