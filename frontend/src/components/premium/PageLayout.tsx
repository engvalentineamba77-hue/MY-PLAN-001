import React from 'react';
import { cn } from '../../utils/cn';

interface PageLayoutProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  className,
  title,
  subtitle,
  maxWidth = 'xl'
}) => {
  const maxWidthClasses = {
    sm: 'max-w-2xl',
    md: 'max-w-4xl',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    '2xl': 'max-w-8xl',
    full: 'max-w-full'
  };

  return (
    <div className={cn('min-h-screen bg-gray-50', className)}>
      <div className={cn(
        'w-full mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12 py-4 sm:py-6 md:py-8 lg:py-12',
        'max-w-screen-2xl',
        maxWidthClasses[maxWidth]
      )}>
        {(title || subtitle) && (
          <div className="mb-4 sm:mb-6 md:mb-8 lg:mb-12">
            {title && (
              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-black mb-2 sm:mb-3 md:mb-4">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-600 max-w-3xl">
                {subtitle}
              </p>
            )}
          </div>
        )}
        
        <div className="space-y-4 sm:space-y-6 md:space-y-8 lg:space-y-12">
          {children}
        </div>
      </div>
    </div>
  );
};

export default PageLayout;
