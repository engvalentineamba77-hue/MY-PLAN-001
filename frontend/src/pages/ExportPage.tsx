import React, { useState } from 'react';
import { Download, FileText, Table, Code, Archive } from 'lucide-react';
import toast from 'react-hot-toast';
import { useFinance, usePhases, useTalents, useEvents, useSponsors, useVenueSites, useFinancingLOIs, useTermSheets, useRenovationMilestones } from '../hooks/useApi';
import { useApi } from '../hooks/useApi';
import { governanceApi, revenueStreamApi } from '../services/api';

const ExportPage: React.FC = () => {
  const { data: finance }   = useFinance();
  const { data: phases }    = usePhases();
  const { data: talents }   = useTalents();
  const { data: events }    = useEvents();
  const { data: sponsors }  = useSponsors();
  const { data: sitesData } = useVenueSites();
  const { data: loiData }   = useFinancingLOIs();
  const { data: termData }  = useTermSheets();
  const { data: renoData }  = useRenovationMilestones();
  const { data: govData }   = useApi(() => governanceApi.getAll(), [], 'governance_export');
  const { data: rsData }    = useApi(() => revenueStreamApi.getAll(), [], 'rs_export');
  const [exporting, setExporting] = useState<string | null>(null);

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportFinanceCSV = async () => {
    setExporting('finance');
    try {
      const rows = [
        ['Metric', 'Value', 'Currency'],
        ['Monthly Income',   finance?.monthly_income   || 0, 'NGN'],
        ['Monthly Expenses', finance?.monthly_expenses || 0, 'NGN'],
        ['Monthly Savings',  finance?.monthly_savings  || 0, 'NGN'],
        ['Savings Rate',     `${finance?.savings_rate || 0}%`, ''],
        ['Emergency Fund',   finance?.emergency_fund?.current || 0, 'NGN'],
        ['Emergency Target', finance?.emergency_fund?.target  || 0, 'NGN'],
        ['Venue Fund',       finance?.venue_fund?.current     || 0, 'NGN'],
        ['Venue Target',     finance?.venue_fund?.target      || 0, 'NGN'],
      ];
      const csv = rows.map(r => r.join(',')).join('\n');
      downloadFile(csv, 'valion_finance.csv', 'text/csv');
      toast.success('Finance data exported');
    } finally { setExporting(null); }
  };

  const exportPhasesCSV = async () => {
    setExporting('phases');
    try {
      const rows = [['Phase', 'Status', 'Total Deliverables', 'Completed', 'Progress %']];
      (phases || []).forEach((p: any) => {
        const total = p.deliverables?.length || 0;
        const done  = p.deliverables?.filter((d: any) => d.completed).length || 0;
        rows.push([p.name, p.status, total, done, total > 0 ? Math.round((done/total)*100) : 0] as any);
      });
      downloadFile(rows.map(r => r.join(',')).join('\n'), 'valion_phases.csv', 'text/csv');
      toast.success('Phase data exported');
    } finally { setExporting(null); }
  };

  const exportTalentsCSV = async () => {
    setExporting('talents');
    try {
      const rows = [['ID', 'Stage Name', 'Category', 'Verified', 'Booking Rate', 'Rating', 'Events Count']];
      (talents?.data || []).forEach((t: any) => {
        rows.push([t.id, t.stage_name, t.category, t.verified ? 'Yes' : 'No', t.booking_rate || 0, t.rating || 0, t.events_count || 0] as any);
      });
      downloadFile(rows.map(r => r.join(',')).join('\n'), 'valion_talents.csv', 'text/csv');
      toast.success('Talent data exported');
    } finally { setExporting(null); }
  };

  const exportEventsCSV = async () => {
    setExporting('events');
    try {
      const rows = [['ID', 'Title', 'Status', 'City', 'Date', 'Attendees', 'Capacity', 'Ticket Price', 'Revenue']];
      (events?.data || []).forEach((e: any) => {
        rows.push([
          e.id, e.title, e.status, e.city?.replace(/_/g,' '),
          e.start_time ? new Date(e.start_time).toLocaleDateString() : 'TBD',
          e.current_attendees || 0, e.max_attendees || 0,
          e.ticket_price || 'Free', e.revenue || 0,
        ] as any);
      });
      downloadFile(rows.map(r => r.join(',')).join('\n'), 'valion_events.csv', 'text/csv');
      toast.success('Event data exported');
    } finally { setExporting(null); }
  };

  const exportJSON = async () => {
    setExporting('json');
    try {
      const data = {
        exported_at: new Date().toISOString(),
        finance,
        phases: phases || [],
        talents: talents?.data || [],
        events: events?.data || [],
        sponsors: sponsors || [],
        venue_sites: sitesData?.data || [],
        financing_lois: loiData?.data || [],
        term_sheets: termData?.data || [],
        renovation_milestones: renoData?.data || [],
        governance_items: govData?.data || [],
        revenue_streams: rsData?.data || [],
      };
      downloadFile(JSON.stringify(data, null, 2), 'valion_export.json', 'application/json');
      toast.success('Full JSON export complete');
    } finally { setExporting(null); }
  };

  const exportVenueSitesCSV = async () => {
    setExporting('sites');
    try {
      const rows = [['ID', 'Name', 'City', 'Status', 'Score', 'Asking Price', 'Capacity', 'Visit Date']];
      (sitesData?.data || []).forEach((s: any) => {
        rows.push([s.id, s.name, s.city?.replace(/_/g,' '), s.status, s.score || '', s.asking_price || '', s.capacity || '', s.visit_date || ''] as any);
      });
      downloadFile(rows.map(r => r.join(',')).join('\n'), 'valion_venue_sites.csv', 'text/csv');
      toast.success('Venue sites exported');
    } finally { setExporting(null); }
  };

  const exportFinancingCSV = async () => {
    setExporting('financing');
    try {
      const rows = [['ID', 'Institution', 'Type', 'Status', 'Amount Requested', 'Amount Approved', 'Interest Rate', 'Term (months)']];
      (loiData?.data || []).forEach((l: any) => {
        rows.push([l.id, l.institution_name, l.type, l.status, l.amount_requested || '', l.amount_approved || '', l.interest_rate || '', l.term_months || ''] as any);
      });
      downloadFile(rows.map(r => r.join(',')).join('\n'), 'valion_financing.csv', 'text/csv');
      toast.success('Financing LOIs exported');
    } finally { setExporting(null); }
  };

  const exportMasterPlanTXT = async () => {
    setExporting('plan');
    try {
      const phaseLines = (phases || []).map((p: any) => {
        const total = p.deliverables?.length || 0;
        const done  = p.deliverables?.filter((d: any) => d.completed).length || 0;
        const pct   = total > 0 ? Math.round((done/total)*100) : 0;
        const delivLines = (p.deliverables || []).map((d: any) =>
          `    [${d.completed ? 'x' : ' '}] ${d.title} (${d.priority})`
        ).join('\n');
        return `\n## ${p.name}\nStatus: ${p.status} | Progress: ${done}/${total} (${pct}%)\n${delivLines}`;
      }).join('\n');

      const content = `VALION LIFE STRATEGY — Master Plan Export
Generated: ${new Date().toLocaleString()}
Owner: Valentine Amba
========================================

FINANCIAL SUMMARY
-----------------
Monthly Income:   ₦${(finance?.monthly_income || 0).toLocaleString()}
Monthly Expenses: ₦${(finance?.monthly_expenses || 0).toLocaleString()}
Monthly Savings:  ₦${(finance?.monthly_savings || 0).toLocaleString()}
Savings Rate:     ${finance?.savings_rate || 0}%
Emergency Fund:   ₦${(finance?.emergency_fund?.current || 0).toLocaleString()} / ₦${(finance?.emergency_fund?.target || 0).toLocaleString()} (${finance?.emergency_fund?.percent || 0}%)
Venue Fund:       ₦${(finance?.venue_fund?.current || 0).toLocaleString()} / ₦${(finance?.venue_fund?.target || 0).toLocaleString()} (${finance?.venue_fund?.percent || 0}%)

PHASE PROGRESS
--------------
${phaseLines}

PLATFORM STATS
--------------
Talents:  ${talents?.data?.length || 0}
Events:   ${events?.data?.length || 0}
Sponsors: ${sponsors?.length || 0}
`;
      downloadFile(content, 'valion_master_plan.txt', 'text/plain');
      toast.success('Master plan exported');
    } finally { setExporting(null); }
  };

  const exports = [
    {
      id: 'finance',
      title: 'Finance Data',
      desc: 'Monthly income, expenses, savings, fund progress',
      icon: Table,
      format: 'CSV',
      color: 'bg-green-50 border-green-200 hover:border-green-400',
      iconColor: 'text-green-600',
      action: exportFinanceCSV,
    },
    {
      id: 'phases',
      title: 'Phase Progress',
      desc: 'All 6 phases with deliverable completion status',
      icon: Table,
      format: 'CSV',
      color: 'bg-blue-50 border-blue-200 hover:border-blue-400',
      iconColor: 'text-blue-600',
      action: exportPhasesCSV,
    },
    {
      id: 'talents',
      title: 'Talent Registry',
      desc: 'All talent profiles with categories and rates',
      icon: Table,
      format: 'CSV',
      color: 'bg-yellow-50 border-yellow-200 hover:border-yellow-400',
      iconColor: 'text-yellow-600',
      action: exportTalentsCSV,
    },
    {
      id: 'events',
      title: 'Events Report',
      desc: 'All events with attendance, revenue, and status',
      icon: Table,
      format: 'CSV',
      color: 'bg-purple-50 border-purple-200 hover:border-purple-400',
      iconColor: 'text-purple-600',
      action: exportEventsCSV,
    },
    {
      id: 'json',
      title: 'Full Data Export',
      desc: 'Complete platform data in JSON format',
      icon: Code,
      format: 'JSON',
      color: 'bg-gray-50 border-gray-200 hover:border-gray-400',
      iconColor: 'text-gray-600',
      action: exportJSON,
    },
    {
      id: 'plan',
      title: 'Master Plan Report',
      desc: 'Full strategy document with all phases and financials',
      icon: FileText,
      format: 'TXT',
      color: 'bg-orange-50 border-orange-200 hover:border-orange-400',
      iconColor: 'text-orange-600',
      action: exportMasterPlanTXT,
    },
    {
      id: 'sites',
      title: 'Venue Sites',
      desc: 'Phase 3 venue scouting data with scores and status',
      icon: Table,
      format: 'CSV',
      color: 'bg-teal-50 border-teal-200 hover:border-teal-400',
      iconColor: 'text-teal-600',
      action: exportVenueSitesCSV,
    },
    {
      id: 'financing',
      title: 'Financing LOIs',
      desc: 'Phase 3 financing pipeline with amounts and status',
      icon: Table,
      format: 'CSV',
      color: 'bg-indigo-50 border-indigo-200 hover:border-indigo-400',
      iconColor: 'text-indigo-600',
      action: exportFinancingCSV,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Archive className="text-yellow-500" size={28} />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
              Export & Reports
            </h1>
          </div>
          <p className="text-gray-300 text-lg">Download your strategy data in multiple formats</p>
        </div>
      </div>

      {/* Export Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exports.map(({ id, title, desc, icon: Icon, format, color, iconColor, action }) => (
          <div key={id} className={`bg-white rounded-2xl border-2 p-6 transition-all cursor-pointer ${color}`}
            onClick={() => exporting ? undefined : action()}>
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center`}>
                <Icon size={22} className={iconColor} />
              </div>
              <span className="text-xs font-black text-gray-400 uppercase bg-gray-100 px-2 py-1 rounded-lg">{format}</span>
            </div>
            <h3 className="font-black text-black text-lg mb-1">{title}</h3>
            <p className="text-gray-500 text-sm mb-4">{desc}</p>
            <button
              disabled={exporting === id}
              className="w-full flex items-center justify-center gap-2 bg-black hover:bg-gray-800 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl transition-colors text-sm"
            >
              {exporting === id ? (
                <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" /> Exporting...</>
              ) : (
                <><Download size={16} /> Download {format}</>
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="font-bold text-black mb-4">Current Data Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { label: 'Talents',      value: talents?.data?.length || 0 },
            { label: 'Events',       value: events?.data?.length  || 0 },
            { label: 'Sponsors',     value: sponsors?.length      || 0 },
            { label: 'Phases',       value: phases?.length        || 0 },
            { label: 'Venue Sites',    value: sitesData?.data?.length || 0 },
            { label: 'Financing LOIs', value: loiData?.data?.length   || 0 },
            { label: 'Term Sheets',    value: termData?.data?.length   || 0 },
            { label: 'Reno Milestones',value: renoData?.data?.length   || 0 },
          ].map(({ label, value }) => (
            <div key={label} className="bg-gray-50 rounded-xl p-4">
              <div className="text-3xl font-black text-black">{value}</div>
              <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ExportPage;
