import React, { useState } from 'react';
import { TrendingUp, Plus, X, CheckCircle, AlertCircle, BarChart2, Calculator } from 'lucide-react';
import toast from 'react-hot-toast';
import { useApi, clearCache } from '../hooks/useApi';
import { tradingApi } from '../services/api';
import type { TradeEntry, TradingStats } from '../services/api';
import { cn } from '../utils/cn';

const PAIRS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/NGN', 'XAU/USD', 'BTC/USD', 'Other'];
const STRATEGIES: TradeEntry['strategy'][] = ['trend_follow', 'breakout', 'reversal', 'scalp', 'swing', 'other'];

const emptyForm: Partial<TradeEntry> = {
  trade_date: new Date().toISOString().slice(0, 10),
  pair: 'EUR/USD',
  direction: 'long',
  entry_price: undefined,
  stop_loss: undefined,
  take_profit: undefined,
  exit_price: undefined,
  lot_size: undefined,
  risk_amount: undefined,
  pnl: undefined,
  result: 'open',
  strategy: 'trend_follow',
  setup_notes: '',
  review_notes: '',
  followed_plan: true,
  emotion_score: 5,
};

const RESULT_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  win:       { label: 'Win',   color: 'text-green-700',  bg: 'bg-green-100'  },
  loss:      { label: 'Loss',  color: 'text-red-700',    bg: 'bg-red-100'    },
  breakeven: { label: 'B/E',   color: 'text-gray-600',   bg: 'bg-gray-100'   },
  open:      { label: 'Open',  color: 'text-yellow-700', bg: 'bg-yellow-100' },
};

const inputCls = 'w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white';
const labelCls = 'block text-xs font-bold text-gray-500 uppercase mb-1';

const TradingJournalPage: React.FC = () => {
  // ── Backend data ──────────────────────────────────────────────────────────
  const { data: apiData, loading, error, refetch } = useApi<{ data: TradeEntry[]; stats: TradingStats }>(
    () => tradingApi.getAll(),
    [],
    'trading_all',
  );

  const trades: TradeEntry[] = apiData?.data ?? [];
  const stats: TradingStats | null = apiData?.stats ?? null;

  // ── UI state ──────────────────────────────────────────────────────────────
  const [showForm, setShowForm]     = useState(false);
  const [form, setForm]             = useState<Partial<TradeEntry>>(emptyForm);
  const [editingId, setEditingId]   = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter]         = useState<'all' | 'win' | 'loss' | 'open'>('all');

  // ── Risk calculator state ─────────────────────────────────────────────────
  const [showCalc, setShowCalc]         = useState(false);
  const [calcEntry, setCalcEntry]       = useState('');
  const [calcSL, setCalcSL]             = useState('');
  const [calcResult, setCalcResult]     = useState<any>(null);
  const [calcLoading, setCalcLoading]   = useState(false);

  // ── Helpers ───────────────────────────────────────────────────────────────
  const invalidate = () => { clearCache('trading_all'); refetch(); };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox'
        ? (e.target as HTMLInputElement).checked
        : ['entry_price','stop_loss','take_profit','exit_price','lot_size','risk_amount','pnl','emotion_score'].includes(name)
          ? value === '' ? undefined : Number(value)
          : value,
    }));
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };

  const openEdit = (t: TradeEntry) => {
    setForm({
      trade_date:    t.trade_date,
      pair:          t.pair,
      direction:     t.direction,
      entry_price:   t.entry_price,
      stop_loss:     t.stop_loss,
      take_profit:   t.take_profit,
      exit_price:    t.exit_price,
      lot_size:      t.lot_size,
      risk_amount:   t.risk_amount,
      pnl:           t.pnl,
      result:        t.result,
      strategy:      t.strategy,
      setup_notes:   t.setup_notes ?? '',
      review_notes:  t.review_notes ?? '',
      followed_plan: t.followed_plan,
      emotion_score: t.emotion_score,
    });
    setEditingId(t.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.entry_price || !form.stop_loss) {
      toast.error('Entry price and stop loss are required.');
      return;
    }
    setSubmitting(true);
    try {
      if (editingId !== null) {
        await tradingApi.update(editingId, form);
        toast.success('Trade updated.');
      } else {
        await tradingApi.create(form);
        toast.success('Trade logged.');
      }
      invalidate();
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to save trade.');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteTrade = async (id: number) => {
    if (!window.confirm('Delete this trade?')) return;
    try {
      await tradingApi.remove(id);
      toast.success('Trade deleted.');
      invalidate();
    } catch {
      toast.error('Failed to delete trade.');
    }
  };

  const runRiskCalc = async () => {
    if (!calcEntry || !calcSL) { toast.error('Enter both entry and stop loss.'); return; }
    setCalcLoading(true);
    try {
      const res = await tradingApi.riskCalc({
        account_balance: 200000,
        risk_pct: 1,
        entry: Number(calcEntry),
        stop_loss: Number(calcSL),
      });
      setCalcResult(res);
    } catch {
      toast.error('Risk calculation failed.');
    } finally {
      setCalcLoading(false);
    }
  };

  // ── Derived display values ────────────────────────────────────────────────
  const winRate   = stats?.win_rate   ?? 0;
  const totalPnL  = stats?.total_pnl  ?? 0;
  const avgRR     = stats?.avg_rr     ?? 0;
  const totalTrades = stats?.total_trades ?? trades.length;
  const wins      = stats?.wins       ?? 0;
  const losses    = stats?.losses     ?? 0;

  const filtered = filter === 'all' ? trades : trades.filter(t => t.result === filter);

  return (
    <div className="space-y-8">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Trading Journal
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Track every trade. Build discipline. Compound results.</p>
            <div className="flex flex-wrap gap-6 mt-4 text-sm">
              <span className="text-gray-400">
                Trades: <span className="text-yellow-400 font-bold">{totalTrades}</span>
              </span>
              <span className="text-gray-400">
                Win Rate:{' '}
                <span className={cn('font-bold', winRate >= 55 ? 'text-green-400' : 'text-red-400')}>
                  {winRate.toFixed(1)}%
                </span>
              </span>
              <span className="text-gray-400">
                Total P&amp;L:{' '}
                <span className={cn('font-bold', totalPnL >= 0 ? 'text-green-400' : 'text-red-400')}>
                  ₦{totalPnL.toLocaleString()}
                </span>
              </span>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowCalc(v => !v)}
              className="flex items-center gap-2 border-2 border-yellow-500 text-yellow-400 font-bold px-4 py-3 rounded-xl hover:bg-yellow-500/10 transition-colors"
            >
              <Calculator size={18} /> Risk Calc
            </button>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors"
            >
              <Plus size={18} /> Log Trade
            </button>
          </div>
        </div>
      </div>

      {/* ── Loading / Error ─────────────────────────────────────────────────── */}
      {loading && (
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center text-gray-400 font-medium animate-pulse">
          Loading trades…
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-red-700">
          <AlertCircle size={18} className="flex-shrink-0" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {/* ── Stats ──────────────────────────────────────────────────────────── */}
      {!loading && stats && (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {[
            { label: 'Total Trades', value: totalTrades,                          color: 'text-blue-600',   bg: 'bg-blue-50'   },
            { label: 'Wins',         value: wins,                                  color: 'text-green-600',  bg: 'bg-green-50'  },
            { label: 'Losses',       value: losses,                                color: 'text-red-600',    bg: 'bg-red-50'    },
            { label: 'Win Rate',     value: `${winRate.toFixed(1)}%`,              color: winRate >= 55 ? 'text-green-600' : 'text-red-600', bg: winRate >= 55 ? 'bg-green-50' : 'bg-red-50' },
            { label: 'Total P&L',    value: `₦${totalPnL.toLocaleString()}`,       color: totalPnL >= 0 ? 'text-green-600' : 'text-red-600', bg: totalPnL >= 0 ? 'bg-green-50' : 'bg-red-50' },
            { label: 'Avg R:R',      value: avgRR > 0 ? avgRR.toFixed(2) : '—',   color: 'text-yellow-600', bg: 'bg-yellow-50' },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className={cn('rounded-2xl p-4 text-center', bg)}>
              <div className={cn('text-2xl font-black', color)}>{value}</div>
              <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* ── Risk Calculator ─────────────────────────────────────────────────── */}
      {showCalc && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-black text-black mb-4 flex items-center gap-2">
            <Calculator size={18} className="text-yellow-500" /> Risk Calculator
            <span className="text-xs font-normal text-gray-400 ml-1">(₦200,000 account · 1% risk)</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className={labelCls}>Entry Price</label>
              <input
                type="number" step="0.00001" value={calcEntry}
                onChange={e => setCalcEntry(e.target.value)}
                placeholder="e.g. 1.08500"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Stop Loss</label>
              <input
                type="number" step="0.00001" value={calcSL}
                onChange={e => setCalcSL(e.target.value)}
                placeholder="e.g. 1.08200"
                className={inputCls}
              />
            </div>
            <button
              onClick={runRiskCalc}
              disabled={calcLoading}
              className="bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-2.5 px-6 rounded-xl transition-colors"
            >
              {calcLoading ? 'Calculating…' : 'Calculate'}
            </button>
          </div>
          {calcResult && (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(calcResult).map(([k, v]) => (
                <div key={k} className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-lg font-black text-black">{String(v)}</div>
                  <div className="text-xs text-gray-500 uppercase font-semibold mt-0.5">{k.replace(/_/g, ' ')}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Trading Rules Checklist ─────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="font-black text-black mb-4 flex items-center gap-2">
          <BarChart2 size={18} className="text-yellow-500" /> Trading Rules
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { rule: 'Max 1% risk per trade (₦2,000 on ₦200k capital)', met: true },
            { rule: 'Minimum 1:2 Risk:Reward ratio',                    met: true },
            { rule: 'Only trade London + NY sessions',                  met: true },
            { rule: 'No revenge trading',                               met: true },
            { rule: 'Journal every trade same day',                     met: totalTrades > 0 },
            { rule: 'Stop trading after 3% daily loss',                 met: true },
          ].map(({ rule, met }) => (
            <div key={rule} className={cn('flex items-center gap-2 p-3 rounded-xl text-sm', met ? 'bg-green-50' : 'bg-red-50')}>
              {met
                ? <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
                : <AlertCircle size={16} className="text-red-500 flex-shrink-0" />}
              <span className={met ? 'text-green-800' : 'text-red-800'}>{rule}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Filter ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'win', 'loss', 'open'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'px-4 py-2 rounded-xl text-sm font-semibold transition-colors capitalize',
              filter === f
                ? 'bg-yellow-500 text-black'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-yellow-400',
            )}
          >
            {f} ({f === 'all' ? trades.length : trades.filter(t => t.result === f).length})
          </button>
        ))}
      </div>

      {/* ── Trade List ─────────────────────────────────────────────────────── */}
      {!loading && filtered.length === 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <TrendingUp size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-4">No trades logged yet. Start tracking your trades.</p>
          <button
            onClick={openAdd}
            className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors"
          >
            Log First Trade
          </button>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map(trade => {
            const cfg = RESULT_CONFIG[trade.result] ?? RESULT_CONFIG.open;
            return (
              <div
                key={trade.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-start gap-4">
                    <div className="text-center min-w-[60px]">
                      <div className="text-xs text-gray-400">{trade.trade_date}</div>
                      <div className="font-black text-black text-lg">{trade.pair}</div>
                      <div className={cn('text-xs font-bold uppercase', trade.direction === 'long' ? 'text-green-600' : 'text-red-600')}>
                        {trade.direction}
                      </div>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex flex-wrap gap-4 text-gray-600">
                        <span>Entry: <strong className="text-black">{trade.entry_price}</strong></span>
                        <span>SL: <strong className="text-red-600">{trade.stop_loss}</strong></span>
                        {trade.take_profit && <span>TP: <strong className="text-green-600">{trade.take_profit}</strong></span>}
                        {trade.exit_price  && <span>Exit: <strong className="text-black">{trade.exit_price}</strong></span>}
                      </div>
                      <div className="flex flex-wrap gap-4 text-gray-500 text-xs">
                        {trade.risk_amount != null && <span>Risk: ₦{Number(trade.risk_amount).toLocaleString()}</span>}
                        {trade.lot_size    != null && <span>Lots: {trade.lot_size}</span>}
                        {trade.rr_ratio    != null && <span>R:R {trade.rr_ratio}</span>}
                        {trade.emotion_score != null && <span>Emotion: {trade.emotion_score}/10</span>}
                        <span>{trade.followed_plan ? '✓ Followed plan' : '⚠ Deviated from plan'}</span>
                        <span className="capitalize">{trade.strategy?.replace(/_/g, ' ')}</span>
                      </div>
                      {trade.setup_notes  && <p className="text-gray-500 text-xs italic">{trade.setup_notes}</p>}
                      {trade.review_notes && <p className="text-gray-400 text-xs italic">Review: {trade.review_notes}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className={cn('px-2 py-1 rounded-full text-xs font-bold', cfg.bg, cfg.color)}>
                        {cfg.label}
                      </span>
                      {trade.pnl != null && trade.result !== 'open' && (
                        <div className={cn('text-lg font-black mt-1', Number(trade.pnl) >= 0 ? 'text-green-600' : 'text-red-600')}>
                          {Number(trade.pnl) >= 0 ? '+' : ''}₦{Number(trade.pnl).toLocaleString()}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(trade)}
                        className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-500 text-xs font-bold"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteTrade(trade.id)}
                        className="p-1.5 hover:bg-red-100 rounded-lg transition-colors text-red-500 text-xs font-bold"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Add / Edit Modal ────────────────────────────────────────────────── */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-xl font-black text-black">{editingId !== null ? 'Edit Trade' : 'Log Trade'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">

                {/* Date */}
                <div>
                  <label className={labelCls}>Date</label>
                  <input name="trade_date" type="date" value={form.trade_date ?? ''} onChange={handleChange} className={inputCls} />
                </div>

                {/* Pair */}
                <div>
                  <label className={labelCls}>Pair</label>
                  <select name="pair" value={form.pair ?? 'EUR/USD'} onChange={handleChange} className={inputCls}>
                    {PAIRS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>

                {/* Direction */}
                <div>
                  <label className={labelCls}>Direction</label>
                  <select name="direction" value={form.direction ?? 'long'} onChange={handleChange} className={inputCls}>
                    <option value="long">Long (Buy)</option>
                    <option value="short">Short (Sell)</option>
                  </select>
                </div>

                {/* Result */}
                <div>
                  <label className={labelCls}>Result</label>
                  <select name="result" value={form.result ?? 'open'} onChange={handleChange} className={inputCls}>
                    <option value="open">Open</option>
                    <option value="win">Win</option>
                    <option value="loss">Loss</option>
                    <option value="breakeven">Breakeven</option>
                  </select>
                </div>

                {/* Strategy */}
                <div className="col-span-2">
                  <label className={labelCls}>Strategy</label>
                  <select name="strategy" value={form.strategy ?? 'trend_follow'} onChange={handleChange} className={inputCls}>
                    {STRATEGIES.map(s => (
                      <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
                    ))}
                  </select>
                </div>

                {/* Entry Price */}
                <div>
                  <label className={labelCls}>Entry Price *</label>
                  <input name="entry_price" type="number" step="0.00001" value={form.entry_price ?? ''} onChange={handleChange} required className={inputCls} />
                </div>

                {/* Stop Loss */}
                <div>
                  <label className={labelCls}>Stop Loss *</label>
                  <input name="stop_loss" type="number" step="0.00001" value={form.stop_loss ?? ''} onChange={handleChange} required className={inputCls} />
                </div>

                {/* Take Profit */}
                <div>
                  <label className={labelCls}>Take Profit</label>
                  <input name="take_profit" type="number" step="0.00001" value={form.take_profit ?? ''} onChange={handleChange} className={inputCls} />
                </div>

                {/* Exit Price */}
                <div>
                  <label className={labelCls}>Exit Price</label>
                  <input name="exit_price" type="number" step="0.00001" value={form.exit_price ?? ''} onChange={handleChange} className={inputCls} />
                </div>

                {/* Lot Size */}
                <div>
                  <label className={labelCls}>Lot Size</label>
                  <input name="lot_size" type="number" step="0.001" min="0" value={form.lot_size ?? ''} onChange={handleChange} className={inputCls} />
                </div>

                {/* Risk Amount */}
                <div>
                  <label className={labelCls}>Risk Amount (₦)</label>
                  <input name="risk_amount" type="number" min="0" value={form.risk_amount ?? ''} onChange={handleChange} placeholder="Max ₦2,000 (1%)" className={inputCls} />
                </div>

                {/* P&L */}
                <div>
                  <label className={labelCls}>P&amp;L (₦)</label>
                  <input name="pnl" type="number" value={form.pnl ?? ''} onChange={handleChange} className={inputCls} />
                </div>

                {/* Emotion Score */}
                <div>
                  <label className={labelCls}>Emotion Score (1–10)</label>
                  <input name="emotion_score" type="number" min="1" max="10" value={form.emotion_score ?? ''} onChange={handleChange} placeholder="1 = fearful, 10 = calm" className={inputCls} />
                </div>

                {/* Followed Plan */}
                <div className="col-span-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      name="followed_plan"
                      type="checkbox"
                      checked={form.followed_plan ?? true}
                      onChange={e => setForm(prev => ({ ...prev, followed_plan: e.target.checked }))}
                      className="w-4 h-4 rounded border-gray-300 accent-yellow-500"
                    />
                    <span className="text-sm font-semibold text-gray-700">Followed trading plan</span>
                  </label>
                </div>

                {/* Setup Notes */}
                <div className="col-span-2">
                  <label className={labelCls}>Setup Notes</label>
                  <textarea
                    name="setup_notes"
                    rows={2}
                    value={form.setup_notes ?? ''}
                    onChange={handleChange}
                    placeholder="Why did you take this trade? What was the setup?"
                    className={cn(inputCls, 'resize-none')}
                  />
                </div>

                {/* Review Notes */}
                <div className="col-span-2">
                  <label className={labelCls}>Review Notes</label>
                  <textarea
                    name="review_notes"
                    rows={2}
                    value={form.review_notes ?? ''}
                    onChange={handleChange}
                    placeholder="What did you learn? What would you do differently?"
                    className={cn(inputCls, 'resize-none')}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl hover:border-gray-300 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-2.5 rounded-xl transition-all"
                >
                  {submitting ? 'Saving…' : editingId !== null ? 'Save Changes' : 'Log Trade'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default TradingJournalPage;
