
import React from 'react';

export const Card: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden ${className}`}>
    {children}
  </div>
);

export const Button: React.FC<{ 
  children: React.ReactNode, 
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost',
  className?: string,
  onClick?: () => void
}> = ({ children, variant = 'primary', className = '', onClick }) => {
  const styles = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100',
    secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50',
    danger: 'bg-rose-500 text-white hover:bg-rose-600',
    ghost: 'bg-transparent text-slate-500 hover:bg-slate-100'
  };

  return (
    <button 
      onClick={onClick}
      className={`px-4 py-2 rounded-xl font-bold text-sm transition-all active:scale-95 shadow-sm ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
};
