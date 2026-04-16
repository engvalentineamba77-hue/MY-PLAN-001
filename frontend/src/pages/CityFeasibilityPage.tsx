import React, { useState } from 'react';
import { MapPin, TrendingUp, Users, DollarSign, CheckCircle, XCircle, Target } from 'lucide-react';
import { useCities } from '../hooks/useApi';
import { cn } from '../utils/cn';

const CITY_DETAILS: Record<string, {
  advantages: string[];
  challenges: string[];
  strategy: string;
  market_value: string;
  growth_rate: string;
  target_capacity: number;
  roi_range: string;
  year1_revenue: string;
}> = {
  akwa_ibom: {
    advantages: [
      'Strong tourism industry — Calabar Carnival draws millions annually',
      'Government support for entertainment',
      'Growing hospitality sector with 15+ hotels',
      'Coastal location appeal',
      'Low crime rate, good security',
      'Mid-size venue gap: 85% underserved',
    ],
    challenges: [
      'Limited existing large entertainment venues',
      'Transportation infrastructure gaps',
      'Market education needed',
      'Seasonal tourism fluctuations',
    ],
    strategy: 'Partner with tourism board, focus on cultural events, leverage holiday seasons, build local artist community.',
    market_value: '$45M annually',
    growth_rate: '12% year-over-year',
    target_capacity: 500,
    roi_range: '45–70%',
    year1_revenue: '₦550K–₦850K',
  },
  ibadan: {
    advantages: [
      'Large youth & student population — 300K+ students',
      'Multiple universities nearby (UI, LAUTECH, etc.)',
      'Cultural heritage and arts scene',
      'Lower operating costs vs Lagos',
      'Growing middle class (10% annual growth)',
      'Mid-size entertainment venues: 90% underserved',
    ],
    challenges: [
      'Competition from Lagos proximity',
      'Limited corporate event market',
      'Infrastructure gaps in some areas',
      'Traffic congestion',
    ],
    strategy: 'Target student market, cultural programming, affordable pricing, community partnerships.',
    market_value: '$85M annually',
    growth_rate: '15% year-over-year',
    target_capacity: 750,
    roi_range: '55–85%',
    year1_revenue: '₦900K–₦1.375M',
  },
};

const CityFeasibilityPage: React.FC = () => {
  const { data: citiesData, loading } = useCities();
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  const cities = citiesData?.data || [];
  const selected = cities.find((c: any) => c.id === selectedCity);
  const details = selectedCity ? CITY_DETAILS[selectedCity] : null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="text-yellow-500" size={28} />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
              City Feasibility Hub
            </h1>
          </div>
          <p className="text-gray-300 text-lg">Market analysis for Roar Arena venue expansion</p>
          <div className="flex gap-6 mt-4 text-sm">
            <span className="text-gray-400">Primary targets: <span className="text-yellow-400 font-semibold">Akwa Ibom & Ibadan</span></span>
            <span className="text-gray-400">Combined market: <span className="text-yellow-400 font-semibold">$130M+/year</span></span>
          </div>
        </div>
      </div>

      {/* City Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cities.map((city: any) => {
            const det = CITY_DETAILS[city.id];
            const isSelected = selectedCity === city.id;
            return (
              <div
                key={city.id}
                onClick={() => setSelectedCity(isSelected ? null : city.id)}
                className={cn(
                  'bg-white rounded-2xl shadow-lg p-6 cursor-pointer transition-all duration-300 border-2',
                  isSelected ? 'border-yellow-500 shadow-xl -translate-y-1' : 'border-transparent hover:border-yellow-200 hover:shadow-xl'
                )}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-black text-black">{city.name}</h3>
                    <p className="text-gray-500 text-sm mt-1">
                      Population: {(city.population || 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-black text-yellow-500">{city.feasibility_score}</div>
                    <div className="text-xs text-gray-400 font-semibold uppercase">Feasibility</div>
                  </div>
                </div>

                {/* Score bar */}
                <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                  <div
                    className="bg-gradient-to-r from-yellow-500 to-yellow-400 h-3 rounded-full transition-all duration-700"
                    style={{ width: `${city.feasibility_score}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Est. Setup Cost</div>
                    <div className="font-black text-black">₦{(city.estimated_setup_cost || 0).toLocaleString()}</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Monthly Revenue</div>
                    <div className="font-black text-black">₦{(city.projected_monthly_revenue || 0).toLocaleString()}</div>
                  </div>
                  {det && (
                    <>
                      <div className="bg-yellow-50 rounded-xl p-3">
                        <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Market Value</div>
                        <div className="font-black text-yellow-700">{det.market_value}</div>
                      </div>
                      <div className="bg-green-50 rounded-xl p-3">
                        <div className="text-xs text-gray-500 font-semibold uppercase mb-1">ROI Range</div>
                        <div className="font-black text-green-700">{det.roi_range}</div>
                      </div>
                    </>
                  )}
                </div>

                <div className="mt-3 text-xs text-gray-400 text-center">
                  {isSelected ? 'Click to collapse ▲' : 'Click for full analysis ▼'}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detailed Analysis Panel */}
      {selected && details && (
        <div className="bg-white rounded-2xl shadow-lg p-8 space-y-6 border-2 border-yellow-200">
          <div className="flex items-center gap-3">
            <Target className="text-yellow-500" size={24} />
            <h2 className="text-2xl font-black text-black">{selected.name} — Full Analysis</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Advantages */}
            <div>
              <h3 className="font-bold text-black mb-3 flex items-center gap-2">
                <CheckCircle size={18} className="text-green-500" /> Advantages
              </h3>
              <ul className="space-y-2">
                {details.advantages.map((a, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>

            {/* Challenges */}
            <div>
              <h3 className="font-bold text-black mb-3 flex items-center gap-2">
                <XCircle size={18} className="text-red-500" /> Challenges
              </h3>
              <ul className="space-y-2">
                {details.challenges.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <div className="w-1.5 h-1.5 bg-red-400 rounded-full mt-2 flex-shrink-0" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: TrendingUp, label: 'Growth Rate',      value: details.growth_rate,      color: 'text-green-600' },
              { icon: Users,      label: 'Target Capacity',  value: `${details.target_capacity} seats`, color: 'text-blue-600' },
              { icon: DollarSign, label: 'Year 1 Revenue',   value: details.year1_revenue,    color: 'text-yellow-600' },
              { icon: Target,     label: 'ROI Range',        value: details.roi_range,        color: 'text-purple-600' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-4 text-center">
                <Icon size={20} className={cn('mx-auto mb-2', color)} />
                <div className={cn('text-lg font-black', color)}>{value}</div>
                <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
              </div>
            ))}
          </div>

          {/* Strategy */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5">
            <h3 className="font-bold text-black mb-2">Recommended Strategy</h3>
            <p className="text-gray-700 text-sm leading-relaxed">{details.strategy}</p>
          </div>
        </div>
      )}

      {/* Comparison Table */}
      {cities.length >= 2 && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-bold text-black">Side-by-Side Comparison</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Metric</th>
                  {cities.map((c: any) => (
                    <th key={c.id} className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">{c.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[
                  { label: 'Feasibility Score', key: 'feasibility_score', format: (v: any) => `${v}/100` },
                  { label: 'Population',         key: 'population',         format: (v: any) => (v||0).toLocaleString() },
                  { label: 'Setup Cost',         key: 'estimated_setup_cost', format: (v: any) => `₦${(v||0).toLocaleString()}` },
                  { label: 'Monthly Revenue',    key: 'projected_monthly_revenue', format: (v: any) => `₦${(v||0).toLocaleString()}` },
                ].map(({ label, key, format }) => (
                  <tr key={label} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-medium text-gray-700">{label}</td>
                    {cities.map((c: any) => (
                      <td key={c.id} className="px-6 py-3 font-bold text-black">{format(c[key])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CityFeasibilityPage;
