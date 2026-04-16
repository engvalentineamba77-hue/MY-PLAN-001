import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle, ChevronDown, ChevronRight, AlertCircle, Clock, Lock } from 'lucide-react';
import { cn } from '../../utils/cn';
import Card, { CardBody } from './Card';
import Button from './Button';
import { usePhases } from '../../hooks/useApi';
import { phaseApi } from '../../services/api';
import type { Phase, Deliverable } from '../../types';

// Priority order for display: in_progress first, then not_started/blocked, completed last
const STATUS_ORDER: Record<string, number> = {
  in_progress: 0,
  blocked:     1,
  not_started: 2,
  completed:   3,
};

const STATUS_META: Record<string, {
  label: string; badgeColor: string; badgeBg: string;
  barColor: string; icon: React.ReactNode; ringColor: string;
}> = {
  in_progress: {
    label: 'In Progress',
    badgeColor: 'text-yellow-800', badgeBg: 'bg-yellow-100',
    barColor: 'bg-yellow-500',
    icon: <Clock size={16} className="text-yellow-500" />,
    ringColor: 'ring-yellow-400',
  },
  blocked: {
    label: 'Blocked',
    badgeColor: 'text-red-800', badgeBg: 'bg-red-100',
    barColor: 'bg-red-500',
    icon: <AlertCircle size={16} className="text-red-500" />,
    ringColor: 'ring-red-400',
  },
  not_started: {
    label: 'Not Started',
    badgeColor: 'text-blue-800', badgeBg: 'bg-blue-100',
    barColor: 'bg-blue-400',
    icon: <Lock size={16} className="text-blue-400" />,
    ringColor: 'ring-blue-300',
  },
  completed: {
    label: 'Complete',
    badgeColor: 'text-green-800', badgeBg: 'bg-green-100',
    barColor: 'bg-green-500',
    icon: <CheckCircle size={16} className="text-green-500" />,
    ringColor: 'ring-green-400',
  },
};

const calcProgress = (phase: Phase) => {
  if (!phase.deliverables?.length) return 0;
  const done = phase.deliverables.filter((d) => d.completed).length;
  return Math.round((done / phase.deliverables.length) * 100);
};

const PHASE_ROUTES: Record<string, string> = {
  'Phase 0': '/dashboard',
  'Phase 1': '/dashboard',
  'Phase 2': '/admin',
  'Phase 3': '/phase3',
  'Phase 4': '/phase4',
  'Phase 5': '/phase5',
};

const LifePlanStrategy: React.FC = () => {
  const navigate = useNavigate();
  const [expandedPhase, setExpandedPhase] = useState<number | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);
  const { data: phasesData, loading, error, refetch } = usePhases();

  const phases: Phase[] = phasesData || [];

  const handleDeliverableToggle = async (phaseId: number, deliverable: Deliverable) => {
    try {
      await phaseApi.updateProgress(phaseId, deliverable.id, !deliverable.completed);
      refetch();
      toast.success(deliverable.completed ? 'Marked incomplete' : 'Marked complete ✓');
    } catch {
      toast.error('Failed to update. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-600 mb-4">{error}</p>
        <Button variant="primary" onClick={refetch}>Retry</Button>
      </div>
    );
  }

  // Split phases by status
  const activePhasesRaw = phases
    .filter((p) => p.status !== 'completed')
    .sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9));

  const completedPhases = phases.filter((p) => p.status === 'completed');

  const totalDeliverables = phases.reduce((s, p) => s + (p.deliverables?.length ?? 0), 0);
  const doneDeliverables  = phases.reduce((s, p) => s + (p.deliverables?.filter(d => d.completed).length ?? 0), 0);
  const overallPct = totalDeliverables > 0 ? Math.round((doneDeliverables / totalDeliverables) * 100) : 0;

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600 mb-2">
            Phase Tracker
          </h1>
          <p className="text-gray-300 text-lg">10-Year Phase-Gated Development Plan · Roar Arena</p>

          {/* Overall progress bar */}
          <div className="mt-5">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-400">Overall Progress</span>
              <span className="text-yellow-400 font-black">{overallPct}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-yellow-500 to-yellow-400 h-3 rounded-full transition-all duration-700"
                style={{ width: `${overallPct}%` }}
              />
            </div>
            <div className="flex gap-6 mt-3 text-sm">
              <span className="text-gray-400">
                Completed: <span className="text-green-400 font-bold">{completedPhases.length}/{phases.length} phases</span>
              </span>
              <span className="text-gray-400">
                Deliverables: <span className="text-yellow-400 font-bold">{doneDeliverables}/{totalDeliverables}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── ACTIVE PHASES (in_progress / blocked / not_started) ── */}
      {activePhasesRaw.length === 0 ? (
        <div className="bg-green-50 border-2 border-green-300 rounded-2xl p-8 text-center">
          <CheckCircle size={48} className="text-green-500 mx-auto mb-3" />
          <h3 className="text-2xl font-black text-green-800">All Phases Complete! 🎉</h3>
          <p className="text-green-700 mt-2">Every phase has been completed. The 10-year plan is on track.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-black">Active Work</h2>
            <span className="text-sm text-gray-500">{activePhasesRaw.length} phase{activePhasesRaw.length !== 1 ? 's' : ''} in progress</span>
          </div>

          {activePhasesRaw.map((phase) => {
            const progress = calcProgress(phase);
            const meta = STATUS_META[phase.status] || STATUS_META.not_started;
            const isExpanded = expandedPhase === phase.id;
            const pendingDeliverables = (phase.deliverables || []).filter(d => !d.completed);
            const doneCount = (phase.deliverables || []).filter(d => d.completed).length;
            const totalCount = phase.deliverables?.length ?? 0;
            const phaseKey = phase.name.split(':')[0].trim();
            const phaseRoute = PHASE_ROUTES[phaseKey];

            return (
              <div
                key={phase.id}
                className={cn(
                  'bg-white rounded-2xl shadow-lg border-2 overflow-hidden transition-all duration-300',
                  isExpanded ? `ring-2 ${meta.ringColor} border-transparent` : 'border-gray-100 hover:border-yellow-200'
                )}
              >
                {/* Phase header — always visible */}
                <div
                  className="flex items-center gap-4 p-5 cursor-pointer"
                  onClick={() => setExpandedPhase(isExpanded ? null : phase.id)}
                >
                  {/* Status icon */}
                  <div className="flex-shrink-0">{meta.icon}</div>

                  {/* Phase info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <h3 className="font-black text-black text-lg leading-tight">{phase.name}</h3>
                      <span className={cn('px-2 py-0.5 rounded-full text-xs font-bold', meta.badgeBg, meta.badgeColor)}>
                        {meta.label}
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div
                          className={cn('h-2 rounded-full transition-all duration-500', meta.barColor)}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-gray-600 flex-shrink-0">
                        {doneCount}/{totalCount}
                      </span>
                    </div>

                    {/* Pending count */}
                    {pendingDeliverables.length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        {pendingDeliverables.length} pending deliverable{pendingDeliverables.length !== 1 ? 's' : ''}
                      </p>
                    )}
                  </div>

                  {/* Expand + navigate */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {phaseRoute && (
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(phaseRoute); }}
                        className="text-xs bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Open
                      </button>
                    )}
                    {isExpanded
                      ? <ChevronDown size={18} className="text-gray-400" />
                      : <ChevronRight size={18} className="text-gray-400" />
                    }
                  </div>
                </div>

                {/* Expanded: show ONLY pending deliverables */}
                {isExpanded && (
                  <div className="border-t border-gray-100 px-5 pb-5 pt-4">
                    {pendingDeliverables.length === 0 ? (
                      <p className="text-sm text-gray-400 text-center py-4">
                        All deliverables complete — gate check in progress.
                      </p>
                    ) : (
                      <>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                          Pending Deliverables ({pendingDeliverables.length})
                        </p>
                        <div className="space-y-2">
                          {pendingDeliverables.map((deliverable) => (
                            <div
                              key={deliverable.id}
                              className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors border border-gray-100"
                              onClick={() => handleDeliverableToggle(phase.id, deliverable)}
                            >
                              <div className="w-5 h-5 rounded border-2 border-gray-300 flex items-center justify-center flex-shrink-0 mt-0.5 hover:border-yellow-500 transition-colors" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-black">{deliverable.title}</p>
                                {deliverable.description && (
                                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{deliverable.description}</p>
                                )}
                              </div>
                              <span className={cn('px-2 py-0.5 rounded text-xs font-bold flex-shrink-0',
                                deliverable.priority === 'high'   ? 'bg-red-100 text-red-700' :
                                deliverable.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-blue-100 text-blue-700'
                              )}>
                                {deliverable.priority}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {/* Show completed deliverables count as a note */}
                    {doneCount > 0 && (
                      <p className="text-xs text-green-600 font-semibold mt-3 flex items-center gap-1">
                        <CheckCircle size={12} /> {doneCount} deliverable{doneCount !== 1 ? 's' : ''} already complete
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── COMPLETED PHASES — collapsed summary ── */}
      {completedPhases.length > 0 && (
        <div className="space-y-3">
          <button
            onClick={() => setShowCompleted(!showCompleted)}
            className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-black transition-colors"
          >
            {showCompleted ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            Completed Phases ({completedPhases.length})
            <span className="text-green-600">✅</span>
          </button>

          {showCompleted && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {completedPhases.map((phase) => {
                const total = phase.deliverables?.length ?? 0;
                const phaseKey = phase.name.split(':')[0].trim();
                const phaseRoute = PHASE_ROUTES[phaseKey];
                return (
                  <div
                    key={phase.id}
                    onClick={() => phaseRoute && navigate(phaseRoute)}
                    className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-green-100 transition-colors"
                  >
                    <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-black text-green-800 truncate">{phase.name}</p>
                      <p className="text-xs text-green-600">{total}/{total} deliverables · Gate Passed</p>
                    </div>
                    <ChevronRight size={14} className="text-green-400 flex-shrink-0" />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Quick Actions */}
      <Card variant="elevated">
        <CardBody>
          <h2 className="text-lg font-black text-black mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Talents',  icon: 'fas fa-users',        route: '/talents',        color: 'bg-yellow-500 text-black' },
              { label: 'Events',   icon: 'fas fa-calendar',     route: '/events',         color: 'bg-black text-white' },
              { label: 'Finance',  icon: 'fas fa-chart-line',   route: '/finance',        color: 'bg-green-600 text-white' },
              { label: 'Phase 4',  icon: 'fas fa-building',     route: '/phase4',         color: 'bg-purple-600 text-white' },
            ].map(({ label, icon, route, color }) => (
              <button
                key={label}
                onClick={() => navigate(route)}
                className={cn('flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105', color)}
              >
                <i className={icon} />
                {label}
              </button>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default LifePlanStrategy;
