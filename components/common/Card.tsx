
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div
      className={`bg-surface dark:bg-dark-surface border border-border dark:border-dark-border rounded-xl shadow-lg p-6 md:p-8 ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
