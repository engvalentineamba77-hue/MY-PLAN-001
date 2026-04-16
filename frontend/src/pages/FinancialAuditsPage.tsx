import React, { useState } from 'react';
import { ShieldCheck, CheckCircle, AlertCircle, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '../utils/cn';

interface AuditItem {
  id: string;
  label: string;
  description: string;
  critical: boolean;
  frequency: string;
}

interface AuditSection {
  id: string;
  title: string;
  icon: string;
  items: AuditItem[];
}

const AUDIT_SECTIONS: AuditSection[] = [
  {
    id: 'financial',
    title: 'Financial Statements',
    icon: '📊',
    items: [
      { id: 'f1', label: 'Annual external audit by certified accountant', description: 'Engage a ICAN-certified auditor for annual financial statements review', critical: true, frequency: 'Annual' },
      { id: 'f2', label: 'Quarterly management accounts', description: 'Prepare P&L, balance sheet, and cash flow statement quarterly', critical: true, frequency: 'Quarterly' },
      { id: 'f3', label: 'Monthly bank reconciliation', description: 'Reconcile all bank accounts against accounting records monthly', critical: true, frequency: 'Monthly' },
      { id: 'f4', label: 'Annual tax filing (FIRS)', description: 'File company income tax returns with Federal Inland Revenue Service', critical: true, frequency: 'Annual' },
      { id: 'f5', label: 'VAT registration and filing', description: 'Register for VAT and file monthly VAT returns once revenue exceeds ₦25M', critical: false, frequency: 'Monthly' },
    ],
  },
  {
    id: 'internal',
    title: 'Internal Controls',
    icon: '🔒',
    items: [
      { id: 'i1', label: 'Dual authorization for payments > ₦500k', description: 'All payments above ₦500,000 require two authorized signatories', critical: true, frequency: 'Ongoing' },
      { id: 'i2', label: 'Monthly expense report review', description: 'CEO reviews all expense reports and receipts monthly', critical: true, frequency: 'Monthly' },
      { id: 'i3', label: 'Petty cash reconciliation', description: 'Reconcile petty cash float weekly', critical: false, frequency: 'Weekly' },
      { id: 'i4', label: 'Payroll audit', description: 'Verify payroll calculations and deductions quarterly', critical: true, frequency: 'Quarterly' },
      { id: 'i5', label: 'Vendor payment verification', description: 'Verify all vendor invoices against purchase orders before payment', critical: true, frequency: 'Ongoing' },
    ],
  },
  {
    id: 'revenue',
    title: 'Revenue Audit',
    icon: '💰',
    items: [
      { id: 'r1', label: 'Ticket sales reconciliation', description: 'Reconcile Paystack dashboard against internal ticket records after each event', critical: true, frequency: 'Per event' },
      { id: 'r2', label: 'F&B revenue audit', description: 'Count and reconcile F&B sales against POS records after each event', critical: true, frequency: 'Per event' },
      { id: 'r3', label: 'Sponsorship payment tracking', description: 'Track all sponsorship payments against signed agreements', critical: true, frequency: 'Monthly' },
      { id: 'r4', label: 'Annual revenue report', description: 'Prepare comprehensive annual revenue report by stream', critical: false, frequency: 'Annual' },
    ],
  },
  {
    id: 'compliance',
    title: 'Regulatory Compliance',
    icon: '📋',
    items: [
      { id: 'c1', label: 'CAC annual returns', description: 'File annual returns with Corporate Affairs Commission', critical: true, frequency: 'Annual' },
      { id: 'c2', label: 'NSITF contribution', description: 'Pay Nigeria Social Insurance Trust Fund contributions for all employees', critical: true, frequency: 'Monthly' },
      { id: 'c3', label: 'Pension fund contributions', description: 'Remit employee and employer pension contributions to PFA', critical: true, frequency: 'Monthly' },
      { id: 'c4', label: 'PAYE remittance', description: 'Remit Pay As You Earn tax deductions to state tax authority', critical: true, frequency: 'Monthly' },
      { id: 'c5', label: 'Business premises permit renewal', description: 'Renew business premises permit with local government annually', critical: false, frequency: 'Annual' },
    ],
  },
  {
    id: 'governance',
    title: 'Governance Audit',
    icon: '⚖️',
    items: [
      { id: 'g1', label: 'Board meeting minutes', description: 'Document and file minutes of all board meetings', critical: true, frequency: 'Per meeting' },
      { id: 'g2', label: 'Annual general meeting', description: 'Hold AGM and file resolutions with CAC', critical: true, frequency: 'Annual' },
      { id: 'g3', label: 'Director disclosure of interests', description: 'Directors disclose any conflicts of interest annually', critical: true, frequency: 'Annual' },
      { id: 'g4', label: 'Insurance policy review', description: 'Review and renew all business insurance policies', critical: false, frequency: 'Annual' },
    ],
  },
];

const FinancialAuditsPage: React.FC = () => {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['financial']));
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const allItems = AUDIT_SECTIONS.flatMap(s => s.items);
  const criticalItems = allItems.filter(i => i.critical);
  const checkedCount = checked.size;
  const criticalDone = criticalItems.filter(i => checked.has(i.id)).length;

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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className="text-yellow-500" size={28} />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
              Financial Audits & Systems
            </h1>
          </div>
          <p className="text-gray-300 text-lg">Compliance framework for Roar Arena operations</p>
          <div className="flex items-center gap-4 mt-4">
            <div className="bg-yellow-500/20 px-4 py-2 rounded-full text-yellow-400 text-sm font-bold">
              Phase 5 Deliverable
            </div>
            <div className="text-gray-400 text-sm">
              {checkedCount}/{allItems.length} items · {criticalDone}/{criticalItems.length} critical
            </div>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2 mt-3">
            <div className="bg-yellow-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${allItems.length > 0 ? (checkedCount / allItems.length) * 100 : 0}%` }} />
          </div>
        </div>
      </div>

      {/* Critical warning */}
      {criticalDone < criticalItems.length && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
          <AlertCircle size={20} className="text-red-500 flex-shrink-0" />
          <p className="text-red-700 text-sm">
            <strong>{criticalItems.length - criticalDone} critical audit items</strong> must be completed before Gate 5.
          </p>
        </div>
      )}

      {/* Sections */}
      <div className="space-y-4">
        {AUDIT_SECTIONS.map(section => {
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
                  {section.items.map(item => {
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
                          <div className="flex items-center gap-2">
                            <span className={cn('text-sm font-semibold', isChecked ? 'text-green-700 line-through' : 'text-black')}>
                              {item.label}
                            </span>
                            {item.critical && !isChecked && (
                              <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold">CRITICAL</span>
                            )}
                            <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded ml-auto flex-shrink-0">
                              {item.frequency}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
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
        <strong>📄 Print this audit framework:</strong> Use Ctrl+P to save as PDF for your accountant and board.
        This fulfils the <strong>Financial Audits and Systems</strong> deliverable for Phase 5 Gate 5.
      </div>
    </div>
  );
};

export default FinancialAuditsPage;
