import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Users, TrendingUp, Shield, CheckCircle, XCircle, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAdminOverview, useRevenueReport } from '../hooks/useApi';
import { adminApi, talentApi } from '../services/api';
import { clearCache } from '../hooks/useApi';
import { cn } from '../utils/cn';
import AdminRevenueDashboard from '../components/AdminRevenueDashboard';

const AdminDashboard: React.FC = () => {
  const { data: overview, loading: ovLoading, refetch: refetchOverview } = useAdminOverview();
  const { data: revenue, loading: revLoading } = useRevenueReport();
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'talents' | 'revenue'>('overview');
  const [users, setUsers] = useState<any[]>([]);
  const [talents, setTalents] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [talentsLoading, setTalentsLoading] = useState(false);

  const loadUsers = async () => {
    setUsersLoading(true);
    try {
      const res = await adminApi.getUsers({ limit: 50 });
      setUsers(res.data || []);
    } catch { toast.error('Failed to load users'); }
    finally { setUsersLoading(false); }
  };

  const loadTalents = async () => {
    setTalentsLoading(true);
    try {
      const res = await talentApi.getTalents({ limit: 50 });
      setTalents(res.data || []);
    } catch { toast.error('Failed to load talents'); }
    finally { setTalentsLoading(false); }
  };

  const handleTabChange = (tab: typeof activeTab) => {
    setActiveTab(tab);
    if (tab === 'users'    && users.length === 0)   loadUsers();
    if (tab === 'talents'  && talents.length === 0) loadTalents();
  };

  const handleToggleUser = async (id: number, name: string) => {
    try {
      await adminApi.toggleUser(id);
      toast.success(`${name} status updated`);
      loadUsers();
      refetchOverview();
    } catch { toast.error('Failed to update user'); }
  };

  const handleVerifyTalent = async (id: number, name: string) => {
    try {
      await adminApi.verifyTalent(id);
      clearCache('talents_');
      toast.success(`${name} verified`);
      loadTalents();
      refetchOverview();
    } catch { toast.error('Failed to verify talent'); }
  };

  if (ovLoading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500" />
    </div>
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Shield },
    { id: 'users',    label: 'Users',    icon: Users },
    { id: 'talents',  label: 'Talents',  icon: Star },
    { id: 'revenue',  label: 'Revenue',  icon: TrendingUp },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/dashboard" className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold text-black">Admin Dashboard</h2>
          <p className="text-gray-600 mt-1">Platform management & oversight</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => handleTabChange(id)}
            className={cn('flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors',
              activeTab === id ? 'border-yellow-500 text-black' : 'border-transparent text-gray-500 hover:text-black'
            )}>
            <Icon size={16} />{label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Total Users',    value: overview.users.total,      color: 'bg-blue-500' },
              { label: 'Active Talents', value: overview.talents.total,    color: 'bg-yellow-500' },
              { label: 'Verified',       value: overview.talents.verified, color: 'bg-green-500' },
              { label: 'Events',         value: overview.events.total,     color: 'bg-purple-500' },
              { label: 'Sponsors',       value: overview.sponsors.active,  color: 'bg-indigo-500' },
              { label: 'Reviews',        value: overview.reviews.total,    color: 'bg-pink-500' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-white rounded-2xl shadow-sm p-4 text-center">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2', color)}>
                  <span className="text-white text-lg font-black">{value}</span>
                </div>
                <p className="text-xs text-gray-500 font-semibold uppercase">{label}</p>
              </div>
            ))}
          </div>

          {/* User breakdown */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="font-bold text-black mb-4">User Roles</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Admins',   value: overview.users.admins,   color: 'text-red-600' },
                { label: 'Talents',  value: overview.users.talents,  color: 'text-yellow-600' },
                { label: 'Sponsors', value: overview.users.sponsors, color: 'text-purple-600' },
                { label: 'Regular',  value: overview.users.regular,  color: 'text-blue-600' },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-gray-50 rounded-xl p-4 text-center">
                  <div className={cn('text-3xl font-black', color)}>{value}</div>
                  <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Event & Ticket stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h3 className="font-bold text-black mb-4">Events</h3>
              <div className="space-y-3">
                {[
                  { label: 'Total Events',     value: overview.events.total },
                  { label: 'Upcoming',         value: overview.events.upcoming },
                  { label: 'Completed',        value: overview.events.completed },
                  { label: 'Total Revenue',    value: `₦${Number(overview.events.revenue).toLocaleString()}` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                    <span className="text-sm text-gray-600">{label}</span>
                    <span className="font-bold text-black">{value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h3 className="font-bold text-black mb-4">Tickets & Reviews</h3>
              <div className="space-y-3">
                {[
                  { label: 'Total Tickets',    value: overview.tickets.total },
                  { label: 'Confirmed',        value: overview.tickets.confirmed },
                  { label: 'Ticket Revenue',   value: `₦${Number(overview.tickets.revenue).toLocaleString()}` },
                  { label: 'Avg Rating',       value: `${overview.reviews.avg_rating} ⭐` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                    <span className="text-sm text-gray-600">{label}</span>
                    <span className="font-bold text-black">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {usersLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500" />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Name', 'Email', 'Role', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user: any) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-black">{user.name}</td>
                    <td className="px-4 py-3 text-gray-600">{user.email}</td>
                    <td className="px-4 py-3">
                      <span className={cn('px-2 py-1 rounded-full text-xs font-bold capitalize',
                        user.role === 'admin'   ? 'bg-red-100 text-red-700' :
                        user.role === 'talent'  ? 'bg-yellow-100 text-yellow-700' :
                        user.role === 'sponsor' ? 'bg-purple-100 text-purple-700' :
                        'bg-gray-100 text-gray-700'
                      )}>{user.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('flex items-center gap-1 text-xs font-semibold',
                        user.active ? 'text-green-600' : 'text-red-600'
                      )}>
                        {user.active ? <CheckCircle size={14} /> : <XCircle size={14} />}
                        {user.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggleUser(user.id, user.name)}
                        className={cn('px-3 py-1 rounded-lg text-xs font-bold transition-colors',
                          user.active
                            ? 'bg-red-50 text-red-600 hover:bg-red-100'
                            : 'bg-green-50 text-green-600 hover:bg-green-100'
                        )}
                      >
                        {user.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No users found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Talents Tab */}
      {activeTab === 'talents' && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {talentsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500" />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Stage Name', 'Category', 'Rating', 'Events', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {talents.map((talent: any) => (
                  <tr key={talent.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-black">{talent.stage_name}</td>
                    <td className="px-4 py-3 text-gray-600 capitalize">{talent.category?.replace('_', ' ')}</td>
                    <td className="px-4 py-3 text-yellow-600 font-bold">{talent.rating} ⭐</td>
                    <td className="px-4 py-3 text-gray-600">{talent.events_count}</td>
                    <td className="px-4 py-3">
                      <span className={cn('flex items-center gap-1 text-xs font-semibold',
                        talent.verified ? 'text-green-600' : 'text-orange-500'
                      )}>
                        {talent.verified ? <CheckCircle size={14} /> : <XCircle size={14} />}
                        {talent.verified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {!talent.verified && (
                        <button
                          onClick={() => handleVerifyTalent(talent.id, talent.stage_name)}
                          className="px-3 py-1 rounded-lg text-xs font-bold bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                        >
                          Verify
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {talents.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No talents found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Revenue Tab */}
      {activeTab === 'revenue' && (
        <AdminRevenueDashboard report={revenue!} loading={revLoading} />
      )}
    </div>
  );
};

export default AdminDashboard;
