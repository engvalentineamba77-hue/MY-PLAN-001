import React, { useState } from 'react';
import { Search, CheckCircle, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '../utils/cn';

interface DDItem {
  id: string;
  label: string;
  critical: boolean;
}

interface DDSection {
  id: string;
  title: string;
  icon: string;
  items: DDItem[];
}

const DD_SECTIONS: DDSection[] = [
  {
    id: 'legal',
    title: 'Legal & Title',
    icon: '⚖️',
    items: [
      { id: 'l1', label: 'Confirm property title is free of encumbrances', critical: true },
      { id: 'l2', label: 'Verify Certificate of Occupancy (C of O) or Right of Occupancy', critical: true },
      { id: 'l3', label: 'Check for any pending litigation or disputes on the property', critical: true },
      { id: 'l4', label: 'Confirm seller/landlord has legal authority to sell/lease', critical: true },
      { id: 'l5', label: 'Review all existing leases or tenancy agreements', critical: false },
      { id: 'l6', label: 'Verify land use zoning permits entertainment/commercial use', critical: true },
      { id: 'l7', label: 'Engage a qualified Nigerian property lawyer for title search', critical: true },
    ],
  },
  {
    id: 'structural',
    title: 'Structural & Physical',
    icon: '🏗️',
    items: [
      { id: 's1', label: 'Commission independent structural engineer assessment', critical: true },
      { id: 's2', label: 'Inspect foundation, roof, walls for damage or defects', critical: true },
      { id: 's3', label: 'Assess electrical wiring capacity (3-phase power required)', critical: true },
      { id: 's4', label: 'Evaluate plumbing and drainage systems', critical: false },
      { id: 's5', label: 'Check fire safety compliance and exit routes', critical: true },
      { id: 's6', label: 'Assess acoustic properties and noise insulation needs', critical: false },
      { id: 's7', label: 'Measure actual floor area vs. stated area', critical: false },
      { id: 's8', label: 'Evaluate parking capacity and access roads', critical: false },
    ],
  },
  {
    id: 'financial',
    title: 'Financial',
    icon: '💰',
    items: [
      { id: 'f1', label: 'Obtain independent property valuation from certified valuer', critical: true },
      { id: 'f2', label: 'Verify all property taxes are paid and up to date', critical: true },
      { id: 'f3', label: 'Confirm no outstanding utility bills or service charges', critical: false },
      { id: 'f4', label: 'Review renovation cost estimates from 3+ contractors', critical: true },
      { id: 'f5', label: 'Confirm financing terms and drawdown schedule with lender', critical: true },
      { id: 'f6', label: 'Calculate total acquisition + renovation cost vs. budget', critical: true },
      { id: 'f7', label: 'Model 5-year revenue projections and break-even analysis', critical: false },
    ],
  },
  {
    id: 'regulatory',
    title: 'Regulatory & Permits',
    icon: '📋',
    items: [
      { id: 'r1', label: 'Confirm entertainment venue license requirements (State Ministry)', critical: true },
      { id: 'r2', label: 'Check noise ordinance and operating hours restrictions', critical: true },
      { id: 'r3', label: 'Verify fire service certificate requirements', critical: true },
      { id: 'r4', label: 'Confirm NAFDAC requirements for F&B operations', critical: false },
      { id: 'r5', label: 'Check local government levy and business permit requirements', critical: false },
      { id: 'r6', label: 'Assess environmental impact requirements', critical: false },
    ],
  },
  {
    id: 'market',
    title: 'Market & Commercial',
    icon: '📊',
    items: [
      { id: 'm1', label: 'Conduct foot traffic analysis at peak hours', critical: false },
      { id: 'm2', label: 'Survey 50+ potential customers in the area', critical: false },
      { id: 'm3', label: 'Map all competing venues within 5km radius', critical: false },
      { id: 'm4', label: 'Assess proximity to hotels, restaurants, transport hubs', critical: false },
      { id: 'm5', label: 'Evaluate local talent pool and booking availability', critical: false },
      { id: 'm6', label: 'Confirm anchor partner/sponsor commitment for launch', critical: true },
    ],
  },
];

const DueDiligencePage: React.FC = () => {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['legal']));
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<'all' | 'critical' | 'pending'>('all');

  const allItems = DD_SECTIONS.flatMap(s => s.items);
  const totalItems    = allItems.length;
  const criticalItems = allItems.filter(i => i.critical).length;
  const checkedCount  = checked.size;
  const criticalDone  = allItems.filter(i => i.critical && checked.has(i.id)).length;

  const toggleSection = (id: string) => {
    setOpenSections(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleItem = (id: string) => {
    setChecked(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const getFilteredItems = (items: DDItem[]) => {
    if (filter === 'critical') return items.filter(i => i.critical);
    if (filter === 'pending')  return items.filter(i => !checked.has(i.id));
    return items;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Search className="text-yellow-500" size={28} />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
              Due Diligence Framework
            </h1>
          </div>
          <p className="text-gray-300 text-lg">Comprehensive checklist for venue acquisition</p>
          <div className="flex items-center gap-4 mt-4">
            <div className="bg-yellow-500/20 px-4 py-2 rounded-full text-yellow-400 text-sm font-bold">
              Phase 4 Deliverable ✅
            </div>
            <div className="text-gray-400 text-sm">
              {checkedCount}/{totalItems} items · {criticalDone}/{criticalItems} critical
            </div>
          </div>
          {/* Progress */}
          <div className="w-full bg-gray-700 rounded-full h-2 mt-3">
            <div className="bg-yellow-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${totalItems > 0 ? (checkedCount / totalItems) * 100 : 0}%` }} />
          </div>
        </div>
      </div>

      {/* Critical items warning */}
      {criticalDone < criticalItems && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <div className="font-bold text-red-800">
              {criticalItems - criticalDone} critical items remaining
            </div>
            <div className="text-red-600 text-sm">
              All critical items must be completed before signing any term sheet.
            </div>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-2">
        {[
          { id: 'all',      label: `All (${totalItems})` },
          { id: 'critical', label: `Critical (${criticalItems})` },
          { id: 'pending',  label: `Pending (${totalItems - checkedCount})` },
        ].map(({ id, label }) => (
          <button key={id} onClick={() => setFilter(id as any)}
            className={cn('px-4 py-2 rounded-xl text-sm font-semibold transition-colors',
              filter === id ? 'bg-yellow-500 text-black' : 'bg-white text-gray-600 border border-gray-200 hover:border-yellow-400'
            )}>
            {label}
          </button>
        ))}
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {DD_SECTIONS.map(section => {
          const filteredItems = getFilteredItems(section.items);
          if (filteredItems.length === 0) return null;
          const isOpen = openSections.has(section.id);
          const sectionChecked = section.items.filter(i => checked.has(i.id)).length;

          return (
            <div key={section.id} className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
              <button onClick={() => toggleSection(section.id)}
                className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{section.icon}</span>
                  <div className="text-left">
                    <h3 className="font-black text-black text-lg">{section.title}</h3>
                    <p className="text-gray-500 text-sm">{sectionChecked}/{section.items.length} completed</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {sectionChecked === section.items.length && (
                    <CheckCircle size={20} className="text-green-500" />
                  )}
                  {isOpen ? <ChevronDown size={20} className="text-gray-400" /> : <ChevronRight size={20} className="text-gray-400" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-6 pb-6 border-t border-gray-100 pt-4 space-y-2">
                  {filteredItems.map(item => {
                    const isChecked = checked.has(item.id);
                    return (
                      <div key={item.id} onClick={() => toggleItem(item.id)}
                        className={cn('flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-colors',
                          isChecked ? 'bg-green-50' : 'hover:bg-gray-50'
                        )}>
                        <div className={cn('w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors',
                          isChecked ? 'bg-green-500 border-green-500' : 'border-gray-300'
                        )}>
                          {isChecked && <CheckCircle size={12} className="text-white" />}
                        </div>
                        <div className="flex-1">
                          <span className={cn('text-sm', isChecked ? 'text-green-700 line-through' : 'text-gray-700')}>
                            {item.label}
                          </span>
                          {item.critical && !isChecked && (
                            <span className="ml-2 text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold">CRITICAL</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 text-sm text-yellow-800">
        <strong>📄 Print this checklist:</strong> Use Ctrl+P to save as PDF for your legal and financial advisors.
        This fulfils the <strong>Due Diligence Framework</strong> deliverable for Phase 4 Gate 4.
      </div>
    </div>
  );
};

export default DueDiligencePage;
