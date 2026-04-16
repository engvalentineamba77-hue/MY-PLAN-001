import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronRight, CheckCircle } from 'lucide-react';
import { cn } from '../utils/cn';

interface Section {
  id: string;
  title: string;
  icon: string;
  content: { heading: string; items: string[] }[];
}

const PLAYBOOK_SECTIONS: Section[] = [
  {
    id: 'pre-event',
    title: 'Pre-Event Operations',
    icon: '📋',
    content: [
      {
        heading: 'Venue Setup (48 hours before)',
        items: [
          'Confirm all technical equipment: PA system, lighting rig, stage monitors',
          'Test power supply and backup generator',
          'Coordinate with caterers for F&B setup',
          'Brief security team on entry points and capacity limits',
          'Set up ticketing/check-in stations (2 minimum for 500+ capacity)',
          'Confirm parking arrangements and traffic management',
        ],
      },
      {
        heading: 'Talent Coordination (24 hours before)',
        items: [
          'Confirm arrival times and soundcheck schedule',
          'Provide dressing room assignments and rider requirements',
          'Share emergency contact list with all performers',
          'Confirm payment terms and method',
          'Brief MC/host on running order and timing',
        ],
      },
      {
        heading: 'Marketing & Ticketing',
        items: [
          'Send final reminder to ticket holders (email/SMS)',
          'Confirm ticket scan system is operational',
          'Prepare guest list and VIP access passes',
          'Set up social media live coverage plan',
          'Confirm media/press accreditation',
        ],
      },
    ],
  },
  {
    id: 'event-day',
    title: 'Event Day Operations',
    icon: '🎭',
    content: [
      {
        heading: 'Doors Open Protocol',
        items: [
          'Open doors 60 minutes before show time',
          'Station staff at all entry points with scanners',
          'Activate F&B stations and bar service',
          'Ensure first aid station is staffed',
          'Monitor crowd flow and capacity in real-time',
          'Keep 10% capacity buffer for safety',
        ],
      },
      {
        heading: 'Show Management',
        items: [
          'Maintain running order — maximum 15-minute delays',
          'Coordinate stage manager with performers',
          'Monitor sound levels (max 85dB for 4+ hour events)',
          'Document any incidents in the incident log',
          'Manage VIP area separately from general admission',
        ],
      },
      {
        heading: 'Revenue Operations',
        items: [
          'Reconcile ticket sales at door close',
          'Monitor F&B sales and restock as needed',
          'Collect merchandise revenue separately',
          'Secure cash float and card terminals',
          'Issue receipts for all vendor payments',
        ],
      },
    ],
  },
  {
    id: 'post-event',
    title: 'Post-Event Operations',
    icon: '📊',
    content: [
      {
        heading: 'Venue Closedown',
        items: [
          'Complete crowd evacuation within 30 minutes of show end',
          'Secure all equipment and lock storage areas',
          'Conduct venue walkthrough for damage assessment',
          'Collect all lost property and log items',
          'Brief cleaning crew on areas requiring attention',
        ],
      },
      {
        heading: 'Financial Reconciliation (within 24 hours)',
        items: [
          'Reconcile ticket revenue vs. Paystack dashboard',
          'Count and bank all cash receipts',
          'Process talent and vendor payments',
          'Calculate event P&L (revenue - costs)',
          'Update Finance Console with actual figures',
        ],
      },
      {
        heading: 'Review & Improvement',
        items: [
          'Collect audience feedback (NPS survey via email)',
          'Debrief with core team within 48 hours',
          'Document lessons learned in event log',
          'Update talent ratings based on performance',
          'Plan follow-up marketing for next event',
        ],
      },
    ],
  },
  {
    id: 'safety',
    title: 'Safety & Compliance',
    icon: '🛡️',
    content: [
      {
        heading: 'Regulatory Requirements (Nigeria)',
        items: [
          'Obtain event permit from State Ministry of Culture',
          'Register with LASAA (Lagos) or state equivalent for outdoor events',
          'Ensure public liability insurance is active',
          'Comply with NAFDAC regulations for F&B',
          'Fire safety certificate from State Fire Service',
          'Noise permit if event runs past 10pm',
        ],
      },
      {
        heading: 'Emergency Procedures',
        items: [
          'Emergency exits clearly marked and unobstructed',
          'First aid kit and trained first aider on site',
          'Emergency contact list posted at all stations',
          'Evacuation plan rehearsed with all staff',
          'Direct line to nearest hospital: [Insert number]',
          'Police liaison contact for crowd control',
        ],
      },
    ],
  },
  {
    id: 'staffing',
    title: 'Staffing Model',
    icon: '👥',
    content: [
      {
        heading: 'Core Team (per event)',
        items: [
          'Event Manager (1) — overall coordination',
          'Stage Manager (1) — performer liaison',
          'Front of House Manager (1) — audience experience',
          'Security Lead (1) + Security Staff (1 per 50 guests)',
          'Ticketing Staff (2 minimum)',
          'F&B Supervisor (1) + Bar Staff (1 per 100 guests)',
          'Technical Crew: Sound (1), Lighting (1)',
          'First Aider (1 certified)',
        ],
      },
      {
        heading: 'Staffing Costs (Estimates)',
        items: [
          'Event Manager: ₦50,000/event',
          'Security (10 staff): ₦150,000/event',
          'Technical Crew: ₦80,000/event',
          'F&B Staff (5): ₦75,000/event',
          'Ticketing (2): ₦30,000/event',
          'Total Staffing: ~₦385,000/event (500 capacity)',
        ],
      },
    ],
  },
  {
    id: 'revenue',
    title: 'Revenue Optimization',
    icon: '💰',
    content: [
      {
        heading: 'Ticket Pricing Strategy',
        items: [
          'Early bird (30 days out): 20% discount',
          'Standard: Full price',
          'Door price: 10% premium',
          'VIP (10% of capacity): 3x standard price',
          'Group bookings (10+): 15% discount',
          'Student discount: 25% with valid ID',
        ],
      },
      {
        heading: 'F&B Revenue Targets',
        items: [
          'Target ₦500–₦1,000 spend per head',
          'Minimum 3 bar stations for 500+ capacity',
          'Pre-order packages for VIP tables',
          'Merchandise table near exit (impulse purchase)',
          'Sponsor activation areas for brand revenue',
        ],
      },
    ],
  },
];

const VenueOpsPlaybook: React.FC = () => {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['pre-event']));
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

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

  const toggleItem = (key: string) => {
    setCheckedItems(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const totalItems = PLAYBOOK_SECTIONS.reduce((acc, s) => acc + s.content.reduce((a, c) => a + c.items.length, 0), 0);
  const checkedCount = checkedItems.size;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="text-yellow-500" size={28} />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
              Venue Operations Playbook
            </h1>
          </div>
          <p className="text-gray-300 text-lg">Standard operating procedures for Roar Arena events</p>
          <div className="flex items-center gap-4 mt-4">
            <div className="bg-yellow-500/20 px-4 py-2 rounded-full text-yellow-400 text-sm font-bold">
              Phase 3 Deliverable ✅
            </div>
            <div className="text-gray-400 text-sm">
              {checkedCount}/{totalItems} checklist items completed
            </div>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-gray-700 rounded-full h-2 mt-3">
            <div className="bg-yellow-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${totalItems > 0 ? (checkedCount / totalItems) * 100 : 0}%` }} />
          </div>
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {PLAYBOOK_SECTIONS.map(section => {
          const isOpen = openSections.has(section.id);
          const sectionItems = section.content.flatMap(c => c.items);
          const sectionChecked = sectionItems.filter((_, i) =>
            checkedItems.has(`${section.id}-${i}`)
          ).length;

          return (
            <div key={section.id} className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
              {/* Section header */}
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{section.icon}</span>
                  <div className="text-left">
                    <h3 className="font-black text-black text-lg">{section.title}</h3>
                    <p className="text-gray-500 text-sm">{sectionChecked}/{sectionItems.length} items checked</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {sectionChecked === sectionItems.length && sectionItems.length > 0 && (
                    <CheckCircle size={20} className="text-green-500" />
                  )}
                  {isOpen
                    ? <ChevronDown size={20} className="text-gray-400" />
                    : <ChevronRight size={20} className="text-gray-400" />
                  }
                </div>
              </button>

              {/* Section content */}
              {isOpen && (
                <div className="px-6 pb-6 space-y-6 border-t border-gray-100 pt-4">
                  {section.content.map((block, bi) => (
                    <div key={bi}>
                      <h4 className="font-bold text-black mb-3 text-sm uppercase tracking-wide">{block.heading}</h4>
                      <ul className="space-y-2">
                        {block.items.map((item, ii) => {
                          const key = `${section.id}-${sectionItems.indexOf(item)}`;
                          const checked = checkedItems.has(key);
                          return (
                            <li key={ii}
                              onClick={() => toggleItem(key)}
                              className={cn(
                                'flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-colors',
                                checked ? 'bg-green-50' : 'hover:bg-gray-50'
                              )}
                            >
                              <div className={cn(
                                'w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors',
                                checked ? 'bg-green-500 border-green-500' : 'border-gray-300'
                              )}>
                                {checked && <CheckCircle size={12} className="text-white" />}
                              </div>
                              <span className={cn('text-sm', checked ? 'text-green-700 line-through' : 'text-gray-700')}>
                                {item}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Print note */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 text-sm text-yellow-800">
        <strong>📄 Print this playbook:</strong> Use your browser's print function (Ctrl+P) to save as PDF for your operations binder.
        This document fulfils the <strong>Venue Operations Playbooks</strong> deliverable for Phase 3 Gate 3.
      </div>
    </div>
  );
};

export default VenueOpsPlaybook;
