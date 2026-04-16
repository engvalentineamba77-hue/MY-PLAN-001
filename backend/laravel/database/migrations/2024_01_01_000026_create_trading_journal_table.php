<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('trading_journal', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->date('trade_date');
            $table->string('pair');                          // e.g. EUR/USD, BTC/USDT
            $table->enum('direction', ['long', 'short']);
            $table->enum('session', ['london', 'new_york', 'asian', 'overlap'])->nullable();
            $table->decimal('entry_price', 15, 5);
            $table->decimal('stop_loss', 15, 5);
            $table->decimal('take_profit', 15, 5)->nullable();
            $table->decimal('exit_price', 15, 5)->nullable();
            $table->decimal('lot_size', 10, 4)->nullable();
            $table->decimal('risk_amount', 15, 2)->nullable();   // ₦ risked
            $table->decimal('pnl', 15, 2)->nullable();           // profit/loss ₦
            $table->decimal('pnl_pips', 10, 2)->nullable();
            $table->decimal('rr_ratio', 5, 2)->nullable();       // risk:reward
            $table->enum('result', ['win', 'loss', 'breakeven', 'open'])->default('open');
            $table->enum('strategy', ['trend_follow', 'breakout', 'reversal', 'scalp', 'swing', 'other'])->default('trend_follow');
            $table->text('setup_notes')->nullable();             // why I took the trade
            $table->text('review_notes')->nullable();            // post-trade review
            $table->string('screenshot_url')->nullable();
            $table->boolean('followed_plan')->default(true);
            $table->integer('emotion_score')->nullable();        // 1-10 (10 = calm)
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trading_journal');
    }
};
