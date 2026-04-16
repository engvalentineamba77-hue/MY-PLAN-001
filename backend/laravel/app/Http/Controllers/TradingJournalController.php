<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class TradingJournalController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = DB::table('trading_journal')
            ->where('user_id', $request->user()->id)
            ->orderBy('trade_date', 'desc')
            ->orderBy('created_at', 'desc');

        if ($request->pair)     $query->where('pair', $request->pair);
        if ($request->result)   $query->where('result', $request->result);
        if ($request->strategy) $query->where('strategy', $request->strategy);
        if ($request->from)     $query->whereDate('trade_date', '>=', $request->from);
        if ($request->to)       $query->whereDate('trade_date', '<=', $request->to);

        $trades = $query->get();

        $wins   = $trades->where('result', 'win')->count();
        $losses = $trades->where('result', 'loss')->count();
        $closed = $trades->whereIn('result', ['win', 'loss', 'breakeven'])->count();

        return response()->json([
            'data' => $trades,
            'stats' => [
                'total_trades'  => $trades->count(),
                'wins'          => $wins,
                'losses'        => $losses,
                'breakeven'     => $trades->where('result', 'breakeven')->count(),
                'open'          => $trades->where('result', 'open')->count(),
                'win_rate'      => $closed > 0 ? round(($wins / $closed) * 100, 1) : 0,
                'total_pnl'     => round($trades->sum('pnl'), 2),
                'avg_rr'        => $trades->whereNotNull('rr_ratio')->avg('rr_ratio') ? round($trades->whereNotNull('rr_ratio')->avg('rr_ratio'), 2) : 0,
                'best_trade'    => $trades->max('pnl'),
                'worst_trade'   => $trades->min('pnl'),
                'followed_plan' => $trades->count() > 0 ? round(($trades->where('followed_plan', true)->count() / $trades->count()) * 100, 1) : 0,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'trade_date'     => 'required|date',
            'pair'           => 'required|string|max:20',
            'direction'      => 'required|in:long,short',
            'session'        => 'nullable|in:london,new_york,asian,overlap',
            'entry_price'    => 'required|numeric',
            'stop_loss'      => 'required|numeric',
            'take_profit'    => 'nullable|numeric',
            'exit_price'     => 'nullable|numeric',
            'lot_size'       => 'nullable|numeric|min:0',
            'risk_amount'    => 'nullable|numeric',
            'pnl'            => 'nullable|numeric',
            'pnl_pips'       => 'nullable|numeric',
            'rr_ratio'       => 'nullable|numeric|min:0',
            'result'         => 'in:win,loss,breakeven,open',
            'strategy'       => 'in:trend_follow,breakout,reversal,scalp,swing,other',
            'setup_notes'    => 'nullable|string',
            'review_notes'   => 'nullable|string',
            'screenshot_url' => 'nullable|url',
            'followed_plan'  => 'boolean',
            'emotion_score'  => 'nullable|integer|min:1|max:10',
        ]);

        // Auto-calculate R:R if not provided
        if (!isset($validated['rr_ratio']) && isset($validated['take_profit'])) {
            $risk   = abs($validated['entry_price'] - $validated['stop_loss']);
            $reward = abs($validated['take_profit'] - $validated['entry_price']);
            if ($risk > 0) $validated['rr_ratio'] = round($reward / $risk, 2);
        }

        $id = DB::table('trading_journal')->insertGetId(array_merge($validated, [
            'user_id'    => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('trading_journal')->find($id), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $trade = DB::table('trading_journal')->where('id', $id)->where('user_id', $request->user()->id)->first();
        if (!$trade) return response()->json(['message' => 'Trade not found'], 404);

        $validated = $request->validate([
            'trade_date'     => 'sometimes|date',
            'pair'           => 'sometimes|string|max:20',
            'direction'      => 'sometimes|in:long,short',
            'session'        => 'nullable|in:london,new_york,asian,overlap',
            'entry_price'    => 'sometimes|numeric',
            'stop_loss'      => 'sometimes|numeric',
            'take_profit'    => 'nullable|numeric',
            'exit_price'     => 'nullable|numeric',
            'lot_size'       => 'nullable|numeric',
            'risk_amount'    => 'nullable|numeric',
            'pnl'            => 'nullable|numeric',
            'pnl_pips'       => 'nullable|numeric',
            'rr_ratio'       => 'nullable|numeric',
            'result'         => 'sometimes|in:win,loss,breakeven,open',
            'strategy'       => 'sometimes|in:trend_follow,breakout,reversal,scalp,swing,other',
            'setup_notes'    => 'nullable|string',
            'review_notes'   => 'nullable|string',
            'screenshot_url' => 'nullable|url',
            'followed_plan'  => 'sometimes|boolean',
            'emotion_score'  => 'nullable|integer|min:1|max:10',
        ]);

        DB::table('trading_journal')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('trading_journal')->find($id));
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        DB::table('trading_journal')->where('id', $id)->where('user_id', $request->user()->id)->delete();
        return response()->json(null, 204);
    }

    /** Risk calculator — 1% rule */
    public function riskCalc(Request $request): JsonResponse
    {
        $request->validate([
            'account_balance' => 'required|numeric|min:1',
            'risk_pct'        => 'nullable|numeric|min:0.1|max:5',
            'entry'           => 'required|numeric',
            'stop_loss'       => 'required|numeric',
            'pair_type'       => 'nullable|in:forex,crypto,stocks',
        ]);

        $balance  = $request->account_balance;
        $riskPct  = $request->risk_pct ?? 1;
        $entry    = $request->entry;
        $sl       = $request->stop_loss;

        $riskAmount  = $balance * ($riskPct / 100);
        $pipsRisk    = abs($entry - $sl);
        $lotSize     = $pipsRisk > 0 ? round($riskAmount / ($pipsRisk * 10000), 2) : 0;

        return response()->json([
            'account_balance' => $balance,
            'risk_pct'        => $riskPct,
            'risk_amount'     => round($riskAmount, 2),
            'pips_at_risk'    => round($pipsRisk * 10000, 1),
            'suggested_lot'   => $lotSize,
            'max_loss'        => round($riskAmount, 2),
        ]);
    }
}
