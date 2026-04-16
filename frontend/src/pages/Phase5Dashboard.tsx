import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Scale, ArrowRight, Building, GraduationCap, Leaf, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { cn } from '../utils/cn';
import { usePhase5Summary } from '../hooks/useApi';

const Phase5Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { data: summary, loading } = usePhase5Summary();

  const gateChecks = [
    { label: 'Governance charter established', met: !!(summary && summary.governance.approved > 0), route: '/governance' },
    { label: 'Scaling blueprint validated',    met: !!(summary && summary.scale.venues > 0),        route: '/scaling' },
    { label: 'Education fund operational',     met: !!(summary && summary.governance.education > 0),route: '/education' },
    { label: 'Gate 5 readiness',               met: !!(summary && summary.gate5_ready),             route: '/phase4' },
  ];

  const gatesMet = gateChecks.filter(g => g.met).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Scale className="text-yellow-500" size={28} />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
              Phase 5: Governance & Scaling
            </h1>
          </div>
          <p className="text-gray-300 text-lg">Multi-site expansion, governance, and community impact</p>
          <div className="flex items-center gap-3 mt-4">
            <div className={cn('flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold',
              gatesMet === 4 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
            )}>
              {gatesMet === 4 ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
              Gate 5: {gatesMet}/4 requirements met
            </div>
          </div>
        </div>
      </div>

      {/* Gate 5 Requirements */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-black text-black mb-4">Gate 5 Requirements</h2>
        <div className="space-y-3">
          {gateChecks.map(({ label, met, route }) => (
            <div key={label} onClick={() => navigate(route)}
              className="flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-md"
              style={{ borderColor: met ? '#22c55e' : '#e5e7eb', background: met ? '#f0fdf4' : '#fafafa' }}>
              <div className="flex items-center gap-3">
                {met
                  ? <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
                  : <AlertCircle size={20} className="text-yellow-500 flex-shrink-0" />
                }
                <span className={cn('font-semibold', met ? 'text-green-700' : 'text-gray-700')}>{label}</span>
              </div>
              <ArrowRight size={16} className="text-gray-400" />
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Governance items',      value: summary?.governance.total ?? 0,     icon: CheckCircle,   color: 'text-blue-600',   bg: 'bg-blue-50'   },
          { label: 'Education initiatives', value: summary?.governance.education ?? 0, icon: GraduationCap, color: 'text-green-600',  bg: 'bg-green-50'  },
          { label: 'Scale events',          value: summary?.scale.events ?? 0,         icon: TrendingUp,    color: 'text-yellow-600', bg: 'bg-yellow-50' },
          { label: 'Venue sites',           value: summary?.scale.venues ?? 0,         icon: Building,      color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={cn('rounded-xl p-4', bg)}>
            <div className="flex items-center gap-2 mb-2">
              <Icon className={color} size={20} />
              <p className="text-sm font-semibold text-gray-600">{label}</p>
            </div>
            <p className="text-2xl font-black text-black">{value}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-50 rounded-2xl p-6">
        <h3 className="text-lg font-black text-black mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { path: '/governance',      icon: Scale,         label: 'Governance Charter',  desc: 'Corporate governance & structure' },
            { path: '/scaling',         icon: Building,      label: 'Scaling Blueprint',   desc: 'Multi-site expansion roadmap' },
            { path: '/education',       icon: GraduationCap, label: 'Education Fund',      desc: 'Community programs tracker' },
            { path: '/revenue-streams', icon: TrendingUp,    label: 'Revenue Streams',     desc: 'Revenue implementation tracker' },
            { path: '/financial-audits',icon: Leaf,          label: 'Financial Audits',    desc: 'Audit & compliance framework' },
            { path: '/phase4',          icon: Leaf,          label: 'Review Phase 4',      desc: 'Check build-out and revenue readiness' },
          ].map(({ path, icon: Icon, label, desc }) => (
            <button key={path} onClick={() => navigate(path)}
              className="text-left p-4 bg-white rounded-xl border-2 border-gray-200 hover:border-yellow-500 transition-all">
              <div className="flex items-center gap-2 mb-1">
                <Icon size={18} className="text-yellow-600" />
                <span className="font-bold text-black">{label}</span>
              </div>
              <p className="text-sm text-gray-600">{desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Phase5Dashboard;
