

import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '', ...props }) => {
  return (
    <div className={`bg-white/80 backdrop-blur-sm rounded-xl shadow-xl border border-white/20 p-6 transition-all duration-300 hover:shadow-2xl ${className}`} {...props}>
      {children}
    </div>
  );
};

export default Card;