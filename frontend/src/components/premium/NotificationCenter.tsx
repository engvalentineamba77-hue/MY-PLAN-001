import React, { useState, useEffect, useCallback } from 'react';
import { cn } from '../../utils/cn';
import Button from './Button';

export interface AppNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
}

// Simple event bus — works without Redux
type Listener = (n: AppNotification) => void;
const listeners: Listener[] = [];

export const notificationBus = {
  emit(notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) {
    const n: AppNotification = {
      ...notification,
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      timestamp: Date.now(),
      read: false,
    };
    listeners.forEach(l => l(n));
  },
  subscribe(listener: Listener) {
    listeners.push(listener);
    return () => {
      const idx = listeners.indexOf(listener);
      if (idx > -1) listeners.splice(idx, 1);
    };
  },
};

const NotificationCenter: React.FC = () => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    return notificationBus.subscribe(n => {
      setNotifications(prev => [n, ...prev].slice(0, 50));
    });
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const remove = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAll = useCallback(() => setNotifications([]), []);

  const getIcon = (type: string) => ({
    success: 'fas fa-check-circle text-green-500',
    error:   'fas fa-exclamation-circle text-red-500',
    warning: 'fas fa-exclamation-triangle text-yellow-500',
    info:    'fas fa-info-circle text-blue-500',
  }[type] || 'fas fa-info-circle text-gray-500');

  const formatTime = (ts: number) => {
    const diff = now - ts;
    if (diff < 60000)   return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
      >
        <i className="fas fa-bell text-black text-xl"></i>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-500 text-black text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-96 bg-white border border-gray-200 rounded-xl shadow-2xl z-50 max-h-96 overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-gray-200">
              <h3 className="font-bold text-black">Notifications</h3>
              <div className="flex items-center space-x-2">
                {notifications.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearAll}>Clear All</Button>
                )}
                <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600" aria-label="Close">
                  <i className="fas fa-times"></i>
                </button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <i className="fas fa-bell-slash text-4xl text-gray-300 mb-3"></i>
                  <p className="text-gray-500 text-sm">No notifications</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {notifications.map(n => (
                    <div
                      key={n.id}
                      className={cn('p-4 hover:bg-gray-50 cursor-pointer transition-colors', !n.read && 'bg-yellow-50')}
                      onClick={() => markRead(n.id)}
                    >
                      <div className="flex items-start space-x-3">
                        <i className={cn('mt-0.5 text-sm', getIcon(n.type))}></i>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <p className="font-medium text-black text-sm">{n.title}</p>
                            <button
                              onClick={e => { e.stopPropagation(); remove(n.id); }}
                              className="ml-2 text-gray-400 hover:text-gray-600"
                              aria-label="Remove"
                            >
                              <i className="fas fa-times text-xs"></i>
                            </button>
                          </div>
                          <p className="text-gray-600 text-sm mt-0.5">{n.message}</p>
                          <p className="text-xs text-gray-400 mt-1">{formatTime(n.timestamp)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationCenter;
