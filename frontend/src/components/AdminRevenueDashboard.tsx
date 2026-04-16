import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Users, Calendar, ShieldCheck, Landmark } from 'lucide-react';
import { RevenueReport } from '../types';

interface AdminRevenueDashboardProps {
  report: RevenueReport;
  loading?: boolean;
}

const AdminRevenueDashboard: React.FC<AdminRevenueDashboardProps> = ({ report, loading }) => {
  if (loading) {
    return <div className="animate-pulse bg-gray-100 h-64 rounded-2xl w-full" />;
  }

  const metrics = [
    { label: 'Monthly Income', value: report.monthly_income, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Ticket Revenue', value: report.ticket_revenue, icon: TrendingUp, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Sponsor Value', value: report.sponsor_value, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Venue Fund', value: report.venue_fund, icon: Landmark, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Emergency Fund', value: report.emergency_fund, icon: ShieldCheck, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Event Revenue', value: report.event_revenue, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  const savingsRate = (report.monthly_savings / (report.monthly_income || 1)) * 100;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metrics.map((metric, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${metric.bg} ${metric.color}`}>
                <metric.icon size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{metric.label}</p>
                <h3 className="text-2xl font-bold text-gray-900">₦{metric.value.toLocaleString()}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-lg font-bold text-gray-900">Efficiency Metrics</h4>
            <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">HEALTHY</span>
          </div>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600 font-medium">Monthly Savings Rate</span>
                <span className="font-bold text-gray-900">{savingsRate.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                <div className="bg-yellow-500 h-full transition-all duration-1000" style={{ width: `${Math.min(savingsRate, 100)}%` }} />
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-3">
                <TrendingDown className="text-red-500" size={20} />
                <span className="text-sm font-semibold text-gray-700">Operational Burn</span>
              </div>
              <span className="font-bold text-red-600">₦{report.monthly_expenses.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center">
          <div className="text-center space-y-2">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Total Partnerships Value</p>
            <h2 className="text-5xl font-black text-black">₦{report.sponsor_value.toLocaleString()}</h2>
            <div className="flex items-center justify-center gap-2 text-green-600 font-bold mt-2">
              <TrendingUp size={20} />
              <span>Across {report.total_sponsors} Strategic Partners</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRevenueDashboard;