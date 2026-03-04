import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const Button = ({ children, variant = 'primary', className, ...props }) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 disabled:pointer-events-none disabled:opacity-50';

  const variants = {
    primary: 'bg-gold-500 text-dark-900 hover:bg-gold-600 shadow-lg',
    secondary: 'bg-dark-card border border-gold-500 text-gold-500 hover:bg-gold-500 hover:text-dark-900',
    outline: 'border border-gold-500 text-gold-500 hover:bg-gold-500 hover:text-dark-900',
    ghost: 'hover:bg-dark-surface text-gray-300 hover:text-white',
    link: 'text-gold-500 underline-offset-4 hover:underline',
  };

  const sizes = {
    sm: 'h-9 px-3 text-sm',
    default: 'h-10 px-4 py-2',
    lg: 'h-11 px-8',
    icon: 'h-10 w-10',
  };

  return (
    <button
      className={twMerge(clsx(baseStyles, variants[variant], sizes.default, className))}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
