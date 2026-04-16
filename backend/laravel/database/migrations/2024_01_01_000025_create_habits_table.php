<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('habits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->text('description')->nullable();
            $table->enum('category', ['health', 'discipline', 'learning', 'finance', 'career', 'family', 'spiritual'])->default('discipline');
            $table->enum('frequency', ['daily', 'weekly'])->default('daily');
            $table->string('icon')->nullable();
            $table->string('color')->default('#FFD700');
            $table->integer('target_streak')->default(21);
            $table->integer('current_streak')->default(0);
            $table->integer('longest_streak')->default(0);
            $table->integer('total_completions')->default(0);
            $table->date('last_completed')->nullable();
            $table->boolean('active')->default(true);
            $table->time('reminder_time')->nullable();
            $table->timestamps();
        });

        Schema::create('habit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('habit_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->date('completed_date');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->unique(['habit_id', 'completed_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('habit_logs');
        Schema::dropIfExists('habits');
    }
};
