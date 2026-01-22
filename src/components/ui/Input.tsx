

import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input: React.FC<InputProps> = ({ label, id, error, ...props }) => {
  const errorClasses = 'border-red-500 focus:ring-red-500/50 focus:border-red-500';
  const baseClasses = 'block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl shadow-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all duration-300 sm:text-sm';

  return (
    <div className="group">
      {label && <label htmlFor={id} className="block text-sm font-bold text-slate-700 mb-1.5 ml-1 transition-colors group-focus-within:text-indigo-600">
        {label}
      </label>}
      <input
        id={id}
        className={`${baseClasses} ${error ? errorClasses : ''}`}
        {...props}
      />
      {error && <p className="mt-1.5 ml-1 text-xs font-semibold text-red-500 animate-pulse">{error}</p>}
    </div>
  );
};

export default Input;