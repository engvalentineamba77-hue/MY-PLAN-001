import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTalents, useEvents, useSponsors } from '../hooks/useApi';
import Card, { CardBody } from './premium/Card';
import { Users, Calendar, Briefcase, ShieldCheck, Zap, TrendingUp, Activity } from 'lucide-react';

const DashboardSummary: React.FC = () => {
  const navigate = useNavigate();
  const { data: talentsData, loading: loadingTalents } = useTalents();
  const { data: eventsData,  loading: loadingEvents  } = useEvents();
  const { data: sponsorsData, loading: loadingSponsors } = useSponsors();

  const isLoading = loadingTalents || loadingEvents || loadingSponsors;

  const totalTalents    = talentsData?.data?.length ?? 0;
  const verifiedTalents = talentsData?.data?.filter(t => t.verified).length ?? 0;
  const activeEvents    = (eventsData?.data || []).filter(
    (e: any) => e.status === 'upcoming' || e.status === 'ongoing'
  ).length;
  const totalSponsors   = sponsorsData?.length ?? 0;
  const readinessRate   = totalTalents > 0 ? Math.round((verifiedTalents / totalTalents) * 100) : 0;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-gray-100 animate-pulse rounded-2xl border border-gray-200" />
        ))}
      </div>
    );
  }

  const stats = [
    {
      label: 'Total Talents',
      value: totalTalents,
      subtext: `${verifiedTalents} Verified`,
      icon: Users,
      color: 'text-yellow-500',
      borderColor: 'border-yellow-500',
    },
    {
      label: 'Active Events',
      value: activeEvents,
      subtext: 'Upcoming / Ongoing',
      icon: Calendar,
      color: 'text-white',
      bg: 'bg-black',
      borderColor: 'border-black',
    },
    {
      label: 'Verified Rate',
      value: `${readinessRate}%`,
      subtext: 'Talent Verification',
      icon: ShieldCheck,
      color: 'text-green-600',
      borderColor: 'border-green-600',
    },
    {
      label: 'Sponsors',
      value: totalSponsors,
      subtext: 'Active Partners',
      icon: Briefcase,
      color: 'text-blue-600',
      borderColor: 'border-blue-600',
    },
  ];

  return (
    <div className="p-6">
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Activity className="text-yellow-500 animate-pulse" size={24} />
          <h1 className="text-3xl font-black text-black uppercase tracking-tighter">
            Strategy <span className="text-yellow-500">Dashboard</span>
          </h1>
        </div>
        <p className="text-gray-500 font-medium font-mono text-sm">SYSTEM STATUS: OPTIMAL // VALION STRATEGY PLATFORM</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => (
          <Card key={idx} variant="elevated" className={`border-t-4 ${stat.borderColor}`}>
            <CardBody className={`flex items-center justify-between p-5 ${stat.bg || ''}`}>
              <div>
                <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${stat.bg ? 'text-gray-400' : 'text-gray-500'}`}>
                  {stat.label}
                </p>
                <h2 className={`text-3xl font-black leading-none mb-1 ${stat.bg ? 'text-white' : 'text-black'}`}>
                  {stat.value}
                </h2>
                <p className="text-[10px] font-bold text-gray-400 uppercase">{stat.subtext}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg ? 'bg-white/10' : 'bg-gray-50'}`}>
                <stat.icon size={24} className={stat.color} />
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="glass" className="p-6 flex items-center justify-between border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="bg-yellow-500 p-3 rounded-full text-black">
              <Zap size={20} fill="currentColor" />
            </div>
            <div>
              <h4 className="font-black uppercase text-sm tracking-tight">Add Talent</h4>
              <p className="text-xs text-gray-500">Register a new talent to the platform</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/talents/add')}
            className="bg-black text-white px-4 py-2 rounded-lg text-xs font-black uppercase hover:bg-yellow-500 hover:text-black transition-all"
          >
            Add
          </button>
        </Card>

        <Card variant="glass" className="p-6 flex items-center justify-between border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="bg-black p-3 rounded-full text-yellow-500">
              <TrendingUp size={20} />
            </div>
            <div>
              <h4 className="font-black uppercase text-sm tracking-tight">View Analytics</h4>
              <p className="text-xs text-gray-500">Platform performance and metrics</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/analytics')}
            className="border-2 border-black text-black px-4 py-2 rounded-lg text-xs font-black uppercase hover:bg-black hover:text-white transition-all"
          >
            View
          </button>
        </Card>
      </div>
    </div>
  );
};

export default DashboardSummary;
