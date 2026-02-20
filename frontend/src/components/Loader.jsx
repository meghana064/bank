/**
 * Loading spinner - Reusable component
 */
export default function Loader({ size = 'md' }) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-2',
  };

  return (
    <div
      className={`${sizeClasses[size]} border-bank-primary border-t-blue-100 rounded-full animate-spin`}
      role="status"
      aria-label="Loading"
    />
  );
}
