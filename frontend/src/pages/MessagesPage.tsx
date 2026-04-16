import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useConversations } from '../hooks/useApi';
import { messageApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { clearCache } from '../hooks/useApi';
import { cn } from '../utils/cn';
import type { Message, Conversation } from '../types';

const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const { data: convsData, loading: convsLoading, refetch: refetchConvs } = useConversations();
  const conversations: Conversation[] = convsData?.data || [];

  const [activeUserId, setActiveUserId] = useState<number | null>(null);
  const [thread, setThread] = useState<Message[]>([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadThread = async (userId: number) => {
    setThreadLoading(true);
    try {
      const res = await messageApi.getThread(userId);
      setThread(res.data || []);
    } catch { toast.error('Failed to load messages'); }
    finally { setThreadLoading(false); }
  };

  // Poll for new messages every 10 seconds when a thread is open
  useEffect(() => {
    if (!activeUserId) return;
    const interval = setInterval(async () => {
      try {
        const res = await messageApi.getThread(activeUserId);
        setThread(res.data || []);
      } catch { /* silent */ }
    }, 10000);
    return () => clearInterval(interval);
  }, [activeUserId]);

  const handleSelectConversation = (userId: number) => {
    setActiveUserId(userId);
    loadThread(userId);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeUserId) return;
    setSending(true);
    try {
      const msg = await messageApi.sendMessage(activeUserId, newMessage.trim());
      setThread(prev => [...prev, msg]);
      setNewMessage('');
      clearCache('conversations');
      refetchConvs();
    } catch { toast.error('Failed to send message'); }
    finally { setSending(false); }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread]);

  const activeConv = conversations.find(c => c.user_id === activeUserId);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-3xl font-bold text-black">Messages</h2>
        <p className="text-gray-600 mt-1">Direct messaging with platform users</p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden" style={{ height: '70vh' }}>
        <div className="flex h-full">
          {/* Conversation list */}
          <div className="w-72 border-r border-gray-100 flex flex-col flex-shrink-0">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-bold text-black text-sm uppercase tracking-wide">Conversations</h3>
            </div>
            <div className="flex-1 overflow-y-auto">
              {convsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-500" />
                </div>
              ) : conversations.length === 0 ? (
                <div className="p-6 text-center">
                  <MessageCircle size={32} className="text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">No conversations yet</p>
                </div>
              ) : (
                conversations.map(conv => (
                  <button
                    key={conv.user_id}
                    onClick={() => handleSelectConversation(conv.user_id)}
                    className={cn(
                      'w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50',
                      activeUserId === conv.user_id ? 'bg-yellow-50 border-l-4 border-l-yellow-500' : ''
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-black text-sm font-bold">
                            {conv.user_name?.charAt(0)?.toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="font-semibold text-black text-sm">{conv.user_name}</div>
                          <div className="text-xs text-gray-400">
                            {new Date(conv.last_message_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      {conv.unread_count > 0 && (
                        <span className="bg-yellow-500 text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                          {conv.unread_count}
                        </span>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Thread */}
          <div className="flex-1 flex flex-col">
            {activeUserId ? (
              <>
                {/* Thread header */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                    <span className="text-black text-sm font-bold">
                      {activeConv?.user_name?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="font-bold text-black">{activeConv?.user_name}</div>
                    <div className="text-xs text-gray-400">User #{activeUserId}</div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-3">
                  {threadLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-500" />
                    </div>
                  ) : thread.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-sm">No messages yet. Say hello!</div>
                  ) : (
                    thread.map(msg => {
                      const isMe = msg.sender_id === user?.id;
                      return (
                        <div key={msg.id} className={cn('flex', isMe ? 'justify-end' : 'justify-start')}>
                          <div className={cn(
                            'max-w-xs lg:max-w-md px-4 py-2 rounded-2xl text-sm',
                            isMe
                              ? 'bg-yellow-500 text-black rounded-br-sm'
                              : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                          )}>
                            <p>{msg.content}</p>
                            <p className={cn('text-xs mt-1', isMe ? 'text-black/60' : 'text-gray-400')}>
                              {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSend} className="px-6 py-4 border-t border-gray-100 flex gap-3">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                  />
                  <button
                    type="submit"
                    disabled={sending || !newMessage.trim()}
                    className="bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black p-2 rounded-xl transition-colors"
                  >
                    <Send size={18} />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle size={48} className="text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-400 font-medium">Select a conversation to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;
