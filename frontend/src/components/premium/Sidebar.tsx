import React from 'react';
import { useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';

interface SidebarItem {
  id: string;
  name: string;
  icon: string;
  description: string;
}

interface SidebarProps {
  items: SidebarItem[];
  onItemClick?: (item: SidebarItem) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ items, onItemClick }) => {
  const location = useLocation();

  return (
    <aside className="h-full w-64 bg-white overflow-y-auto">
      <div className="p-4 md:p-6">
        {/* Logo */}
        <div className="flex items-center space-x-3 mb-6 md:mb-8">
          <div className="w-8 h-8 md:w-10 md:h-10 bg-black rounded-xl flex items-center justify-center">
            <i className="fas fa-crown text-yellow-500 text-sm md:text-lg"></i>
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold text-black">VALION</h1>
            <p className="text-xs text-gray-500 hidden md:block">Life Strategy</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-1 md:space-y-2">
          {items.map((item) => {
            // Active if exact match OR if current path starts with /{item.id}/
            const isActive =
              location.pathname === `/${item.id}` ||
              location.pathname.startsWith(`/${item.id}/`);
            
            return (
              <button
                key={item.id}
                onClick={() => onItemClick?.(item)}
                className={cn(
                  'flex items-center space-x-2 md:space-x-3 px-3 py-2 md:px-4 md:py-3 rounded-lg md:rounded-xl transition-all duration-200 group w-full text-left',
                  isActive
                    ? 'bg-yellow-500 text-black shadow-md'
                    : 'text-gray-600 hover:text-black hover:bg-gray-100'
                )}
              >
                <div className={cn(
                  'w-4 h-4 md:w-5 md:h-5 flex items-center justify-center text-xs md:text-sm',
                  isActive ? 'text-black' : 'text-gray-400 group-hover:text-black'
                )}>
                  <i className={item.icon}></i>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className={cn(
                    'font-medium text-sm md:text-base truncate',
                    isActive ? 'text-black' : 'text-gray-900'
                  )}>
                    {item.name}
                  </div>
                  <div className={cn(
                    'text-xs hidden md:block',
                    isActive ? 'text-black/70' : 'text-gray-500'
                  )}>
                    {item.description}
                  </div>
                </div>
                
                {isActive && (
                  <div className="w-2 h-2 bg-black rounded-full animate-pulse hidden md:block"></div>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
