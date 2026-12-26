
import { LoaderCircle } from 'lucide-react';
import './Button.css';

function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled = false,
  loading = false,
  className = '',
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading && <LoaderCircle className="btn-spinner" size={18} />}
      {children}
    </button>
  );
}

export default Button;
