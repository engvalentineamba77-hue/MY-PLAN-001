<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->text('description')->nullable();
            $table->enum('category', ['daily', 'weekly', 'project', 'habit', 'goal', 'career', 'trading', 'roar_arena', 'personal', 'family'])->default('daily');
            $table->enum('priority', ['high', 'medium', 'low'])->default('medium');
            $table->enum('status', ['pending', 'in_progress', 'completed', 'cancelled', 'deferred'])->default('pending');
            $table->date('due_date')->nullable();
            $table->datetime('completed_at')->nullable();
            $table->boolean('recurring')->default(false);
            $table->enum('recurrence', ['daily', 'weekly', 'monthly'])->nullable();
            $table->integer('streak')->default(0);
            $table->text('notes')->nullable();
            $table->integer('order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
