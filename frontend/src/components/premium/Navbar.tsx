import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useAuth } from '../../contexts/AuthContext';
import { messageApi } from '../../services/api';
import SearchBar from './SearchBar';
import ThemeToggle from '../ThemeToggle';

interface NavbarProps {
  brand?: string;
  children?: React.ReactNode;
}

const Navbar: React.FC<NavbarProps> = ({ brand = 'VALION', children }) => {
  const location = useLocation();
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const [unreadMessages, setUnreadMessages] = useState(0);

  // Poll unread message count every 30 seconds
  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchUnread = async () => {
      try {
        const res = await messageApi.getUnreadCount();
        setUnreadMessages(res.unread_count || 0);
      } catch { /* silent */ }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Brand */}
          <Link to="/" className="text-xl font-bold text-black hover:text-yellow-500 transition-colors duration-200">
            {brand}
          </Link>

          {/* Search — desktop only */}
          <div className="hidden lg:block w-64">
            <SearchBar
              placeholder="Search talents, events..."
              onSearch={(q) => {
                if (!q.trim()) return;
                const path = location.pathname;
                if (path.startsWith('/events'))       navigate(`/events?search=${encodeURIComponent(q.trim())}`);
                else if (path.startsWith('/sponsors')) navigate(`/sponsors?search=${encodeURIComponent(q.trim())}`);
                else                                   navigate(`/talents?search=${encodeURIComponent(q.trim())}`);
              }}
            />
          </div>

          {/* Nav links — desktop only */}
          <div className="hidden lg:flex items-center space-x-1">
            {[
              { to: '/dashboard', label: 'Dashboard' },
              { to: '/talents',   label: 'Talents' },
              { to: '/events',    label: 'Events' },
              { to: '/sponsors',  label: 'Sponsors' },
              { to: '/phases',    label: 'Phases' },
              { to: '/finance',   label: 'Finance' },
            ].map(({ to, label }) => (
              <NavLink key={to} to={to} isActive={location.pathname.startsWith(to)}>
                {label}
              </NavLink>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-2">
            <ThemeToggle />

            {/* Messages icon with unread badge */}
            {isAuthenticated && (
              <button
                onClick={() => navigate('/messages')}
                className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label={`Messages${unreadMessages > 0 ? ` (${unreadMessages} unread)` : ''}`}
              >
                <MessageCircle size={20} className="text-gray-600" />
                {unreadMessages > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 text-black text-xs font-black rounded-full flex items-center justify-center">
                    {unreadMessages > 9 ? '9+' : unreadMessages}
                  </span>
                )}
              </button>
            )}

            {children}

            {isAuthenticated && (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate('/my-tickets')}
                  className="text-sm text-gray-600 hidden md:block font-medium truncate max-w-[120px] hover:text-yellow-600 transition-colors"
                  title="My Tickets"
                >
                  {user?.name}
                </button>
                <button
                  onClick={handleLogout}
                  className="px-3 py-2 text-sm font-medium text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

interface NavLinkProps {
  to: string;
  children: React.ReactNode;
  isActive?: boolean;
}

const NavLink: React.FC<NavLinkProps> = ({ to, children, isActive }) => (
  <Link
    to={to}
    className={cn(
      'px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
      isActive ? 'bg-yellow-500 text-black' : 'text-gray-600 hover:text-black hover:bg-gray-100'
    )}
  >
    {children}
  </Link>
);

export default Navbar;
