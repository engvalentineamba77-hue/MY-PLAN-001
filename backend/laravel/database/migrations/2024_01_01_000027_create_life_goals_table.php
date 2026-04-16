<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('life_goals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->text('description')->nullable();
            $table->enum('category', ['financial', 'career', 'health', 'family', 'education', 'roar_arena', 'trading', 'personal', 'spiritual'])->default('personal');
            $table->enum('timeframe', ['1_month', '3_months', '6_months', '1_year', '3_years', '5_years', '10_years'])->default('1_year');
            $table->enum('status', ['not_started', 'in_progress', 'completed', 'paused'])->default('not_started');
            $table->integer('progress_pct')->default(0);
            $table->decimal('target_value', 15, 2)->nullable();   // e.g. ₦5,000,000
            $table->decimal('current_value', 15, 2)->nullable();
            $table->string('unit')->nullable();                    // e.g. ₦, jobs, kg
            $table->date('target_date')->nullable();
            $table->date('completed_date')->nullable();
            $table->text('milestones')->nullable();                // JSON string of milestones
            $table->text('notes')->nullable();
            $table->integer('order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('life_goals');
    }
};
