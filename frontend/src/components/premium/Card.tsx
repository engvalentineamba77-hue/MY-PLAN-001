import React from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'elevated';
  clickable?: boolean;
  children: React.ReactNode;
}

const Card: React.FC<CardProps> = ({
  variant = 'default',
  clickable = false,
  children,
  className,
  onClick,
  ...props
}) => {
  const baseClasses = 'bg-white rounded-2xl transition-all duration-300 overflow-hidden';
  
  const variantClasses = {
    default: 'shadow-sm hover:shadow-md',
    glass: 'bg-white/95 backdrop-blur-lg border border-white/20 shadow-lg',
    elevated: 'shadow-lg hover:shadow-xl'
  };

  const clickableClasses = clickable ? 'cursor-pointer hover:shadow-xl hover:-translate-y-1 active:scale-98' : '';

  const classes = cn(
    baseClasses,
    variantClasses[variant],
    clickableClasses,
    className
  );

  return (
    <div
      className={classes}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
};

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const CardHeader: React.FC<CardHeaderProps> = ({ children, className, ...props }) => {
  const classes = cn('p-6 border-b border-gray-100', className);
  return <div className={classes} {...props}>{children}</div>;
};

interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const CardBody: React.FC<CardBodyProps> = ({ children, className, ...props }) => {
  const classes = cn('p-6', className);
  return <div className={classes} {...props}>{children}</div>;
};

interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const CardFooter: React.FC<CardFooterProps> = ({ children, className, ...props }) => {
  const classes = cn('p-6 border-t border-gray-100 bg-gray-50/50', className);
  return <div className={classes} {...props}>{children}</div>;
};

export { Card, CardHeader, CardBody, CardFooter };
export default Card;
