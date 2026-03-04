import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const Card = ({ children, className }) => {
  return (
    <div
      className={twMerge(
        clsx(
          'rounded-xl border border-white/5 bg-dark-card text-gray-100 shadow-sm backdrop-blur-sm',
          className
        )
      )}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className }) => (
  <div className={twMerge(clsx('flex flex-col space-y-1.5 p-6', className))}>
    {children}
  </div>
);

export const CardTitle = ({ children, className }) => (
  <h3
    className={twMerge(
      clsx('font-display font-semibold leading-none tracking-tight text-white', className)
    )}
  >
    {children}
  </h3>
);

export const CardContent = ({ children, className }) => (
  <div className={twMerge(clsx('p-6 pt-0', className))}>{children}</div>
);

export const CardFooter = ({ children, className }) => (
  <div className={twMerge(clsx('flex items-center p-6 pt-0', className))}>
    {children}
  </div>
);

export default Card;
